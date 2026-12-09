import ApiResponseUtils from '../../../shared/utils/api-response.utils.js';

function requireEmail(email) {
    if (!email) throw ApiResponseUtils.createApiError('Email is required.', 400);
}

function validateSubscribeNewsletterEmailRegex(emailRegex, email) {
    if (!emailRegex.test(email)) throw ApiResponseUtils.createApiError('Please enter a valid email address.', 400);
}

export default { requireEmail, validateSubscribeNewsletterEmailRegex };
