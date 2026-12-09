import ApiResponseUtils from '../../../shared/utils/api-response.utils.js';

import AnalyticsService from '../services/analytics.service.js';

const analyticsController = {

    //! Admin
    async getAnalyticsDashboard(req, res) {
        try {
            const outcome = await AnalyticsService.getAnalyticsDashboard();
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    },

    async getRecentActivity(req, res) {
        try {
            const outcome = await AnalyticsService.getRecentActivity();
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    },

    async getActivityPerson(req, res) {
        try {
            const outcome = await AnalyticsService.getActivityPerson({ requestUser: req.user, filters: req.query });
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    },

    async getCustomerRecentActivity(req, res) {
        try {
            const outcome = await AnalyticsService.getCustomerRecentActivity({ filters: req.query });
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    },

    async getConsultantRecentActivity(req, res) {
        try {
            const outcome = await AnalyticsService.getConsultantRecentActivity({ filters: req.query });
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    },

    async getRechargeAnalytics(req, res) {
        try {
            const outcome = await AnalyticsService.getRechargeAnalytics({ filters: req.query });
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    },

    async getInstantConsultationAnalytics(req, res) {
        try {
            const outcome = await AnalyticsService.getInstantConsultationAnalytics({ filters: req.query });
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    }
};

export default analyticsController;
