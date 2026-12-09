import ApiResponseUtils from '../../../shared/utils/api-response.utils.js';

function validateCreateAdminRequiredFields(missing_field) {
    if (missing_field.length > 0) throw ApiResponseUtils.createApiError(`Please provide  : ${missing_field.join(', ')}.`, 400);
}

function requireUserId(userId) {
    if (!userId) throw ApiResponseUtils.createApiError('User ID is required', 400);
}

export default { validateCreateAdminRequiredFields, requireUserId };
