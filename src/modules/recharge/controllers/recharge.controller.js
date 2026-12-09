import ApiResponseUtils from '../../../shared/utils/api-response.utils.js';

import RechargeService from '../services/recharge.service.js';

const rechargeController = {

    //! Public
    async getRechargePlans(req, res) {
        try {
            const outcome = await RechargeService.getRechargePlans({ requestUser: req.user, filters: req.query, geolocation: req.geoContext });
            res.set('Cache-Control', 'private, no-store');
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    },

    //! Payment Webhook
    async verifyRechargePaymentViaWebhook(req, res) {
        try {
            const outcome = await RechargeService.verifyRechargePaymentViaWebhook({ rawPayload: req.rawBody, headers: req.headers, payload: req.body });
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    },

    //! Admin
    async createRechargePlan(req, res) {
        try {
            const outcome = await RechargeService.createRechargePlan({ payload: req.body });
            return ApiResponseUtils.sendResult(res, 201, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    },

    async manageRechargePlans(req, res) {
        try {
            const outcome = await RechargeService.manageRechargePlans({ payload: req.body });
            return ApiResponseUtils.sendResult(res, outcome.created ? 201 : 200, outcome.data, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    },

    async updateRechargePlan(req, res) {
        try {
            const outcome = await RechargeService.updateRechargePlan({ filters: req.query, payload: req.body });
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    },

    async deleteRechargePlan(req, res) {
        try {
            const outcome = await RechargeService.deleteRechargePlan({ filters: req.query });
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    },

    async toggleRechargePlanStatus(req, res) {
        try {
            const outcome = await RechargeService.toggleRechargePlanStatus({ filters: req.query });
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    },

    //! Customer
    async initiateRechargePayment(req, res) {
        try {
            const outcome = await RechargeService.initiateRechargePayment({ requestUser: req.user, payload: req.body });
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    },

    async verifyRechargePayment(req, res) {
        try {
            const outcome = await RechargeService.verifyRechargePayment({ requestUser: req.user, payload: req.body });
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    },

    async cancelRechargePayment(req, res) {
        try {
            const outcome = await RechargeService.cancelRechargePayment({ requestUser: req.user, payload: req.body });
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    },

    async getRechargeTransactionHistory(req, res) {
        try {
            const outcome = await RechargeService.getRechargeTransactionHistory({ requestUser: req.user });
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    }
};

export default rechargeController;
