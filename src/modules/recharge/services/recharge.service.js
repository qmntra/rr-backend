import { PROJECT_SUPPORT_EMAIL, PROJECT_NAME, PROJECT_LOGO } from '../../../config/env.config.js';

import RazorpayUtils from '../../../infrastructure/payments/razorpay.utils.js';
import AdminListPaginationUtils from '../../../shared/utils/admin-list-pagination.js';
import ApiResponseUtils from '../../../shared/utils/api-response.utils.js';
import CommonUtils from '../../../shared/utils/common.utils.js';

import { Customer, Recharge, RechargePlan, PlatformSettings, CustomerWallet } from '../../../shared/models/index.js';

import FirebaseNotificationService from '../../../infrastructure/firebase/firebase-notification.service.js';
import BrevoEmailService from '../../../infrastructure/messaging/brevo-email.service.js';
import Msg91WhatsAppService from '../../../infrastructure/messaging/msg91-whatsapp.service.js';
import RazorpayService from '../../../infrastructure/payments/razorpay.service.js';

import RechargeValidator from '../validators/recharge.validator.js';

const RechargeService = {

    //! Public
    async getRechargePlans({ requestUser, filters, geolocation }) {
        // Admin and public clients share this route; only verified management roles see all currencies.
        const isManagement = ['admin', 'superadmin'].includes(String(requestUser?.role || '').toLowerCase());
        const currency = isManagement
            ? CommonUtils.normalizeCurrency(filters?.currency)
            : CommonUtils.normalizeCurrency(requestUser?.currency) || CommonUtils.normalizeCurrency(geolocation?.currency) || 'USD';
        const query = {};
        if (currency) query.currency = currency;
        const pageData = await AdminListPaginationUtils.paginateAdminQuery(RechargePlan.find(query).sort({ amount: 1 }), filters);
        const { result } = pageData;

        return {
            status: true,
            message: 'Recharge plans fetched successfully',
            result,
            ...(!isManagement ? { display_currency: currency } : {}),
            ...(pageData.pagination ? { pagination: pageData.pagination } : {})
        };
    },

    //! Payment Webhook
    async verifyRechargePaymentViaWebhook({ rawPayload, headers, payload }) {
        if (!RazorpayService.isWebhookConfigured()) throw ApiResponseUtils.createApiError('Webhook secret not configured on server', 500);
        if (!RazorpayService.verifyWebhookSignature({ rawBody: rawPayload, signature: headers['x-razorpay-signature'] }))
            throw ApiResponseUtils.createApiError('Invalid webhook signature', 400);

        const event = payload?.event;
        const payment = payload?.payload?.payment?.entity;
        if (!payment) return { status: false, message: 'No payment entity found' };

        const orderId = payment.order_id;

        //* Find the corresponding recharge entry
        const existingRechargeDetail = await Recharge.findOne({ razorpayorderId: orderId });
        if (!existingRechargeDetail) throw ApiResponseUtils.createApiError('Recharge order not found for webhook.', 404);
        const existingCustomer = await Customer.findById(existingRechargeDetail.customerId);

        //* Update recharge history
        existingRechargeDetail.razorpaypaymentId = payment.id;
        RazorpayUtils.setPaymentMethod(existingRechargeDetail, payment);

        let notification_title, notification_message;

        //* Only credit wallet balance if moving to Success for the first time
        if (event === 'payment.captured' && existingRechargeDetail.payment_status !== 'Success') {
            // Check if wallet entry already exists for this recharge to prevent duplicates
            const existingWalletEntry = await CustomerWallet.findOne({ 'wallet_reference.schema_name': 'Recharge', 'wallet_reference.schema_id': existingRechargeDetail._id });

            if (!existingWalletEntry && existingCustomer) {
                existingRechargeDetail.payment_status = 'Success';
                existingCustomer.wallet_balance = parseFloat((existingCustomer.wallet_balance + existingRechargeDetail.final_amount_credited).toFixed(2));
                await Promise.all([existingRechargeDetail.save(), existingCustomer.save()]);

                const customerWallet = new CustomerWallet({
                    customerId: existingCustomer._id,
                    currency: existingCustomer.wallet_currency || 'INR',
                    source: 'recharge',
                    transaction_type: 'credit',
                    amount: existingRechargeDetail.final_amount_credited,
                    wallet_balance: existingCustomer.wallet_balance,
                    wallet_reference: { schema_name: 'Recharge', schema_id: existingRechargeDetail._id }
                });
                await customerWallet.save();

                notification_title = '✨ Recharge Successful ✨';
                notification_message = `₹${existingRechargeDetail.final_amount_credited} has been successfully added to your wallet. Enjoy it!!!`;
            } else {
                existingRechargeDetail.payment_status = 'Success';
                await existingRechargeDetail.save();

                notification_title = '✨ Recharge Successful ✨';
                notification_message = 'This recharge has already been verified and processed!!!';
            }
        } else if (event === 'payment.failed' && existingRechargeDetail.payment_status !== 'Success') {
            existingRechargeDetail.payment_status = 'Failed';
            await existingRechargeDetail.save();

            notification_title = 'Recharge Failed';
            notification_message = 'Your recharge could not be completed. Please try again!!!';
        } else {
            // Do nothing ï¿½ already processed
            return { status: true, message: 'Recharge already processed' };
        }

        await FirebaseNotificationService.sendPushNotificationToUser(existingCustomer, { data: { title: notification_title, message: notification_message } });
        return { status: true, message: 'Webhook processed successfully' };
    },

    //! Admin
    async createRechargePlan({ payload }) {
        const { amount, extra_percent, currency = 'INR' } = payload;
        const normalizedCurrency = String(currency).toUpperCase();
        RechargeValidator.validateCreateRechargePlanNormalizedCurrency(normalizedCurrency);
        const existingPlan = await RechargePlan.findOne({ amount, currency: normalizedCurrency });
        if (existingPlan) throw ApiResponseUtils.createApiError(`Recharge plan with this amount already exists for ${normalizedCurrency}`, 400);
        const newRechargePlan = new RechargePlan({ amount, currency: normalizedCurrency, extra_percent: Math.abs(extra_percent || 0) });
        const result = await newRechargePlan.save();
        return { status: true, message: 'Recharge plan created successfully', result };
    },

    async manageRechargePlans({ payload }) {
        const { amount, extra_percent, currency = 'INR' } = payload;
        RechargeValidator.requireAmount(amount);
        const normalizedCurrency = String(currency).toUpperCase();
        RechargeValidator.validateCreateRechargePlanNormalizedCurrency(normalizedCurrency);
        let existingPlan = await RechargePlan.findOne({ amount, currency: normalizedCurrency });
        if (existingPlan) {
            if (extra_percent !== undefined && extra_percent !== null) existingPlan.extra_percent = Math.abs(extra_percent);
            const result = await existingPlan.save();
            return { created: false, data: { status: true, message: 'Recharge plan updated successfully', result } };
        }
        const newRechargePlan = new RechargePlan({ amount, currency: normalizedCurrency, extra_percent: Math.abs(extra_percent || 0) });
        const result = await newRechargePlan.save();
        return { created: true, data: { status: true, message: 'Recharge plan created successfully', result } };
    },

    async updateRechargePlan({ filters, payload }) {
        const { rechargePlanId } = filters;
        const { amount, extra_percent, currency } = payload;
        RechargeValidator.requireRechargePlanId(rechargePlanId);
        const existingRechargePlan = await RechargePlan.findById(rechargePlanId);
        if (!existingRechargePlan) throw ApiResponseUtils.createApiError('Recharge plan not found', 404);
        const nextAmount = amount ?? existingRechargePlan.amount;
        const nextCurrency = currency ? String(currency).toUpperCase() : existingRechargePlan.currency;
        if (!['INR', 'USD'].includes(nextCurrency)) throw ApiResponseUtils.createApiError('Invalid currency. Allowed values are INR or USD.', 400);
        const duplicatePlan = await RechargePlan.findOne({ _id: { $ne: rechargePlanId }, amount: nextAmount, currency: nextCurrency });
        if (duplicatePlan) throw ApiResponseUtils.createApiError(`Another recharge plan with this amount already exists for ${nextCurrency}`, 400);
        existingRechargePlan.amount = nextAmount;
        existingRechargePlan.currency = nextCurrency;
        if (extra_percent !== undefined && extra_percent !== null) existingRechargePlan.extra_percent = Math.abs(extra_percent);
        const result = await existingRechargePlan.save();
        return { status: true, message: 'Recharge plan updated successfully', result };
    },

    async deleteRechargePlan({ filters }) {
        const { rechargePlanId } = filters;
        RechargeValidator.requireRechargePlanId(rechargePlanId);
        const result = await RechargePlan.findByIdAndDelete(rechargePlanId);
        if (!result) throw ApiResponseUtils.createApiError('Recharge plan not found', 404);
        return { status: true, message: 'Recharge plan deleted successfully', result };
    },

    async toggleRechargePlanStatus({ filters }) {
        const { rechargePlanId } = filters;
        RechargeValidator.requireRechargePlanId(rechargePlanId);
        const existingRechargePlan = await RechargePlan.findById(rechargePlanId);
        if (!existingRechargePlan) throw ApiResponseUtils.createApiError('Recharge plan not found', 404);
        existingRechargePlan.status = !existingRechargePlan.status;
        const result = await existingRechargePlan.save();
        return { status: true, message: 'Recharge plan status updated successfully', result };
    },

    //! Customer
    async initiateRechargePayment({ requestUser, payload }) {
        const customerId = requestUser._id;
        const { amount } = payload;
        const customer = await Customer.findById(customerId);
        if (!customer) throw ApiResponseUtils.createApiError('Please login as a customer.', 404);

        const tokenCurrency = CommonUtils.normalizeCurrency(requestUser?.currency);
        const customerWalletCurrency = CommonUtils.normalizeCurrency(customer.wallet_currency);
        const currency = tokenCurrency || customerWalletCurrency;
        if (!currency) throw ApiResponseUtils.createApiError('Customer currency is invalid. Please login again.', 400);

        // Fetch platform settings to get GST info
        const platformSettings = await PlatformSettings.findOne({});
        const gst_applicable = platformSettings?.recharge_gst_applicable ?? false;
        const gst_percent = gst_applicable ? platformSettings?.recharge_gst_percent ?? 18 : 0;

        const gst_amount = parseFloat(((amount * gst_percent) / 100).toFixed(2));
        const final_amount_to_pay = parseFloat((amount + gst_amount).toFixed(2));

        const existingRechargePlan = await RechargePlan.findOne({ amount, currency });

        let extra_percent = 0;
        let extra_amount = 0;
        let final_amount_credited = amount;

        if (existingRechargePlan) {
            extra_percent = existingRechargePlan.extra_percent || 0;
            extra_amount = parseFloat(((amount * extra_percent) / 100).toFixed(2));
            final_amount_credited = parseFloat((amount + extra_amount).toFixed(2));
        }

        const response = await RazorpayService.createOrder({ amount: final_amount_to_pay, currency, receipt: `recharge_${Date.now()}` });

        await Recharge.create({
            customerId,
            recharge_amount: amount,
            gst_percent,
            gst_amount,
            final_amount_to_pay,
            extra_percent,
            extra_amount,
            final_amount_credited,
            razorpayorderId: response.id,
            payment_status: 'Pending'
        });

        return {
            status: true,
            message: 'Recharge initiated successfully.',
            result: {
                key_id: RazorpayService.getKeyId(),
                orderId: response.id,
                currency: response.currency,
                gst_percent,
                final_amount_to_pay,
                name: customer.name || PROJECT_NAME,
                email: customer.email || PROJECT_SUPPORT_EMAIL,
                contact: customer.phone_number,
                image: customer.image || PROJECT_LOGO
            }
        };
    },

    async verifyRechargePayment({ requestUser, payload }) {
        const customerId = requestUser._id;
        const { razorpay_payment_id, razorpay_order_id, razorpay_signature } = payload;

        if (!RazorpayService.verifyPaymentSignature({ orderId: razorpay_order_id, paymentId: razorpay_payment_id, signature: razorpay_signature }))
            return { status: false, message: 'Invalid signature.' };

        const [paymentDetails, existingCustomer, existingRechargeDetail] = await Promise.all([
            RazorpayService.fetchPayment(razorpay_payment_id),
            Customer.findById(customerId),
            Recharge.findOne({ razorpayorderId: razorpay_order_id })
        ]);
        if (!existingRechargeDetail) throw ApiResponseUtils.createApiError('Recharge order not found.', 404);

        //* Update recharge history
        existingRechargeDetail.razorpaypaymentId = razorpay_payment_id;
        RazorpayUtils.setPaymentMethod(existingRechargeDetail, paymentDetails);

        let notification_title, notification_message, status;
        if (existingRechargeDetail.payment_status === 'Success') return { status: true, message: 'Recharge already verified', result: paymentDetails };

        //* Only credit wallet balance if payment is successful and not already processed
        if (paymentDetails.status === 'captured' && existingRechargeDetail.payment_status !== 'Success') {
            // Check if wallet entry already exists for this recharge to prevent duplicates
            const existingWalletEntry = await CustomerWallet.findOne({ 'wallet_reference.schema_name': 'Recharge', 'wallet_reference.schema_id': existingRechargeDetail._id });

            if (!existingWalletEntry) {
                existingRechargeDetail.payment_status = 'Success';
                existingCustomer.wallet_balance = parseFloat((existingCustomer.wallet_balance + existingRechargeDetail.final_amount_credited).toFixed(2));
                await Promise.all([existingRechargeDetail.save(), existingCustomer.save()]);

                const customerWallet = new CustomerWallet({
                    customerId: existingCustomer._id,
                    currency: existingCustomer.wallet_currency || 'INR',
                    source: 'recharge',
                    transaction_type: 'credit',
                    amount: existingRechargeDetail.final_amount_credited,
                    wallet_balance: existingCustomer.wallet_balance,
                    wallet_reference: { schema_name: 'Recharge', schema_id: existingRechargeDetail._id }
                }); //* Wallet ledger entry
                await customerWallet.save();

                notification_title = '✨ Recharge Successful ✨';
                notification_message = `₹${existingRechargeDetail.final_amount_credited} has been successfully added to your wallet. Enjoy it!!!`;
                status = true;
            } else {
                notification_title = '✨ Recharge Successful ✨';
                notification_message = 'This recharge has already been verified and processed!!!';
                status = true;
            }
        } else {
            existingRechargeDetail.payment_status = 'Failed';
            await existingRechargeDetail.save();

            notification_title = 'Recharge Failed';
            notification_message = 'Your recharge could not be completed. Please try again!!!';
            status = false;
        }

        await FirebaseNotificationService.sendPushNotificationToUser(existingCustomer, { data: { title: notification_title, message: notification_message } });
        return { status, message: notification_message, result: paymentDetails };
    },

    async cancelRechargePayment({ requestUser, payload }) {
        const customerId = requestUser._id;
        const { razorpay_order_id } = payload;

        const [existingCustomer, existingRechargeDetail] = await Promise.all([
            Customer.findById(customerId),
            Recharge.findOne({ razorpayorderId: razorpay_order_id })
        ]);

        if (!existingRechargeDetail) throw ApiResponseUtils.createApiError('Recharge record not found', 404);

        if (existingRechargeDetail.payment_status !== 'Pending') return { status: true, message: 'Recharge already updated.' };

        existingRechargeDetail.payment_status = 'Cancelled';
        await existingRechargeDetail.save();

        await Promise.all([
            FirebaseNotificationService.sendPushNotificationToUser(existingCustomer, {
                data: { title: 'Recharge Cancelled', message: 'You have cancelled your recharge payment. You can try again anytime!!!' }
            }),
            Msg91WhatsAppService.sendCustomerRechargeCancelled({ phone_number: existingCustomer.phone_number, dial_code: existingCustomer.dial_code, customer_name: existingCustomer.name }),
            BrevoEmailService.sendCustomerRechargeCancelled({ email: existingCustomer.email, customer_name: existingCustomer.name })
        ]);

        return { status: true, message: 'You have cancelled your recharge payment. You can try again anytime!!!' };
    },

    async getRechargeTransactionHistory({ requestUser }) {
        const customerId = requestUser._id;
        let query = { customerId };

        const result = await Recharge.find(query).populate('customerId', 'name').sort({ createdAt: -1 });
        if (!result) throw ApiResponseUtils.createApiError('No recharge history found for this customer', 404);

        return { status: true, message: `Recharge feteched successfully.`, result };
    }
};

export default RechargeService;
