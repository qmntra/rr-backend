import ApiResponseUtils from '../../../shared/utils/api-response.utils.js';

import PredefinedMessageService from '../services/predefined-message.service.js';

const predefinedMessageController = {

    //! Public
    async getConsultantPredefinedMessages(req, res) {
        try {
            const outcome = await PredefinedMessageService.getConsultantPredefinedMessages();
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    },

    async getPredefinedMessages(req, res) {
        try {
            const outcome = await PredefinedMessageService.getPredefinedMessages({ filters: req.query });
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    },

    async getPredefinedMessageDetails(req, res) {
        try {
            const outcome = await PredefinedMessageService.getPredefinedMessageDetails({ filters: req.query });
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    },

    //! Admin
    async createPredefinedMessage(req, res) {
        try {
            const outcome = await PredefinedMessageService.createPredefinedMessage({ payload: req.body });
            return ApiResponseUtils.sendResult(res, 201, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    },

    async updatePredefinedMessage(req, res) {
        try {
            const outcome = await PredefinedMessageService.updatePredefinedMessage({ filters: req.query, payload: req.body });
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    },

    async deletePredefinedMessage(req, res) {
        try {
            const outcome = await PredefinedMessageService.deletePredefinedMessage({ filters: req.query });
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    }
};

export default predefinedMessageController;
