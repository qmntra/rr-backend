import ApiResponseUtils from '../../../shared/utils/api-response.utils.js';

function requireLanguageId(languageId) {
    if (!languageId) throw ApiResponseUtils.createApiError('Language ID is required', 400);
}

export default { requireLanguageId };
