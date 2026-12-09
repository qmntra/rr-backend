import ApiResponseUtils from '../../../shared/utils/api-response.utils.js';

function requireProfileId(profileId) {
    if (!profileId) throw ApiResponseUtils.createApiError('Profile ID is required', 400);
}

function validateCreateProfileRequiredFields(missing_field) {
    if (missing_field.length > 0) throw ApiResponseUtils.createApiError(`Please provide : ${missing_field.join(', ')}.`, 400);
}

export default { requireProfileId, validateCreateProfileRequiredFields };
