import ApiResponseUtils from '../../../shared/utils/api-response.utils.js';

function validateCreateWelcomeMessageRequiredFields(missing_field) {
    if (missing_field.length > 0) throw ApiResponseUtils.createApiError(`Please provide : ${missing_field.join(', ')}.`, 400);
}

function requireWelcomemessageId(welcomemessageId) {
    if (!welcomemessageId) throw ApiResponseUtils.createApiError('Welcome message id is required.', 400);
}

function validateUpdateWelcomeMessageRequiredFields(missing_field) {
    if (missing_field.length > 0) throw ApiResponseUtils.createApiError(`Please provide welcome message : ${missing_field.join(', ')}.`, 400);
}

export default { validateCreateWelcomeMessageRequiredFields, requireWelcomemessageId, validateUpdateWelcomeMessageRequiredFields };
