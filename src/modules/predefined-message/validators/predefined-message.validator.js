import ApiResponseUtils from '../../../shared/utils/api-response.utils.js';

function validateCreatePredefinedMessageRequiredFields(missing_field) {
    if (missing_field.length > 0) throw ApiResponseUtils.createApiError(`Please provide : ${missing_field.join(', ')}.`, 400);
}

function requireMessageId(messageId) {
    if (!messageId) throw ApiResponseUtils.createApiError('Predefined message is required.', 400);
}

export default { validateCreatePredefinedMessageRequiredFields, requireMessageId };
