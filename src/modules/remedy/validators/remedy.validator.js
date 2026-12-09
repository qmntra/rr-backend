import ApiResponseUtils from '../../../shared/utils/api-response.utils.js';

function requireRemediesId(remediesId) {
    if (!remediesId) throw ApiResponseUtils.createApiError('Remedies ID is required', 400);
}

export default { requireRemediesId };
