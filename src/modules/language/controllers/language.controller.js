import ApiResponseUtils from '../../../shared/utils/api-response.utils.js';

import LanguageService from '../services/language.service.js';

const languageController = {

    //! Public
    async getLanguages(req, res) {
        try {
            const outcome = await LanguageService.getLanguages({ filters: req.query });
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    },

    //! Admin
    async createLanguage(req, res) {
        try {
            const outcome = await LanguageService.createLanguage({ payload: req.body });
            return ApiResponseUtils.sendResult(res, 201, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    },

    async updateLanguage(req, res) {
        try {
            const outcome = await LanguageService.updateLanguage({ filters: req.query, payload: req.body });
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    },

    async deleteLanguage(req, res) {
        try {
            const outcome = await LanguageService.deleteLanguage({ filters: req.query });
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    },

    async changeLanguageStatus(req, res) {
        try {
            const outcome = await LanguageService.changeLanguageStatus({ filters: req.query });
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    }
};

export default languageController;
