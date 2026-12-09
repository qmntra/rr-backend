import ApiResponseUtils from '../../../shared/utils/api-response.utils.js';

function requireConsultantId(consultantId) {
    if (!consultantId) throw ApiResponseUtils.createApiError('Consultant ID is required', 400);
}

export default { requireConsultantId };
