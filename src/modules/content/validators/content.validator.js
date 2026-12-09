import ApiResponseUtils from '../../../shared/utils/api-response.utils.js';

function validateGetStaticPageUserType(user_type, type) {
    if (!user_type || !type) throw ApiResponseUtils.createApiError('Please provide user_type, and type', 400, {}, null);
}

function validateManageStaticPageDescription(description, user_type, type) {
    if (!description || !user_type || !type) throw ApiResponseUtils.createApiError('Please provide description, user_type, and type.', 400, {}, null);
}

export default { validateGetStaticPageUserType, validateManageStaticPageDescription };
