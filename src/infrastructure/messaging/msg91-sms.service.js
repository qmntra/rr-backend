import axios from 'axios';

import { MSG91_SMS_TEMPLATE_ID, MSG91_SMS_AUTH_KEY, MSG91_SMS_API_URL, MSG91_SMS_ENABLED, MSG91_SMS_TIMEOUT_MS } from '../../config/env.config.js';

const deliveryDisabled = !MSG91_SMS_ENABLED;

const sendOtp = async ({ mobile_number, otp }) => {
    if (deliveryDisabled) {
        console.log('[MSG91_SMS_ENABLED] Skipped MSG91 SMS OTP.');
        return { status: true, skipped: true, message: 'MSG91 SMS skipped because delivery is disabled.' };
    }

    if (!MSG91_SMS_API_URL || !MSG91_SMS_AUTH_KEY || !MSG91_SMS_TEMPLATE_ID || !Number.isFinite(MSG91_SMS_TIMEOUT_MS) || MSG91_SMS_TIMEOUT_MS <= 0)
        return { status: false, configuration: true, message: 'SMS delivery is not configured.' };

    const otp_code = String(otp);
    const url = MSG91_SMS_API_URL;

    const options = {
        method: 'POST',
        url,
        timeout: MSG91_SMS_TIMEOUT_MS,
        headers: { accept: 'application/json', 'content-type': 'application/json', authkey: MSG91_SMS_AUTH_KEY },
        data: {
            flow_id: MSG91_SMS_TEMPLATE_ID,
            short_url: 0,
            recipients: [{ mobiles: mobile_number, var1: otp_code }]
        }
    };

    try {
        const response = await axios.request(options);
        console.log('SMS request accepted.', response.status);

        return { status: true, message: 'OTP sent successfully.' };
    } catch (error) {
        console.error('Error sending OTP:', error.code || error.name, error.response?.status);
        return { status: false, message: error || 'Failed to sent OTP.' };
    }
};

export default { sendOtp };
