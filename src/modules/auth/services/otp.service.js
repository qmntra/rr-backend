import crypto from 'crypto';

import moment from 'moment';

import { TEST_PHONE_NUMBER } from '../../../config/env.config.js';

import CommonUtils from '../../../shared/utils/common.utils.js';

import msg91SmsService from '../../../infrastructure/messaging/msg91-sms.service.js';
import msg91WhatsappService from '../../../infrastructure/messaging/msg91-whatsapp.service.js';
import brevoEmailService from '../../../infrastructure/messaging/brevo-email.service.js';

//! Function to generate a custom OTP with expiration time using crypto and without using a loop
function generateOtpWithExpiry({ phone_number, dial_code, length = 6, expiry_second = 600 }) {
    const FIXED_TEST_OTP = '1234567890'.slice(0, length);
    const mobile_number = CommonUtils.attachDialCodeToPhone({ phone_number, dial_code });
    const otp = mobile_number === TEST_PHONE_NUMBER ? FIXED_TEST_OTP : crypto.randomInt(0, Math.pow(10, length)).toString().padStart(length, '0'); //* Generate OTP using crypto.randomInt

    const currentISTDateTime = moment().utcOffset('+05:30').format('YYYY-MM-DDTHH:mm:ss');
    const expiry = moment.utc(currentISTDateTime).add(expiry_second, 'second');

    return { otp, expiry }; // OTP: 923476, Expiry: 2024-12-01T08:55:43.060Z
}

//! Function to send OTP
const sendOTP = async ({ phone_number, otp, dial_code }) => {
    const mobile_number = CommonUtils.attachDialCodeToPhone({ phone_number, dial_code });
    return msg91SmsService.sendOtp({ mobile_number, otp });
};

const sendWhatsaapOTP = async ({ phone_number, otp, dial_code }) => {
    const mobile_number = CommonUtils.attachDialCodeToPhone({ phone_number, dial_code });
    return msg91WhatsappService.sendOtp({ mobile_number, otp });
};

const sendEmailOTP = async ({ email, otp }) => {
    return brevoEmailService.sendOtp({ email, otp });
};

const sendWelcomeEmail = async ({ email }) => {
    return brevoEmailService.sendWelcome({ email });
};

export default { generateOtpWithExpiry, sendOTP, sendWhatsaapOTP, sendEmailOTP, sendWelcomeEmail };
