import { PROJECT_SUPPORT_EMAIL, PROJECT_NAME, PROJECT_LOGO } from '../../../config/env.config.js';

import RazorpayUtils from '../../../infrastructure/payments/razorpay.utils.js';
import AdminListPaginationUtils from '../../../shared/utils/admin-list-pagination.js';
import ApiResponseUtils from '../../../shared/utils/api-response.utils.js';
import CommonUtils from '../../../shared/utils/common.utils.js';
import DateUtils from '../../../shared/utils/date.utils.js';
import ListPaginationUtils from '../../../shared/utils/list-pagination.js';

import { AppointmentBooking, Customer, Consultant, PlatformSettings } from '../../../shared/models/index.js';

import FirebaseNotificationService from '../../../infrastructure/firebase/firebase-notification.service.js';
import BrevoEmailService from '../../../infrastructure/messaging/brevo-email.service.js';
import Msg91WhatsAppService from '../../../infrastructure/messaging/msg91-whatsapp.service.js';
import RazorpayService from '../../../infrastructure/payments/razorpay.service.js';

import AppointmentValidator from '../validators/appointment.validator.js';

function getAppointmentPrice(plan, currency) {
    const price = currency === 'USD' ? plan?.price_usd : plan?.price;
    return CommonUtils.isValidNumber(price) ? Number(price) : null;
}

function resolveAppointmentPrice(settings, expertType, durationMinutes, currency) {
    const plans = Array.isArray(settings?.appointment_plans) ? settings.appointment_plans : [];

    const matchedPlan = plans.find((plan) => {
        const planType = String(plan?.expert_type || '')
            .trim()
            .toLowerCase();
        const planDuration = Number(plan?.duration_minutes);
        return planType === expertType && planDuration === Number(durationMinutes);
    });

    if (!matchedPlan) return null;
    return getAppointmentPrice(matchedPlan, currency);
}

function formatConsultationType(expertType) {
    const type = String(expertType || '')
        .trim()
        .toLowerCase();
    if (type === 'revive') return 'Revive Consultation';
    if (type === 'premium') return 'Premium Consultation';
    return expertType;
}

