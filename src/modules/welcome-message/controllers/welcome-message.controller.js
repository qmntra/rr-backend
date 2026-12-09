import ApiResponseUtils from '../../../shared/utils/api-response.utils.js';

import WelcomeMessageService from '../services/welcome-message.service.js';

const welcomeMessageController = {

    //! Consultant
    async getWelcomeMessages(req, res) {
        try {
            const outcome = await WelcomeMessageService.getWelcomeMessages({ requestUser: req.user, filters: req.query });
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    },

    async getActiveWelcomeMessage(req, res) {
        try {
            const outcome = await WelcomeMessageService.getActiveWelcomeMessage({ requestUser: req.user });
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    },

    async createWelcomeMessage(req, res) {
        try {
            const outcome = await WelcomeMessageService.createWelcomeMessage({ requestUser: req.user, payload: req.body });
            return ApiResponseUtils.sendResult(res, 201, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error, { details: { error: 'Error' } });
        }
    },

    async updateWelcomeMessage(req, res) {
        try {
            const outcome = await WelcomeMessageService.updateWelcomeMessage({ filters: req.query, payload: req.body });
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    },

    async deleteWelcomeMessage(req, res) {
        try {
            const outcome = await WelcomeMessageService.deleteWelcomeMessage({ filters: req.query });
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    },

    async selectWelcomeMessage(req, res) {
        try {
            const outcome = await WelcomeMessageService.selectWelcomeMessage({ requestUser: req.user, filters: req.query });
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    }
};

export default welcomeMessageController;
