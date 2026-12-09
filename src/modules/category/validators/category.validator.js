import mongoose from 'mongoose';

import ApiResponseUtils from '../../../shared/utils/api-response.utils.js';

function validateCreateUpdateCategoryRequiredFields(missing_field) {
    if (missing_field.length > 0) throw ApiResponseUtils.createApiError(`Please provide : ${missing_field.join(', ')}.`, 400);
}

function requireBaseSlug(baseSlug) {
    if (!baseSlug) throw ApiResponseUtils.createApiError('Title must contain letters or numbers to generate a slug.', 400);
}

function validateCreateUpdateCategoryCategoryId(categoryId) {
    if (!mongoose.Types.ObjectId.isValid(categoryId)) throw ApiResponseUtils.createApiError('Invalid category.', 400);
}

function requireCategoryId(categoryId) {
    if (!categoryId) throw ApiResponseUtils.createApiError('Category is required.', 400);
}

export default { validateCreateUpdateCategoryRequiredFields, requireBaseSlug, validateCreateUpdateCategoryCategoryId, requireCategoryId };
