import ApiResponseUtils from '../../../shared/utils/api-response.utils.js';

import CategoryService from '../services/category.service.js';

const categoryController = {

    //! Public
    async getCategoryModules(req, res) {
        try {
            const outcome = await CategoryService.getCategoryModules();
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    },

    async getCategoriesForModule(req, res) {
        try {
            const outcome = await CategoryService.getCategoriesForModule({ filters: req.query });
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    },

    //! Admin
    async getCategories(req, res) {
        try {
            const outcome = await CategoryService.getCategories({ filters: req.query });
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    },

    async getCategoryDetails(req, res) {
        try {
            const outcome = await CategoryService.getCategoryDetails({ filters: req.query });
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    },

    async createUpdateCategory(req, res) {
        try {
            const outcome = await CategoryService.createUpdateCategory({ payload: req.body });
            return ApiResponseUtils.sendResult(res, outcome.created ? 201 : 200, outcome.data, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error, { duplicate: { statusCode: 409, message: 'A category with this module, title, or slug already exists.' } });
        }
    },

    async deleteCategory(req, res) {
        try {
            const outcome = await CategoryService.deleteCategory({ filters: req.query });
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    },

    async changeCategoryStatus(req, res) {
        try {
            const outcome = await CategoryService.changeCategoryStatus({ filters: req.query });
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    }
};

export default categoryController;
