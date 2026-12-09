import ApiResponseUtils from '../../../shared/utils/api-response.utils.js';

import RemedyService from '../services/remedy.service.js';

const remediesController = {

    //! Public
    async getRemedies(req, res) {
        try {
            const outcome = await RemedyService.getRemedies({ filters: req.query });
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    },

    //! Admin
    async createRemedies(req, res) {
        try {
            const outcome = await RemedyService.createRemedies({ payload: req.body });
            return ApiResponseUtils.sendResult(res, 201, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    },

    async updateRemedies(req, res) {
        try {
            const outcome = await RemedyService.updateRemedies({ filters: req.query, payload: req.body });
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    },

    async deleteRemedies(req, res) {
        try {
            const outcome = await RemedyService.deleteRemedies({ filters: req.query });
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    },

    async changeRemediesStatus(req, res) {
        try {
            const outcome = await RemedyService.changeRemediesStatus({ filters: req.query });
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    }
};

export default remediesController;