const AppointmentService = {

    //! Public
    async getAppointmentPlans({ requestUser, geolocation }) {
        const settings = await PlatformSettings.findOne({}, { appointment_plans: 1 }).lean();
        if (!settings) throw ApiResponseUtils.createApiError('Platform settings not configured.', 400);
        const tokenCurrency = CommonUtils.normalizeCurrency(requestUser?.currency);
        const geoCurrency = CommonUtils.normalizeCurrency(geolocation?.currency);
        const displayCurrency = tokenCurrency || geoCurrency || 'USD';
        const result = (settings.appointment_plans || [])
            .map((plan) => {
                const expertType = String(plan?.expert_type || '')
                    .trim()
                    .toLowerCase();
                const durationMinutes = Number(plan?.duration_minutes);
                const resolvedPrice = getAppointmentPrice(plan, displayCurrency);
                return { expert_type: expertType, duration_minutes: durationMinutes, currency: displayCurrency, price: resolvedPrice };
            })
            .filter(
                (plan) =>
                    ['revive', 'premium'].includes(plan?.expert_type) &&
                    CommonUtils.isValidNumber(plan?.duration_minutes) &&
                    plan?.duration_minutes > 0 &&
                    CommonUtils.isValidNumber(plan?.price)
            );
        return { status: true, message: 'Appointment plans fetched successfully.', result: { data: result, display_currency: displayCurrency } };
    },

    async verifyAppointmentPaymentViaWebhook({ rawPayload, headers, payload }) {
        if (!RazorpayService.isWebhookConfigured()) throw ApiResponseUtils.createApiError('Webhook secret not configured on server', 500);
        if (!RazorpayService.verifyWebhookSignature({ rawBody: rawPayload, signature: headers['x-razorpay-signature'] }))
            throw ApiResponseUtils.createApiError('Invalid webhook signature', 400);

        const event = payload?.event;
        const paymentDetails = payload?.payload?.payment?.entity;
        if (!paymentDetails) return { status: false, message: 'No payment entity found' };

        if (event !== 'payment.captured' && event !== 'payment.failed') return { status: true, message: 'Event ignored' };
        const orderId = paymentDetails.order_id;

        //* Find the corresponding appointment booking entry
        const existingAppointment = await AppointmentBooking.findOne({ razorpayorderId: orderId });
        if (!existingAppointment) throw ApiResponseUtils.createApiError('Appointment booking not found for webhook.', 404);
        const existingCustomer = await Customer.findById(existingAppointment.customerId);
        const wasPaymentSuccessful = existingAppointment.payment_status === 'Success';

        //* Update appointment booking history
        existingAppointment.razorpaypaymentId = paymentDetails.id;
        RazorpayUtils.setPaymentMethod(existingAppointment, paymentDetails);

        let notification_title, notification_message;
        if (existingAppointment.payment_status === 'Success') {
            existingAppointment.appointment_status = 'Booked';
            notification_title = '✨ Payment Successful ✨';
            notification_message = 'Your payment was already verified.';
        } else if (event === 'payment.captured') {
            existingAppointment.payment_status = 'Success';
            existingAppointment.appointment_status = 'Booked';
            notification_title = '✨ Payment Successful ✨';
            notification_message = 'Your payment was successful. Booking recorded.';
        } else {
            existingAppointment.payment_status = 'Failed';
            existingAppointment.appointment_status = 'Cancelled';
            notification_title = 'Payment Failed';
            notification_message = 'Your payment was failed or cancelled. Please try again!!!';
        }

        await FirebaseNotificationService.sendPushNotificationToUser(existingCustomer, { data: { title: notification_title, message: notification_message } });

        await existingAppointment.save();
        if (event === 'payment.captured' && !wasPaymentSuccessful) {
            await Msg91WhatsAppService.sendCustomerAppointmentBookingReceived({
                phone_number: existingCustomer?.phone_number,
                dial_code: existingCustomer?.dial_code,
                customer_name: existingCustomer?.name || existingAppointment.name,
                preferred_datetime: DateUtils.formatWhatsAppDateTime(existingAppointment.preferred_datetime, existingAppointment.timezone),
                consultation_type: formatConsultationType(existingAppointment.expert_type),
                reference_number: existingAppointment.reference_number
            });
            await BrevoEmailService.sendCustomerAppointmentBookingReceived({
                email: existingCustomer?.email,
                customer_name: existingCustomer?.name || existingAppointment.name,
                preferred_datetime: DateUtils.formatWhatsAppDateTime(existingAppointment.preferred_datetime, existingAppointment.timezone),
                consultation_type: formatConsultationType(existingAppointment.expert_type),
                reference_number: existingAppointment.reference_number
            });
        }
        return { status: true, message: 'Webhook processed successfully' };
    },

    //! Admin
    async getAppointmentBookings({ filters }) {
        const { customerId, consultantId, payment_status, appointment_status, expert_type, duration_minutes, start_date, end_date } = filters;
        const filter = {};

        if (customerId) filter.customerId = customerId;
        if (consultantId) filter.consultantId = consultantId;
        if (payment_status) filter.payment_status = payment_status;
        if (appointment_status) filter.appointment_status = appointment_status;
        if (expert_type) filter.expert_type = expert_type;
        if (duration_minutes) filter.duration_minutes = Number(duration_minutes);

        if (start_date || end_date) {
            filter.createdAt = {};
            if (start_date) filter.createdAt.$gte = new Date(start_date);
            if (end_date) filter.createdAt.$lte = new Date(end_date);
        }

        const pageData = await AdminListPaginationUtils.paginateAdminQuery(
            AppointmentBooking.find(filter)
                .populate('customerId', 'name email phone_number image')
                .populate('consultantId', 'name image tagline email')
                .sort({ createdAt: -1 })
                .lean(),
            filters
        );
        const { result } = pageData;

        return {
            status: true,
            message: 'Purchased appointments fetched successfully.',
            result,
            ...(pageData.pagination ? { pagination: pageData.pagination } : {})
        };
    },

    async assignAppointment({ payload }) {
        const { appointmentId, consultantId, zoom_meeting_link, scheduled_date, scheduled_time, admin_note, timezone } = payload;

        const requiredFields = ['appointmentId', 'consultantId', 'zoom_meeting_link'];
        const missingFields = requiredFields.filter((field) => !payload[field]);
        AppointmentValidator.validateAssignAppointmentMissingFields(missingFields);

        AppointmentValidator.validateAssignAppointmentZoomMeetingLink(zoom_meeting_link);

        const [appointment, consultant] = await Promise.all([AppointmentBooking.findById(appointmentId), Consultant.findById(consultantId)]);

        if (!appointment) throw ApiResponseUtils.createApiError('Appointment booking not found.', 404);
        if (!consultant) throw ApiResponseUtils.createApiError('Consultant not found.', 404);
        if (appointment.payment_status !== 'Success') throw ApiResponseUtils.createApiError('Payment is not successful. Appointment cannot be confirmed.', 400);
        if (appointment.appointment_status === 'Cancelled') throw ApiResponseUtils.createApiError('Cancelled appointment cannot be assigned.', 400);
        if (appointment.appointment_status === 'Completed') throw ApiResponseUtils.createApiError('Completed appointment cannot be assigned again.', 400);
        const wasAppointmentConfirmed = appointment.appointment_status === 'Confirmed';

        let scheduledAt = appointment.preferred_datetime;
        if (scheduled_date && scheduled_time) {
            scheduledAt = DateUtils.parseZonedDateTime(scheduled_date, scheduled_time, timezone);
        }
        console.log({ timezone, scheduled_date, scheduled_time, scheduledAt });

        appointment.scheduled_at = scheduledAt;
        appointment.consultantId = consultant._id;
        appointment.consultant_name = consultant.name;
        appointment.consultant_image = consultant.image;
        appointment.zoom_meeting_link = zoom_meeting_link;
        appointment.admin_note = admin_note || appointment.admin_note;
        appointment.appointment_status = 'Confirmed';

        await appointment.save();

        const existingCustomer = await Customer.findById(appointment.customerId);
        await FirebaseNotificationService.sendPushNotificationToUser(existingCustomer, {
            data: {
                title: 'Consultation Confirmed',
                message: `Your appointment is confirmed with ${consultant.name}. Join using the provided Zoom link at preferred time.`
            }
        });
        await FirebaseNotificationService.sendPushNotificationToUser(consultant, {
            data: { title: 'Appointment Assigned', message: 'A scheduled consultation has been assigned to you.' }
        });
        if (!wasAppointmentConfirmed) {
            await Msg91WhatsAppService.sendCustomerAppointmentConfirmed({
                phone_number: existingCustomer?.phone_number,
                dial_code: existingCustomer?.dial_code,
                customer_name: existingCustomer?.name || appointment.name,
                expert_name: consultant.name,
                appointment_datetime: DateUtils.formatWhatsAppDateTime(appointment.scheduled_at, appointment.timezone),
                consultation_type: formatConsultationType(appointment.expert_type),
                reference_number: appointment.reference_number,
                session_link: appointment.zoom_meeting_link
            });
            await BrevoEmailService.sendCustomerAppointmentConfirmed({
                email: existingCustomer?.email,
                customer_name: existingCustomer?.name || appointment.name,
                expert_name: consultant.name,
                appointment_datetime: DateUtils.formatWhatsAppDateTime(appointment.scheduled_at, appointment.timezone),
                consultation_type: formatConsultationType(appointment.expert_type),
                reference_number: appointment.reference_number,
                session_link: appointment.zoom_meeting_link
            });
        }

        return { status: true, message: 'Appointment assigned and confirmed successfully.', result: appointment };
    },

    async manageAppointmentStatus({ payload }) {
        const { appointmentId } = payload;
        AppointmentValidator.requireAppointmentId(appointmentId);

        const appointment = await AppointmentBooking.findById(appointmentId);
        if (!appointment) throw ApiResponseUtils.createApiError('Appointment booking not found.', 404);

        //* 1) Payment must be successful.
        if (appointment.payment_status !== 'Success') {
            throw ApiResponseUtils.createApiError('Only successful payment appointments can be marked as Completed.', 400);
        }

        //* Complete-only flow rules:

        //* 2) Appointment must be assigned/confirmed.
        if (!(appointment.consultantId || appointment.appointment_status === 'Confirmed')) {
            throw ApiResponseUtils.createApiError('Only assigned appointments can be marked as Completed.', 400);
        }

        //* 3) Idempotency / invalid current states.
        if (appointment.appointment_status === 'Completed') {
            throw ApiResponseUtils.createApiError('Appointment is already completed.', 400);
        }
        if (appointment.appointment_status === 'Cancelled') {
            throw ApiResponseUtils.createApiError('Cancelled appointment cannot be marked as Completed.', 400);
        }

        appointment.appointment_status = 'Completed';
        await appointment.save();

        const existingCustomer = await Customer.findById(appointment.customerId);
        await FirebaseNotificationService.sendPushNotificationToUser(existingCustomer, {
            data: { title: 'Appointment Completed', message: 'Your appointment status is now Completed.' }
        });

        return { status: true, message: 'Appointment status updated successfully.', result: appointment };
    },

    //! Customer
    async initiateAppointmentPayment({ requestUser, payload }) {
        const customerId = requestUser._id;
        const {
            name,
            email,
            date_of_birth,
            time_of_birth,
            birth_place,
            spouses_date_of_birth,
            spouses_time_of_birth,
            spouse_birth_place,
            questions_or_concerns,
            preferred_date,
            preferred_time,
            expert_type,
            duration_minutes,
            timezone
        } = payload;

        const requiredFields = ['name', 'email', 'date_of_birth', 'time_of_birth', 'preferred_date', 'preferred_time', 'expert_type', 'duration_minutes'];
        const missingFields = requiredFields.filter((field) => payload[field] === undefined || payload[field] === null || payload[field] === '');
        AppointmentValidator.validateAssignAppointmentMissingFields(missingFields);

        const normalizedType = String(expert_type).trim().toLowerCase();
        const normalizedDuration = Number(duration_minutes);
        AppointmentValidator.validateInitiateAppointmentPaymentNormalizedType(normalizedType);
        AppointmentValidator.validateInitiateAppointmentPaymentNormalizedDuration(normalizedDuration);

        let dateOfBirth, spouseDob, preferredDateTime;
        dateOfBirth = DateUtils.parseZonedDateTime(date_of_birth, time_of_birth, timezone);
        spouseDob = DateUtils.parseZonedDateTime(spouses_date_of_birth, spouses_time_of_birth, timezone);
        preferredDateTime = DateUtils.parseZonedDateTime(preferred_date, preferred_time, timezone);

        const [settings, customer] = await Promise.all([PlatformSettings.findOne().lean(), Customer.findById(customerId)]);

        if (!settings) throw ApiResponseUtils.createApiError('Platform settings not configured for appointments.', 400);
        if (!customer) throw ApiResponseUtils.createApiError('Customer not found.', 404);

        const minSlot = Number(settings.appointment_minimum_duration_minutes ?? 30);
        if (normalizedDuration < minSlot) throw ApiResponseUtils.createApiError(`Minimum slot duration is ${minSlot} minutes.`, 400);

        const tokenCurrency = CommonUtils.normalizeCurrency(requestUser?.currency);
        const walletCurrency = CommonUtils.normalizeCurrency(customer?.wallet_currency);
        const currency = tokenCurrency || walletCurrency;
        if (!currency) throw ApiResponseUtils.createApiError('Customer currency is invalid. Please login again.', 400);
        const amount = resolveAppointmentPrice(settings, normalizedType, normalizedDuration, currency);
        if (amount === null || Number.isNaN(amount)) throw ApiResponseUtils.createApiError('Appointment pricing is not configured properly.', 400);

        const response = await RazorpayService.createOrder({ amount, currency, receipt: `appointment_${Date.now()}` });

        const appointment = await CommonUtils.createWithUniqueReference(
            AppointmentBooking,
            {
                customerId,
                name,
                email,
                timezone,
                birth_datetime: dateOfBirth,
                birth_place,
                spouse_birth_datetime: spouseDob,
                spouse_birth_place,
                preferred_datetime: preferredDateTime,
                questions_or_concerns,
                expert_type: normalizedType,
                duration_minutes: normalizedDuration,
                amount,
                currency,
                razorpayorderId: response.id,
                payment_status: 'Pending'
            },
            'RR-APT'
        );

        return {
            status: true,
            message: 'Appointment payment initiated',
            result: {
                key_id: RazorpayService.getKeyId(),
                orderId: response.id,
                currency: response.currency,
                amount,
                name: customer.name || PROJECT_NAME,
                email: customer.email || PROJECT_SUPPORT_EMAIL,
                contact: customer.phone_number,
                image: customer.image || PROJECT_LOGO,
                appointmentId: appointment._id
            }
        };
    },

    async verifyAppointmentPayment({ requestUser, payload }) {
        const customerId = requestUser._id;
        const { razorpay_payment_id, razorpay_order_id, razorpay_signature } = payload;

        if (!RazorpayService.verifyPaymentSignature({ orderId: razorpay_order_id, paymentId: razorpay_payment_id, signature: razorpay_signature }))
            return { status: false, message: 'Invalid payment signature.' };

        const [paymentDetails, existingCustomer, existingAppointment] = await Promise.all([
            RazorpayService.fetchPayment(razorpay_payment_id),
            Customer.findById(customerId),
            AppointmentBooking.findOne({ razorpayorderId: razorpay_order_id })
        ]);

        if (!existingAppointment) throw ApiResponseUtils.createApiError('Appointment booking not found.', 404);
        const wasPaymentSuccessful = existingAppointment.payment_status === 'Success';

        //* Update appointment booking history
        existingAppointment.razorpaypaymentId = razorpay_payment_id;
        RazorpayUtils.setPaymentMethod(existingAppointment, paymentDetails);

        let notification_title, notification_message, status;

        if (existingAppointment.payment_status === 'Success') {
            existingAppointment.appointment_status = 'Booked';
            notification_title = '✨ Payment Successful ✨';
            notification_message = 'Your payment was already verified.';
            status = true;
        } else if (paymentDetails.status === 'captured') {
            existingAppointment.payment_status = 'Success';
            existingAppointment.appointment_status = 'Booked';
            notification_title = '✨ Payment Successful ✨';
            notification_message = 'Your payment was successful. Booking recorded.';
            status = true;
        } else {
            existingAppointment.payment_status = 'Failed';
            existingAppointment.appointment_status = 'Cancelled';
            notification_title = 'Payment Failed';
            notification_message = 'Your payment was failed or cancelled. Please try again!!!';
            status = false;
        }

        await FirebaseNotificationService.sendPushNotificationToUser(existingCustomer, { data: { title: notification_title, message: notification_message } });

        await existingAppointment.save();
        if (status && !wasPaymentSuccessful) {
            await Msg91WhatsAppService.sendCustomerAppointmentBookingReceived({
                phone_number: existingCustomer?.phone_number,
                dial_code: existingCustomer?.dial_code,
                customer_name: existingCustomer?.name || existingAppointment.name,
                preferred_datetime: DateUtils.formatWhatsAppDateTime(existingAppointment.preferred_datetime, existingAppointment.timezone),
                consultation_type: formatConsultationType(existingAppointment.expert_type),
                reference_number: existingAppointment.reference_number
            });
            await BrevoEmailService.sendCustomerAppointmentBookingReceived({
                email: existingCustomer?.email,
                customer_name: existingCustomer?.name || existingAppointment.name,
                preferred_datetime: DateUtils.formatWhatsAppDateTime(existingAppointment.preferred_datetime, existingAppointment.timezone),
                consultation_type: formatConsultationType(existingAppointment.expert_type),
                reference_number: existingAppointment.reference_number
            });
        }
        return { status, message: notification_message, result: existingAppointment };
    },

    async cancelAppointmentPayment({ requestUser, payload }) {
        const customerId = requestUser._id;
        const { razorpay_order_id } = payload;

        const [existingCustomer, existingAppointment] = await Promise.all([
            Customer.findById(customerId),
            AppointmentBooking.findOne({ customerId, razorpayorderId: razorpay_order_id })
        ]);

        if (!existingAppointment) throw ApiResponseUtils.createApiError('Appointment booking not found', 404);
        if (existingAppointment.payment_status !== 'Pending') return { status: true, message: 'Payment already updated.' };

        existingAppointment.payment_status = 'Cancelled';
        existingAppointment.appointment_status = 'Cancelled';
        await existingAppointment.save();

        await FirebaseNotificationService.sendPushNotificationToUser(existingCustomer, {
            data: { title: 'Payment Cancelled', message: 'You’ve cancelled the payment. Don’t worry, you can try again anytime!!!' }
        });
        await Msg91WhatsAppService.sendCustomerAppointmentPaymentCancelled({
            phone_number: existingCustomer?.phone_number,
            dial_code: existingCustomer?.dial_code,
            customer_name: existingCustomer?.name || existingAppointment.name,
            reference_number: existingAppointment.reference_number
        });
        await BrevoEmailService.sendCustomerAppointmentPaymentCancelled({
            email: existingCustomer?.email,
            customer_name: existingCustomer?.name || existingAppointment.name,
            reference_number: existingAppointment.reference_number
        });
        return { status: true, message: 'You have cancelled the payment.' };
    },

    async getLatestSuccessfulBooking({ requestUser }) {
        const customerId = requestUser._id;
        const result = await AppointmentBooking.findOne({ customerId, payment_status: 'Success' })
            .sort({ createdAt: -1 })
            .populate('consultantId', 'name image tagline')
            .lean();

        if (!result) return { status: false, message: 'No successful appointment purchase found.' };
        return { status: true, message: 'Last successful appointment booking fetched successfully.', result };
    },

    async getAppointmentBookingHistory({ requestUser, filters }) {
        const customerId = requestUser._id;
        const { view = 'all' } = filters;
        AppointmentValidator.validateGetAppointmentBookingHistoryView(view);

        const now = new Date();
        if (ListPaginationUtils.listPage(filters)) {
            const upcoming = {
                payment_status: 'Success',
                appointment_status: { $in: ['Booked', 'Confirmed'] },
                $expr: { $gte: [{ $ifNull: ['$scheduled_at', '$preferred_datetime'] }, now] }
            };
            const filter = { customerId, ...(view === 'upcoming' ? upcoming : view === 'past' ? { $nor: [upcoming] } : {}) };
            const pageData = await ListPaginationUtils.paginateQuery(
                AppointmentBooking.find(filter).populate('consultantId', 'name image tagline email').lean(),
                filters
            );
            const completed = await AppointmentBooking.countDocuments({ $and: [filter, { appointment_status: 'Completed' }] });
            return { status: true, message: 'Appointment history fetched successfully.', ...pageData, summary: { completed } };
        }

        const appointments = await AppointmentBooking.find({ customerId }).populate('consultantId', 'name image tagline email').sort({ createdAt: -1 }).lean();

        const isUpcoming = (item) => {
            const effectiveDate = item.scheduled_at || item.preferred_datetime;
            if (!effectiveDate) return false;
            if (item.payment_status !== 'Success') return false;
            return ['Booked', 'Confirmed'].includes(item.appointment_status) && new Date(effectiveDate) >= now;
        };

        let result = appointments;
        if (view === 'upcoming') result = appointments.filter(isUpcoming);
        if (view === 'past') result = appointments.filter((item) => !isUpcoming(item));

        return { status: true, message: 'Appointment history fetched successfully.', result };
    }
};

export default AppointmentService;
