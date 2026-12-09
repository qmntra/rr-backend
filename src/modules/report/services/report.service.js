import path, { dirname as getDirname } from 'path';
import { fileURLToPath } from 'url';

import mongoose from 'mongoose';

import { PROJECT_SUPPORT_EMAIL, PROJECT_NAME, PROJECT_LOGO } from '../../../config/env.config.js';

import FileUtils from '../../../shared/utils/file.utils.js';
import RazorpayUtils from '../../../infrastructure/payments/razorpay.utils.js';
import AdminListPaginationUtils from '../../../shared/utils/admin-list-pagination.js';
import ApiResponseUtils from '../../../shared/utils/api-response.utils.js';
import CommonUtils from '../../../shared/utils/common.utils.js';
import DateUtils from '../../../shared/utils/date.utils.js';
import ListPaginationUtils from '../../../shared/utils/list-pagination.js';

import { Report, ReportPurchase, Customer, Category } from '../../../shared/models/index.js';

import FirebaseNotificationService from '../../../infrastructure/firebase/firebase-notification.service.js';
import BrevoEmailService from '../../../infrastructure/messaging/brevo-email.service.js';
import Msg91WhatsAppService from '../../../infrastructure/messaging/msg91-whatsapp.service.js';
import RazorpayService from '../../../infrastructure/payments/razorpay.service.js';

import ReportValidator from '../validators/report.validator.js';

const __dirname = getDirname(fileURLToPath(import.meta.url));

const getReportPrice = (report, currency) => {
    const price = currency === 'USD' ? report?.price_usd : report?.price;
    return CommonUtils.isValidNumber(price) ? Number(price) : null;
};

