import ApiResponseUtils from '../../../shared/utils/api-response.utils.js';

function validateCreateGiftRequiredFields(missing_field) {
    if (missing_field.length > 0) throw ApiResponseUtils.createApiError(`Please provide : ${missing_field.join(', ')}.`, 400);
}

function requireGiftId(giftId) {
    if (!giftId) throw ApiResponseUtils.createApiError('Gift ID is required', 400);
}

export default { validateCreateGiftRequiredFields, requireGiftId };
