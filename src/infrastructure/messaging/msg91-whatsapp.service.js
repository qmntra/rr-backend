import axios from 'axios';

import { MSG91_WHATSAPP_API_URL, MSG91_WHATSAPP_AUTH_KEY, MSG91_WHATSAPP_INTEGRATED_NUMBER, MSG91_WHATSAPP_TEMPLATE_NAME, MSG91_WHATSAPP_TEMPLATE_NAMESPACE, MSG91_WHATSAPP_ENABLED, MSG91_WHATSAPP_TIMEOUT_MS } from '../../config/env.config.js';

import CommonUtils from '../../shared/utils/common.utils.js';

const deliveryDisabled = !MSG91_WHATSAPP_ENABLED;

const sendOtp = async ({ mobile_number, otp }) => {
    if (deliveryDisabled) {
        console.log('[MSG91_WHATSAPP_ENABLED] Skipped MSG91 WhatsApp OTP.');
        return { status: true, skipped: true, message: 'MSG91 WhatsApp OTP skipped because delivery is disabled.' };
    }

    if (
        !MSG91_WHATSAPP_API_URL ||
        !MSG91_WHATSAPP_AUTH_KEY ||
        !MSG91_WHATSAPP_INTEGRATED_NUMBER ||
        !MSG91_WHATSAPP_TEMPLATE_NAME ||
        !Number.isFinite(MSG91_WHATSAPP_TIMEOUT_MS) ||
        MSG91_WHATSAPP_TIMEOUT_MS <= 0
    )
        return { status: false, configuration: true, message: 'WhatsApp delivery is not configured.' };

    const otp_code = String(otp || '').trim();
    const url = MSG91_WHATSAPP_API_URL;

    const authkey = String(MSG91_WHATSAPP_AUTH_KEY).trim();
    const integratedNumber = String(MSG91_WHATSAPP_INTEGRATED_NUMBER).trim();
    const templateName = String(MSG91_WHATSAPP_TEMPLATE_NAME).trim();
    const templateNamespace = String(MSG91_WHATSAPP_TEMPLATE_NAMESPACE).trim();

    const requestData = {
        integrated_number: integratedNumber,
        content_type: 'template',
        payload: {
            messaging_product: 'whatsapp',
            type: 'template',
            template: {
                name: templateName,
                language: { code: 'en', policy: 'deterministic' },
                namespace: templateNamespace,
                to_and_components: [
                    {
                        to: [mobile_number],
                        components: {
                            body_1: { type: 'text', value: otp_code },
                            button_1: { subtype: 'url', type: 'text', value: otp_code }
                        }
                    }
                ]
            }
        }
    };

    try {
        const response = await axios.post(url, requestData, {
            timeout: MSG91_WHATSAPP_TIMEOUT_MS,
            headers: { 'Content-Type': 'application/json', authkey }
        });

        console.log('WhatsApp OTP request accepted.', response.status);
        return { status: true, message: 'WhatsApp OTP sent successfully.' };
    } catch (error) {
        const failureReason = error?.response?.data || error?.message || 'Failed to send WhatsApp OTP.';
        console.error('Error sending WhatsApp OTP:', error.code || error.name, error.response?.status);
        return { status: false, message: failureReason };
    }
};

const sendNamedTemplate = async ({ phone_number, dial_code, template_name, variables = {}, namespace = null }) => {
    if (deliveryDisabled) {
        console.log(`[MSG91_WHATSAPP_ENABLED] Skipped MSG91 WhatsApp template ${template_name}.`);
        return { status: true, skipped: true, message: 'MSG91 WhatsApp message skipped because delivery is disabled.' };
    }

    if (
        !MSG91_WHATSAPP_API_URL ||
        !MSG91_WHATSAPP_AUTH_KEY ||
        !MSG91_WHATSAPP_INTEGRATED_NUMBER ||
        !Number.isFinite(MSG91_WHATSAPP_TIMEOUT_MS) ||
        MSG91_WHATSAPP_TIMEOUT_MS <= 0
    )
        return { status: false, configuration: true, message: 'WhatsApp delivery is not configured.' };

    const mobile_number = CommonUtils.attachDialCodeToPhone({ phone_number, dial_code });

    if (!mobile_number) return { status: false, message: 'Customer phone number is required.' };

    const normalizedVariables = Object.fromEntries(Object.entries(variables).map(([key, value]) => [key, String(value ?? '').trim()]));
    const missingVariable = Object.entries(normalizedVariables).find(([, value]) => !value);
    if (missingVariable) return { status: false, message: `${missingVariable[0]} is required.` };

    const components = Object.fromEntries(
        Object.entries(normalizedVariables).map(([parameterName, value]) => [`body_${parameterName}`, { type: 'text', value, parameter_name: parameterName }])
    );

    const requestData = {
        integrated_number: String(MSG91_WHATSAPP_INTEGRATED_NUMBER).trim(),
        content_type: 'template',
        payload: {
            messaging_product: 'whatsapp',
            type: 'template',
            template: {
                name: template_name,
                language: { code: 'en', policy: 'deterministic' },
                namespace,
                to_and_components: [
                    {
                        to: [mobile_number],
                        components
                    }
                ]
            }
        }
    };

    try {
        const response = await axios.post(MSG91_WHATSAPP_API_URL, requestData, {
            timeout: MSG91_WHATSAPP_TIMEOUT_MS,
            headers: { 'Content-Type': 'application/json', authkey: String(MSG91_WHATSAPP_AUTH_KEY).trim() }
        });

        console.log(`${template_name} WhatsApp request accepted.`, response.status);
        return { status: true, message: 'WhatsApp utility message sent successfully.' };
    } catch (error) {
        const failureReason = error?.response?.data || error?.message || 'Failed to send WhatsApp utility message.';
        console.error(`${template_name} WhatsApp error:`, error.code || error.name, error.response?.status);
        return { status: false, message: failureReason };
    }
};

