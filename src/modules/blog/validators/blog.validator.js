import ApiResponseUtils from '../../../shared/utils/api-response.utils.js';

function requireTitle(title) {
    if (!title) throw ApiResponseUtils.createApiError('Title is required.', 400);
}

function requireSlug(slug) {
    if (!slug) throw ApiResponseUtils.createApiError('Slug is required.', 400);
}

function requireBlogId(blogId) {
    if (!blogId) throw ApiResponseUtils.createApiError('Blog ID is required', 400);
}

function validateCreateBlogRequiredFields(missing_field) {
    if (missing_field.length > 0) throw ApiResponseUtils.createApiError(`Please provide : ${missing_field.join(', ')}.`, 400);
}

export default { requireTitle, requireSlug, requireBlogId, validateCreateBlogRequiredFields };
