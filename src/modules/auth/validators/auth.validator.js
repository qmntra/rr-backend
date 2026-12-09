import ApiResponseUtils from '../../../shared/utils/api-response.utils.js';

function normalizeCountry(country) {
    if (!country || typeof country !== 'object') return {};
    return {
        name: String(country.name || '').trim(),
        code: String(country.code || '')
            .trim()
            .toLowerCase(),
        dial_country_code: String(country.dial_country_code || '').trim(),
        dial_code: String(country.dial_code || '').trim()
    };
}

function normalizeCountryFromGeo(geoContext = {}) {
    const countryCode = String(geoContext.countryCode || '')
        .trim()
        .toLowerCase();
    if (!countryCode) return {};
    return { name: '', code: countryCode, dial_country_code: '', dial_code: '' };
}

function mergeCountryWithGeo({ geoCountry = {}, fallbackCountry = {} }) {
    if (!geoCountry?.code) return fallbackCountry;

    return {
        name: String(geoCountry.name || fallbackCountry.name || '').trim(),
        code: String(geoCountry.code || fallbackCountry.code || '')
            .trim()
            .toLowerCase(),
        dial_country_code: String(fallbackCountry.dial_country_code || '').trim(),
        dial_code: String(fallbackCountry.dial_code || '').trim()
    };
}

function sanitizeToken(token) {
    const normalized = String(token || '').trim();
    if (!normalized) return '';
    if (normalized.toLowerCase() === 'undefined' || normalized.toLowerCase() === 'null') return '';
    return normalized;
}

function extractFcmTokens(body = {}) {
    const appToken = sanitizeToken(body.app_fcm_token || body.appFcmToken || body.app_token || body.appToken);

    const webToken = sanitizeToken(body.web_fcm_token || body.webFcmToken || body.web_token || body.webToken);

    return { app_fcm_token: appToken, web_fcm_token: webToken };
}

function validateCreateSuperadminRequiredFields(missing_field) {
    if (missing_field.length > 0) throw ApiResponseUtils.createApiError(`Please provide : ${missing_field.join(', ')}.`, 400);
}

function validateOneLoginEmail(email, password) {
    if (!email || !password) throw ApiResponseUtils.createApiError('Please provide both email and password for login.', 400);
}

function validateSendOTPToCustomerRequiredFields(missing_field) {
    if (missing_field.length > 0) throw ApiResponseUtils.createApiError(`Please provide : ${missing_field.join(', ')} for login.`, 400);
}

function validateVerifyCustomerOtpRequiredFields(missing_field) {
    if (missing_field.length > 0) throw ApiResponseUtils.createApiError(`Please provide : ${missing_field.join(', ')} for verification.`, 400);
}

function requireNormalizedEmail(normalizedEmail) {
    if (!normalizedEmail) throw ApiResponseUtils.createApiError('Please provide : email for login.', 400);
}

function validateVerifyCustomerEmailOtpNormalizedEmail(normalizedEmail, otp) {
    if (!normalizedEmail || !otp) {
        throw ApiResponseUtils.createApiError('Please provide : email, otp for verification.', 400);
    }
}

function validateLoginSource(source) {
    if (source !== undefined && source !== 'app' && source !== 'web') {
        throw ApiResponseUtils.createApiError('Login source must be app or web.', 400);
    }
}

function validateChangePasswordPassword(password, confirm_password) {
    if (!password || !confirm_password) throw ApiResponseUtils.createApiError('Please provide password.', 400);
}

export default {
    validateLoginSource,
    validateCreateSuperadminRequiredFields,
    validateOneLoginEmail,
    validateSendOTPToCustomerRequiredFields,
    validateVerifyCustomerOtpRequiredFields,
    requireNormalizedEmail,
    validateVerifyCustomerEmailOtpNormalizedEmail,
    validateChangePasswordPassword,
    normalizeCountry,
    normalizeCountryFromGeo,
    mergeCountryWithGeo,
    extractFcmTokens
};