const sendUtilityTemplate = async ({ phone_number, dial_code, customer_name, template_name }) => {
    return sendNamedTemplate({
        phone_number,
        dial_code,
        template_name,
        variables: { customer_name },
        namespace: null
    });
};

const sendCustomerRequestMissed = async (data) => {
    return sendUtilityTemplate({ ...data, template_name: 'customer_request_missed' });
};

const sendCustomerRequestCancelled = async (data) => {
    return sendUtilityTemplate({ ...data, template_name: 'customer_request_cancelled' });
};

const sendCustomerRechargeCancelled = async (data) => {
    return sendUtilityTemplate({ ...data, template_name: 'customer_recharge_cancelled' });
};

const sendCustomerAppointmentConfirmed = async ({
    phone_number,
    dial_code,
    customer_name,
    expert_name,
    appointment_datetime,
    consultation_type,
    reference_number,
    session_link
}) => {
    return sendNamedTemplate({
        phone_number,
        dial_code,
        template_name: 'customer_appointment_confirmed',
        namespace: String(MSG91_WHATSAPP_TEMPLATE_NAMESPACE || '').trim() || null,
        variables: { customer_name, expert_name, appointment_datetime, consultation_type, reference_number, session_link }
    });
};

const sendCustomerAppointmentBookingReceived = async ({ phone_number, dial_code, customer_name, preferred_datetime, consultation_type, reference_number }) => {
    return sendNamedTemplate({
        phone_number,
        dial_code,
        template_name: 'customer_appointment_booking_received',
        namespace: String(MSG91_WHATSAPP_TEMPLATE_NAMESPACE || '').trim() || null,
        variables: { customer_name, preferred_datetime, consultation_type, reference_number }
    });
};

const sendCustomerReportPurchaseReceived = async ({ phone_number, dial_code, customer_name, report_name, reference_number, purchase_date }) => {
    return sendNamedTemplate({
        phone_number,
        dial_code,
        template_name: 'customer_report_purchase_received',
        namespace: String(MSG91_WHATSAPP_TEMPLATE_NAMESPACE || '').trim() || null,
        variables: { customer_name, report_name, reference_number, purchase_date }
    });
};

const sendCustomerAppointmentPaymentCancelled = async ({ phone_number, dial_code, customer_name, reference_number }) => {
    return sendNamedTemplate({
        phone_number,
        dial_code,
        template_name: 'customer_appointment_payment_cancelled',
        namespace: String(MSG91_WHATSAPP_TEMPLATE_NAMESPACE || '').trim() || null,
        variables: { customer_name, reference_number }
    });
};

const sendCustomerReportPaymentCancelled = async ({ phone_number, dial_code, customer_name, reference_number }) => {
    return sendNamedTemplate({
        phone_number,
        dial_code,
        template_name: 'customer_report_payment_cancelled',
        namespace: String(MSG91_WHATSAPP_TEMPLATE_NAMESPACE || '').trim() || null,
        variables: { customer_name, reference_number }
    });
};

export default {
    sendOtp,
    sendCustomerRequestMissed,
    sendCustomerRequestCancelled,
    sendCustomerRechargeCancelled,
    sendCustomerAppointmentConfirmed,
    sendCustomerAppointmentBookingReceived,
    sendCustomerReportPurchaseReceived,
    sendCustomerAppointmentPaymentCancelled,
    sendCustomerReportPaymentCancelled
};
