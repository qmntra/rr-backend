import axios from 'axios';

import EMAIL_TEMPLATE_IDS from './brevo-email.constants.js';
import { BREVO_EMAIL_API_URL, BREVO_API_KEY, BREVO_EMAIL_ENABLED, BREVO_EMAIL_TIMEOUT_MS } from '../../config/env.config.js';

const deliveryDisabled = !BREVO_EMAIL_ENABLED;

const sendTemplateEmail = async ({ email, templateId, params = {}, templateName }) => {
    if (deliveryDisabled) {
        console.log(`[BREVO_EMAIL_ENABLED] Skipped ${templateName} email.`);
        return { status: true, skipped: true, message: 'Brevo email skipped because delivery is disabled.' };
    }

    if (!BREVO_EMAIL_API_URL || !BREVO_API_KEY || !Number.isFinite(BREVO_EMAIL_TIMEOUT_MS) || BREVO_EMAIL_TIMEOUT_MS <= 0)
        return { status: false, configuration: true, message: 'Email delivery is not configured.' };

    const normalizedEmail = String(email || '')
        .trim()
        .toLowerCase();
    if (!normalizedEmail) return { status: false, message: 'Customer email is required.' };

    const payload = {
        to: [{ email: normalizedEmail }],
        templateId,
        ...(Object.keys(params).length ? { params: Object.fromEntries(Object.entries(params).map(([key, value]) => [key, String(value ?? '').trim()])) } : {})
    };

    try {
        const response = await axios.post(BREVO_EMAIL_API_URL, payload, {
            timeout: BREVO_EMAIL_TIMEOUT_MS,
            headers: { 'Content-Type': 'application/json', accept: 'application/json', 'api-key': BREVO_API_KEY }
        });

        console.log(`${templateName} email accepted.`, response.status);
        return { status: true, message: `${templateName} email sent successfully.` };
    } catch (error) {
        const failureReason = error?.response?.data || error?.message || `Failed to send ${templateName} email.`;
        console.error(`Error sending ${templateName} email:`, error.code || error.name, error.response?.status);
        return { status: false, message: failureReason };
    }
};

const sendOtp = ({ email, otp }) =>
    sendTemplateEmail({
        email,
        templateId: EMAIL_TEMPLATE_IDS.otp,
        params: { otp },
        templateName: 'Email OTP'
    });

const sendWelcome = ({ email }) => sendTemplateEmail({ email, templateId: EMAIL_TEMPLATE_IDS.welcome, templateName: 'Welcome' });

const sendCustomerRequestMissed = ({ email, customer_name }) =>
    sendTemplateEmail({
        email,
        templateId: EMAIL_TEMPLATE_IDS.customerRequestMissed,
        params: { customer_name },
        templateName: 'Customer request missed'
    });

const sendCustomerRequestCancelled = ({ email, customer_name }) =>
    sendTemplateEmail({
        email,
        templateId: EMAIL_TEMPLATE_IDS.customerRequestCancelled,
        params: { customer_name },
        templateName: 'Customer request cancelled'
    });

const sendCustomerRechargeCancelled = ({ email, customer_name }) =>
    sendTemplateEmail({
        email,
        templateId: EMAIL_TEMPLATE_IDS.customerRechargeCancelled,
        params: { customer_name },
        templateName: 'Customer recharge cancelled'
    });

const sendCustomerAppointmentConfirmed = ({ email, customer_name, expert_name, appointment_datetime, consultation_type, reference_number, session_link }) =>
    sendTemplateEmail({
        email,
        templateId: EMAIL_TEMPLATE_IDS.customerAppointmentConfirmed,
        params: { customer_name, expert_name, appointment_datetime, consultation_type, reference_number, session_link },
        templateName: 'Customer appointment confirmed'
    });

const sendCustomerAppointmentBookingReceived = ({ email, customer_name, preferred_datetime, consultation_type, reference_number }) =>
    sendTemplateEmail({
        email,
        templateId: EMAIL_TEMPLATE_IDS.customerAppointmentBookingReceived,
        params: { customer_name, preferred_datetime, consultation_type, reference_number },
        templateName: 'Customer appointment booking received'
    });

const sendCustomerReportPurchaseReceived = ({ email, customer_name, report_name, reference_number, purchase_date }) =>
    sendTemplateEmail({
        email,
        templateId: EMAIL_TEMPLATE_IDS.customerReportPurchaseReceived,
        params: { customer_name, report_name, reference_number, purchase_date },
        templateName: 'Customer report purchase received'
    });

const sendCustomerAppointmentPaymentCancelled = ({ email, customer_name, reference_number }) =>
    sendTemplateEmail({
        email,
        templateId: EMAIL_TEMPLATE_IDS.customerAppointmentPaymentCancelled,
        params: { customer_name, reference_number },
        templateName: 'Customer appointment payment cancelled'
    });

const sendCustomerReportPaymentCancelled = ({ email, customer_name, reference_number }) =>
    sendTemplateEmail({
        email,
        templateId: EMAIL_TEMPLATE_IDS.customerReportPaymentCancelled,
        params: { customer_name, reference_number },
        templateName: 'Customer report payment cancelled'
    });

export default {
    sendOtp,
    sendWelcome,
    sendCustomerRequestMissed,
    sendCustomerRequestCancelled,
    sendCustomerRechargeCancelled,
    sendCustomerAppointmentConfirmed,
    sendCustomerAppointmentBookingReceived,
    sendCustomerReportPurchaseReceived,
    sendCustomerAppointmentPaymentCancelled,
    sendCustomerReportPaymentCancelled
};
