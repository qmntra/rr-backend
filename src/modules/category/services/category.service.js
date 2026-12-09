import AdminListPaginationUtils from '../../../shared/utils/admin-list-pagination.js';
import ApiResponseUtils from '../../../shared/utils/api-response.utils.js';
import CommonUtils from '../../../shared/utils/common.utils.js';

import { Category } from '../../../shared/models/index.js';

import CategoryValidator from '../validators/category.validator.js';

async function getUniqueCategorySlug(module, baseSlug, excludeCategoryId) {
    const query = { module };
    if (excludeCategoryId) query._id = { $ne: excludeCategoryId };
    let slug = baseSlug;
    let suffix = 2;
    while (await Category.exists({ ...query, slug })) slug = `${baseSlug}-${suffix++}`;
    return slug;
}

const CategoryService = {

    //! Public
    async getCategoryModules() {
        const result = Category.schema.path('module').enumValues;
        return { status: true, message: 'Categories module fetched successfully.', result };
    },

    async getCategoriesForModule({ filters }) {
        const result = await Category.find({ module: filters.module }).sort({ createdAt: -1 });
        return { status: true, message: 'Category fetched successfully.', result };
    },

    //! Admin
    async getCategories({ filters }) {
        const pageData = await AdminListPaginationUtils.paginateAdminQuery(Category.find({ status: true }).sort({ createdAt: -1 }), filters);
        const { result } = pageData;
        return { status: true, message: 'Category fetched successfully.', result, ...(pageData.pagination ? { pagination: pageData.pagination } : {}) };
    },

    async getCategoryDetails({ filters }) {
        const result = await Category.findById(filters.categoryId);
        return { status: true, message: 'Category fetched successfully.', result };
    },

    async createUpdateCategory({ payload }) {
        const { categoryId, module, title, image } = payload;
        const required_field = ['module', 'title'];
        const missing_field = required_field.filter((field) => !payload[field]);
        CategoryValidator.validateCreateUpdateCategoryRequiredFields(missing_field);
        const normalizedTitle = String(title).trim().toLowerCase();
        const baseSlug = CommonUtils.createSlug(normalizedTitle);
        CategoryValidator.requireBaseSlug(baseSlug);

        let existingCategory = null;
        if (categoryId) {
            CategoryValidator.validateCreateUpdateCategoryCategoryId(categoryId);
            existingCategory = await Category.findById(categoryId);
            if (!existingCategory) throw ApiResponseUtils.createApiError('Category not found.', 404);
        } else {
            existingCategory = await Category.findOne({ module, title: normalizedTitle });
        }

        const slug = await getUniqueCategorySlug(module, baseSlug, existingCategory?._id);
        if (existingCategory) {
            existingCategory.module = module;
            existingCategory.title = normalizedTitle;
            existingCategory.slug = slug;
            if (image) existingCategory.image = image;
            const result = await existingCategory.save();
            return { created: false, data: { status: true, message: `${module} category updated successfully`, result } };
        }

        const result = await new Category({ module, title: normalizedTitle, slug, image }).save();
        return { created: true, data: { status: true, message: `${module} category created successfully`, result } };
    },

    async deleteCategory({ filters }) {
        const { categoryId } = filters;
        CategoryValidator.requireCategoryId(categoryId);

        const result = await Category.findByIdAndDelete(categoryId);
        if (!result) throw ApiResponseUtils.createApiError('Category not found.', 404);

        return { status: true, message: `${result.module} category deleted successfully`, result };
    },

    async changeCategoryStatus({ filters }) {
        const { categoryId } = filters;
        CategoryValidator.requireCategoryId(categoryId);

        const existingCategory = await Category.findById(categoryId);
        if (!existingCategory) throw ApiResponseUtils.createApiError('Category not found.', 404);

        existingCategory.status = !existingCategory.status;
        const result = await existingCategory.save();
        return { status: true, message: `${module} category status updated successfully`, result };
    }
};

export default CategoryService;
