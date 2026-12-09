import ApiResponseUtils from '../../../shared/utils/api-response.utils.js';

function validateCreateRatingRequiredFields(missing_field) {
    if (missing_field.length > 0) throw ApiResponseUtils.createApiError(`Please provide : ${missing_field.join(', ')}.`, 400);
}

function requireRatingId(ratingId) {
    if (!ratingId) throw ApiResponseUtils.createApiError('Rating ID is required.', 400);
}

function validateSubmitCustomerRatingMissingFields(missing_fields) {
    if (missing_fields.length > 0) throw ApiResponseUtils.createApiError(`Please provide: ${missing_fields.join(', ')}.`, 400);
}

export default { validateCreateRatingRequiredFields, requireRatingId, validateSubmitCustomerRatingMissingFields };
