import ApiResponseUtils from '../../../shared/utils/api-response.utils.js';

function validateGetConsultantsByExpertiseExpertiseTitle(expertiseTitle, expertiseSlug) {
    if (!expertiseTitle && !expertiseSlug) {
        throw ApiResponseUtils.createApiError('Expertise title or slug is required', 400);
    }
}

function requireSlug(slug) {
    if (!slug) throw ApiResponseUtils.createApiError('Slug is required.', 400);
}

function validateCreateConsultantEnquiryRequiredFields(missing_field) {
    if (missing_field.length > 0) throw ApiResponseUtils.createApiError(`Please provide : ${missing_field.join(', ')}.`, 400);
}

function validateCreateConsultantEnquiryPayload(payload) {
    if (payload.purpose_of_enquiry && !['joining_revive_readings', 'partnership', 'other'].includes(String(payload.purpose_of_enquiry).trim().toLowerCase())) {
        throw ApiResponseUtils.createApiError('Please provide a valid enquiry purpose.', 400);
    }
}

function validateCreateConsultantEnquiryPayload2(payload) {
    if (payload.experience !== undefined && payload.experience !== '' && (!Number.isFinite(Number(payload.experience)) || Number(payload.experience) < 0)) {
        throw ApiResponseUtils.createApiError('Experience must be a valid non-negative number.', 400);
    }
}

function requireConsultantId(consultantId) {
    if (!consultantId) throw ApiResponseUtils.createApiError('Consultant ID is required.', 400);
}

function requireWalletCurrency(wallet_currency) {
    if (!wallet_currency) throw ApiResponseUtils.createApiError('Please provide a valid wallet currency. Allowed values are INR or USD.', 400);
}

function requireRequestedCurrency(requestedCurrency) {
    if (!requestedCurrency) throw ApiResponseUtils.createApiError('Invalid wallet currency. Allowed values are INR or USD.', 400);
}

export default {
    validateGetConsultantsByExpertiseExpertiseTitle,
    requireSlug,
    validateCreateConsultantEnquiryRequiredFields,
    validateCreateConsultantEnquiryPayload,
    validateCreateConsultantEnquiryPayload2,
    requireConsultantId,
    requireWalletCurrency,
    requireRequestedCurrency
};
