import ApiResponseUtils from '../../../shared/utils/api-response.utils.js';

import ExpertiseService from '../services/expertise.service.js';

const expertiseController = {

    //! Public
    async getExpertises(req, res) {
        try {
            const outcome = await ExpertiseService.getExpertises({ routeBasePath: req.baseUrl, filters: req.query });
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    },

    async getExpertiseDetails(req, res) {
        try {
            const outcome = await ExpertiseService.getExpertiseDetails({ filters: req.query, payload: req.body, routeParams: req.params });
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    },

    //! Admin
    async createExpertise(req, res) {
        try {
            const outcome = await ExpertiseService.createExpertise({ payload: req.body });
            return ApiResponseUtils.sendResult(res, 201, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    },

    async updateExpertise(req, res) {
        try {
            const outcome = await ExpertiseService.updateExpertise({ payload: req.body, filters: req.query });
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    },

    async deleteExpertise(req, res) {
        try {
            const outcome = await ExpertiseService.deleteExpertise({ filters: req.query });
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    },

    async changeExpertiseStatus(req, res) {
        try {
            const outcome = await ExpertiseService.changeExpertiseStatus({ filters: req.query });
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    }
};

export default expertiseController;
