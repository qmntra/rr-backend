import AdminListPaginationUtils from '../../../shared/utils/admin-list-pagination.js';
import ApiResponseUtils from '../../../shared/utils/api-response.utils.js';

import { Language } from '../../../shared/models/index.js';

import LanguageValidator from '../validators/language.validator.js';

const LanguageService = {

    //! Public
    async getLanguages({ filters }) {
        const pageData = await AdminListPaginationUtils.paginateAdminQuery(Language.find(), filters);
        const { result } = pageData;
        return { status: true, message: 'Languages fetched successfully', result, ...(pageData.pagination ? { pagination: pageData.pagination } : {}) };
    },

    //! Admin
    async createLanguage({ payload }) {
        const { title } = payload;
        const newLanguage = new Language({ title });
        const result = await newLanguage.save();
        return { status: true, message: 'Language created successfully', result };
    },

    async updateLanguage({ filters, payload }) {
        const { languageId } = filters;
        const { title } = payload;
        LanguageValidator.requireLanguageId(languageId);
        const existingLanguage = await Language.findById(languageId);
        if (!existingLanguage) throw ApiResponseUtils.createApiError('Language not found', 404);
        existingLanguage.title = title || existingLanguage.title;
        const result = await existingLanguage.save();
        return { status: true, message: 'Language updated successfully', result };
    },

    async deleteLanguage({ filters }) {
        const { languageId } = filters;
        LanguageValidator.requireLanguageId(languageId);
        const result = await Language.findByIdAndDelete(languageId);
        if (!result) throw ApiResponseUtils.createApiError('Language not found', 404);
        return { status: true, message: 'Language deleted successfully', result };
    },

    async changeLanguageStatus({ filters }) {
        const { languageId } = filters;
        LanguageValidator.requireLanguageId(languageId);
        const existingLanguage = await Language.findById(languageId);
        if (!existingLanguage) throw ApiResponseUtils.createApiError('Language not found', 404);
        existingLanguage.status = !existingLanguage.status;
        const result = await existingLanguage.save();
        return { status: true, message: 'Language status updated successfully', result };
    }
};

export default LanguageService;