const ReportService = {

    //! Public
    async getReports({ filters, routeBasePath, geolocation, requestUser }) {
        const { categoryId } = filters;
        const filter = { status: true };
        const isCommonReportRoute = String(routeBasePath || '').includes('/api/common');
        let displayCurrency = '';

        if (categoryId) {
            const categoryObjectId = mongoose.Types.ObjectId.isValid(categoryId) ? categoryId : null;
            let category = await Category.findOne({
                module: 'Report',
                $or: [...(categoryObjectId ? [{ _id: categoryObjectId }] : []), { slug: String(categoryId).trim().toLowerCase() }]
            })
                .select('_id')
                .lean();
            if (!category) {
                const legacyCategories = await Category.find({ module: 'Report', $or: [{ slug: { $exists: false } }, { slug: null }, { slug: '' }] })
                    .select('_id title')
                    .lean();
                category = legacyCategories.find((item) => CommonUtils.createSlug(item.title) === String(categoryId).trim().toLowerCase());
            }
            filter.categoryId = category?._id || null;
        }
        if (isCommonReportRoute) {
            const geoContext = geolocation || { countryCode: '', source: 'geo-missing', ip: '' };
            const tokenCurrency = CommonUtils.normalizeCurrency(requestUser?.currency);
            const geoCurrency = CommonUtils.normalizeCurrency(geoContext.currency);
            displayCurrency = tokenCurrency || geoCurrency || 'USD';
            const source = tokenCurrency ? 'token' : geoContext.source;
            console.log(`[Reports][Common] source=${source} ip=${geoContext.ip || '-'} country=${geoContext.countryCode || '-'} currency=${displayCurrency}`);
        }
        const pageData = await AdminListPaginationUtils.paginateAdminQuery(
            Report.find(filter).populate('categoryId', 'title slug').sort({ createdAt: -1 }).lean(),
            isCommonReportRoute ? {} : filters
        );
        const { result } = pageData;
        const responseReports = isCommonReportRoute
            ? result
                  .filter((item) => {
                      if (displayCurrency === 'USD') return CommonUtils.isValidNumber(item?.price_usd);
                      return CommonUtils.isValidNumber(item?.price);
                  })
                  .map((item) => ({
                      ...item,
                      currency: displayCurrency,
                      price: CommonUtils.getPriceByCurrency({ currency: displayCurrency, inrPrice: item?.price, usdPrice: item?.price_usd, fallbackPrice: item?.price })
                  }))
            : result;
        return {
            status: true,
            message: 'Reports fetched successfully.',
            result: responseReports,
            ...(pageData.pagination ? { pagination: pageData.pagination } : {}),
            ...(displayCurrency ? { display_currency: displayCurrency } : {})
        };
    },

    async getReportDetail({ filters }) {
        const { reportId } = filters;
        ReportValidator.requireReportId(reportId);

        const result = await Report.findById(reportId);
        if (!result) throw ApiResponseUtils.createApiError('Report not found', 404);

        return { status: true, message: 'Report fetched successfully.', result };
    },

    async getReportBySlug({ routeParams }) {
        const slug = String(routeParams?.slug || '')
            .trim()
            .toLowerCase();
        ReportValidator.requireSlug(slug);

        const result = await Report.findOne({ slug, status: true }).populate('categoryId', 'title slug').lean();
        if (!result) throw ApiResponseUtils.createApiError('Report not found', 404);

        return { status: true, message: 'Report fetched successfully.', result };
    },

    async verifyReportPaymentViaWebhook({ rawPayload, headers, payload }) {
        if (!RazorpayService.isWebhookConfigured()) throw ApiResponseUtils.createApiError('Webhook secret not configured on server', 500);
        if (!RazorpayService.verifyWebhookSignature({ rawBody: rawPayload, signature: headers['x-razorpay-signature'] }))
            throw ApiResponseUtils.createApiError('Invalid webhook signature', 400);

        const event = payload?.event;
        const paymentDetails = payload?.payload?.payment?.entity;
        if (!paymentDetails) return { status: false, message: 'No payment entity found' };

        if (event !== 'payment.captured' && event !== 'payment.failed') return { status: true, message: 'Event ignored' };
        const orderId = paymentDetails.order_id;

        //* Find the corresponding report payment entry
        const existingReportPurchase = await ReportPurchase.findOne({ razorpayorderId: orderId });
        if (!existingReportPurchase) throw ApiResponseUtils.createApiError('Purchase report not found for webhook.', 404);
        const existingCustomer = await Customer.findById(existingReportPurchase.customerId);
        const wasPaymentSuccessful = existingReportPurchase.payment_status === 'Success';

        //* Update report purchase history
        existingReportPurchase.razorpaypaymentId = paymentDetails.id;
        RazorpayUtils.setPaymentMethod(existingReportPurchase, paymentDetails);

        let notification_title, notification_message;
        if (existingReportPurchase.payment_status === 'Success') {
            existingReportPurchase.email_status = 'Pending';
            notification_title = '✨ Payment Successful ✨';
            notification_message = 'Your payment was already verifed. Your report is being prepared!!!';
        } else if (event === 'payment.captured') {
            existingReportPurchase.payment_status = 'Success';
            existingReportPurchase.email_status = 'Pending';
            notification_title = '✨ Payment Successful ✨';
            notification_message = 'Your payment was successful. Your report is being prepared!!!';
        } else {
            existingReportPurchase.payment_status = 'Failed';
            existingReportPurchase.email_status = 'Not-Applicable';
            notification_title = 'Payment Failed';
            notification_message = 'Your payment was failed or cancelled. Please try again!!!';
        }

        await FirebaseNotificationService.sendPushNotificationToUser(existingCustomer, { data: { title: notification_title, message: notification_message } });
        await existingReportPurchase.save();

        if (event === 'payment.captured' && !wasPaymentSuccessful) {
            const report = await Report.findById(existingReportPurchase.reportId).select('title').lean();
            await Msg91WhatsAppService.sendCustomerReportPurchaseReceived({
                phone_number: existingCustomer?.phone_number,
                dial_code: existingCustomer?.dial_code,
                customer_name: existingCustomer?.name || existingReportPurchase.name,
                report_name: report?.title,
                reference_number: existingReportPurchase.reference_number,
                purchase_date: DateUtils.formatWhatsAppDateTime(existingReportPurchase.createdAt, existingReportPurchase.timezone).split(',')[0]
            });
            await BrevoEmailService.sendCustomerReportPurchaseReceived({
                email: existingCustomer?.email,
                customer_name: existingCustomer?.name || existingReportPurchase.name,
                report_name: report?.title,
                reference_number: existingReportPurchase.reference_number,
                purchase_date: DateUtils.formatWhatsAppDateTime(existingReportPurchase.createdAt, existingReportPurchase.timezone).split(',')[0]
            });
        }

        return { status: true, message: 'Webhook processed successfully' };
    },

    //! Admin
    async getPurchasedReports({ filters }) {
        const pageData = await AdminListPaginationUtils.paginateAdminQuery(
            ReportPurchase.find({}).populate('reportId', 'title description').sort({ createdAt: -1 }).lean(),
            filters
        );
        const { result } = pageData;

        return { status: true, message: 'Purchased report fetched successfully', result, ...(pageData.pagination ? { pagination: pageData.pagination } : {}) };
    },

    async markPurchaseAsDelivered({ filters }) {
        const { reportId } = filters;

        const report = await ReportPurchase.findById(reportId);
        if (!report) throw ApiResponseUtils.createApiError('Report purchase not found', 404);

        if (report.payment_status !== 'Success') throw ApiResponseUtils.createApiError('Payment is not successful. Report cannot be marked as delivered.', 400);
        if (report.email_status === 'Delivered') throw ApiResponseUtils.createApiError('This report has already been marked as delivered', 400);

        report.email_status = 'Delivered';
        await report.save();

        const existingCustomer = await Customer.findById(report.customerId);

        await FirebaseNotificationService.sendPushNotificationToUser(existingCustomer, {
            data: { title: '✨ Report Delivered ✨', message: `We have share report over your email ${report.email}` }
        });

        return { status: true, message: 'Report has been successfully marked as delivered' };
    },

    async createReport({ payload, uploadedFiles }) {
        const { categoryId, title, description, price, price_usd, features } = payload;
        const requiredFields = ['categoryId', 'title', 'description', 'price', 'price_usd'];
        const missingFields = requiredFields.filter((f) => !payload[f]);
        ReportValidator.validateCreateReportMissingFields(missingFields);
        ReportValidator.validateCreateReportPrice(price, price_usd);

        // Todo: Handle file uploads
        const getFilePath = (field) => {
            if (uploadedFiles && uploadedFiles[field] && uploadedFiles[field][0]) {
                return `uploads/master/report/${uploadedFiles[field][0].filename}`;
            }
            return null;
        };

        const newReport = new Report({
            categoryId,
            title,
            slug: CommonUtils.createSlug(title),
            description,
            price: Number(price),
            price_usd: Number(price_usd),
            features: CommonUtils.parseCommaSeparatedToArray(features),
            image: getFilePath('image'),
            pdf: getFilePath('pdf')
        });

        const result = await newReport.save();
        return { status: true, message: 'Report created successfully.', result };
    },

    async updateReport({ payload, uploadedFiles }) {
        const { reportId, categoryId } = payload;
        ReportValidator.requireReportId(reportId);
        ReportValidator.validateUpdateReportPayload(payload);
        ReportValidator.validateUpdateReportPayload2(payload);

        const existingReport = await Report.findById(reportId);
        if (!existingReport) throw ApiResponseUtils.createApiError('Report not found', 404);

        // Todo: Handle file uploads
        const getFilePath = (field) => {
            if (uploadedFiles && uploadedFiles[field] && uploadedFiles[field][0]) {
                return `uploads/master/report/${uploadedFiles[field][0].filename}`; //* Only get the relative path from the `uploads` folder forward
            }
            return '';
        };

        //* IMAGE
        const newImagePath = getFilePath('image');
        if (newImagePath) {
            // delete old image if exists
            if (existingReport.image && existingReport.image !== newImagePath) {
                const oldImagePath = path.join(__dirname, `../../../../${existingReport.image}`);
                FileUtils.removeFileIfExists(oldImagePath);
            }
            existingReport.image = newImagePath;
        }

        //* PDF
        const newPdfPath = getFilePath('pdf');
        if (newPdfPath) {
            if (existingReport.pdf && existingReport.pdf !== newPdfPath) {
                const oldPdfPath = path.join(__dirname, `../../../../${existingReport.pdf}`);
                FileUtils.removeFileIfExists(oldPdfPath);
            }
            existingReport.pdf = newPdfPath;
        }

        existingReport.categoryId = categoryId || existingReport.categoryId;

        //* Update allowed fields only
        ['title', 'description', 'status'].forEach((key) => {
            if (payload[key] !== undefined && payload[key] !== '') {
                existingReport[key] = payload[key];
            }
        });
        if (payload.price !== undefined && payload.price !== '') existingReport.price = Number(payload.price);
        if (payload.price_usd !== undefined && payload.price_usd !== '') existingReport.price_usd = Number(payload.price_usd);

        if (payload.features !== undefined) {
            existingReport.features = CommonUtils.parseCommaSeparatedToArray(payload.features);
        }

        if (payload.title !== undefined && payload.title !== '') existingReport.slug = CommonUtils.createSlug(payload.title);

        const result = await existingReport.save();
        return { status: true, message: 'Report updated successfully.', result };
    },

    async deleteReport({ filters }) {
        const { reportId } = filters;
        ReportValidator.requireReportId(reportId);

        const existingReport = await Report.findById(reportId);
        if (!existingReport) throw ApiResponseUtils.createApiError('Report not found', 404);

        if (existingReport.image) {
            const imagePath = path.join(__dirname, `../../../../${existingReport.image}`);
            FileUtils.removeFileIfExists(imagePath);
        }

        if (existingReport.pdf) {
            const pdfPath = path.join(__dirname, `../../../../${existingReport.pdf}`);
            FileUtils.removeFileIfExists(pdfPath);
        }

        const result = await Report.findByIdAndDelete(reportId);
        return { status: true, message: 'Report deleted successfully.', result };
    },

    async changeReportStatus({ filters }) {
        const { reportId } = filters;
        ReportValidator.requireReportId(reportId);

        const existingReport = await Report.findById(reportId);
        if (!existingReport) throw ApiResponseUtils.createApiError('Report not found', 404);

        existingReport.status = !existingReport.status;
        const result = await existingReport.save();

        return { status: true, message: 'Report status updated successfully.', result };
    },

    //! Customer
    async initiateReportPayment({ requestUser, payload }) {
        const customerId = requestUser._id;
        const {
            reportId,
            name,
            email,
            date_of_birth,
            time_of_birth,
            birth_place,
            spouses_date_of_birth,
            spouses_time_of_birth,
            spouse_birth_place,
            timezone,
            life_event
        } = payload;

        const report = await Report.findById(reportId);
        if (!report || !report.status) throw ApiResponseUtils.createApiError('Report not available', 404);
        const customer = await Customer.findById(customerId);
        if (!customer) throw ApiResponseUtils.createApiError('Customer not found', 404);

        let dateOfBirth = DateUtils.parseZonedDateTime(date_of_birth, time_of_birth, timezone);
        let spouseDob = DateUtils.parseZonedDateTime(spouses_date_of_birth, spouses_time_of_birth, timezone);

        const tokenCurrency = CommonUtils.normalizeCurrency(requestUser?.currency);
        const customerWalletCurrency = CommonUtils.normalizeCurrency(customer?.wallet_currency);
        const currency = tokenCurrency || customerWalletCurrency;
        if (!currency) throw ApiResponseUtils.createApiError('Customer currency is invalid. Please login again.', 400);
        const reportAmount = getReportPrice(report, currency);
        if (reportAmount === null) throw ApiResponseUtils.createApiError('Report pricing is invalid for selected currency.', 400);

        const response = await RazorpayService.createOrder({ amount: reportAmount, currency, receipt: `report_${Date.now()}` });

        const purchase = await CommonUtils.createWithUniqueReference(
            ReportPurchase,
            {
                customerId,
                reportId,
                amount: reportAmount,
                currency,
                name,
                email,
                timezone,
                birth_datetime: dateOfBirth,
                birth_place,
                spouse_birth_datetime: spouseDob,
                spouse_birth_place,
                life_event,
                razorpayorderId: response.id,
                payment_status: 'Pending'
            },
            'RR-RPT'
        );

        return {
            status: true,
            message: 'Report purchase initiated',
            result: {
                key_id: RazorpayService.getKeyId(),
                orderId: response.id,
                currency: response.currency,
                amount: reportAmount,
                name: customer.name || PROJECT_NAME,
                email: customer.email || PROJECT_SUPPORT_EMAIL,
                contact: customer.phone_number,
                image: customer.image || PROJECT_LOGO,
                purchaseId: purchase._id
            }
        };
    },

    async verifyReportPayment({ requestUser, payload }) {
        const customerId = requestUser._id;
        const { razorpay_payment_id, razorpay_order_id, razorpay_signature } = payload;

        if (!RazorpayService.verifyPaymentSignature({ orderId: razorpay_order_id, paymentId: razorpay_payment_id, signature: razorpay_signature }))
            return { status: false, message: 'Invalid payment signature.' };

        const [paymentDetails, existingCustomer, existingReportPurchase] = await Promise.all([
            RazorpayService.fetchPayment(razorpay_payment_id),
            Customer.findById(customerId),
            ReportPurchase.findOne({ razorpayorderId: razorpay_order_id })
        ]);
        if (!existingReportPurchase) throw ApiResponseUtils.createApiError('Purchase report not found.', 404);
        const wasPaymentSuccessful = existingReportPurchase.payment_status === 'Success';

        //* Update report purchase history
        existingReportPurchase.razorpaypaymentId = razorpay_payment_id;
        RazorpayUtils.setPaymentMethod(existingReportPurchase, paymentDetails);

        let notification_title, notification_message, status;
        if (existingReportPurchase.payment_status === 'Success') {
            notification_title = '✨ Payment Successful ✨';
            notification_message = 'Your payment was already verifed. Your report is being prepared!!!';
            status = true;
        } else if (paymentDetails.status === 'captured') {
            existingReportPurchase.payment_status = 'Success';
            existingReportPurchase.email_status = 'Pending';
            notification_title = '✨ Payment Successful ✨';
            notification_message = 'Your payment was successful. Your report is being prepared!!!';
            status = true;
        } else {
            existingReportPurchase.payment_status = 'Failed';
            existingReportPurchase.email_status = 'Not-Applicable';
            notification_title = 'Payment Failed';
            notification_message = 'Your payment was failed. Please try again!!!';
            status = false;
        }

        await FirebaseNotificationService.sendPushNotificationToUser(existingCustomer, { data: { title: notification_title, message: notification_message } });
        await existingReportPurchase.save();

        if (status && !wasPaymentSuccessful) {
            const report = await Report.findById(existingReportPurchase.reportId).select('title').lean();
            await Msg91WhatsAppService.sendCustomerReportPurchaseReceived({
                phone_number: existingCustomer?.phone_number,
                dial_code: existingCustomer?.dial_code,
                customer_name: existingCustomer?.name || existingReportPurchase.name,
                report_name: report?.title,
                reference_number: existingReportPurchase.reference_number,
                purchase_date: DateUtils.formatWhatsAppDateTime(existingReportPurchase.createdAt, existingReportPurchase.timezone).split(',')[0]
            });
            await BrevoEmailService.sendCustomerReportPurchaseReceived({
                email: existingCustomer?.email,
                customer_name: existingCustomer?.name || existingReportPurchase.name,
                report_name: report?.title,
                reference_number: existingReportPurchase.reference_number,
                purchase_date: DateUtils.formatWhatsAppDateTime(existingReportPurchase.createdAt, existingReportPurchase.timezone).split(',')[0]
            });
        }
        return { status, message: notification_message, result: existingReportPurchase };
    },

    async cancelReportPayment({ requestUser, payload }) {
        const customerId = requestUser._id;
        const { razorpay_order_id } = payload;

        const [existingCustomer, existingReportPurchase] = await Promise.all([
            Customer.findById(customerId),
            ReportPurchase.findOne({ razorpayorderId: razorpay_order_id })
        ]);

        if (!existingReportPurchase) throw ApiResponseUtils.createApiError('Purchase report not found', 404);

        if (existingReportPurchase.payment_status !== 'Pending') return { status: true, message: 'Payment already updated.' };

        existingReportPurchase.payment_status = 'Cancelled';
        existingReportPurchase.email_status = 'Not-Applicable';
        await existingReportPurchase.save();

        await FirebaseNotificationService.sendPushNotificationToUser(existingCustomer, {
            data: { title: 'Payment Cancelled', message: 'You’ve cancelled the payment. Don’t worry, you can try again anytime!!!' }
        });

        await Msg91WhatsAppService.sendCustomerReportPaymentCancelled({
            phone_number: existingCustomer?.phone_number,
            dial_code: existingCustomer?.dial_code,
            customer_name: existingCustomer?.name || existingReportPurchase.name,
            reference_number: existingReportPurchase.reference_number
        });
        await BrevoEmailService.sendCustomerReportPaymentCancelled({
            email: existingCustomer?.email,
            customer_name: existingCustomer?.name || existingReportPurchase.name,
            reference_number: existingReportPurchase.reference_number
        });

        return { status: true, message: 'You have cancelled the payment.' };
    },

    async getLatestReportPurchase({ requestUser }) {
        const customerId = requestUser._id;

        const result = await ReportPurchase.findOne({ customerId, payment_status: 'Success' }).sort({ createdAt: -1 }).populate('reportId').lean();

        if (!result) {
            return { status: false, message: 'No successful report purchase found.' };
        }
        return { status: true, message: 'Last successful report purchase fetched successfully.', result };
    },

    async getReportPurchaseHistory({ requestUser, filters }) {
        const customerId = requestUser._id;
        const pageData = await ListPaginationUtils.paginateQuery(
            ReportPurchase.find({ customerId }).populate('reportId', 'title description').sort({ createdAt: -1 }).lean(),
            filters,
            { createdAt: -1, _id: -1 }
        );
        const { result } = pageData;

        return { status: true, message: 'Purchased report fetched successfully', ...pageData };
    }
};

export default ReportService;
