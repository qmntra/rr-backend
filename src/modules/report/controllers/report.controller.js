import ApiResponseUtils from '../../../shared/utils/api-response.utils.js';

import ReportService from '../services/report.service.js';

const reportController = {

    //! Public
    async getReports(req, res) {
        try {
            const outcome = await ReportService.getReports({ filters: req.query, routeBasePath: req.baseUrl, geolocation: req.geoContext, requestUser: req.user });
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    },

    async getReportDetail(req, res) {
        try {
            const outcome = await ReportService.getReportDetail({ filters: req.query });
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    },

    async getReportBySlug(req, res) {
        try {
            const outcome = await ReportService.getReportBySlug({ routeParams: req.params });
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    },

    async verifyReportPaymentViaWebhook(req, res) {
        try {
            const outcome = await ReportService.verifyReportPaymentViaWebhook({ rawPayload: req.rawBody, headers: req.headers, payload: req.body });
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    },

    //! Admin
    async getPurchasedReports(req, res) {
        try {
            const outcome = await ReportService.getPurchasedReports({ filters: req.query });
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    },

    async markPurchaseAsDelivered(req, res) {
        try {
            const outcome = await ReportService.markPurchaseAsDelivered({ filters: req.query });
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    },

    async createReport(req, res) {
        try {
            const outcome = await ReportService.createReport({ payload: req.body, uploadedFiles: req.files });
            return ApiResponseUtils.sendResult(res, 201, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error, { duplicate: { statusCode: 400, message: 'Report with this title already exists in selected category.' } });
        }
    },

    async updateReport(req, res) {
        try {
            const outcome = await ReportService.updateReport({ payload: req.body, uploadedFiles: req.files });
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error, { duplicate: { statusCode: 400, message: 'Report with this title already exists in selected category.' } });
        }
    },

    async deleteReport(req, res) {
        try {
            const outcome = await ReportService.deleteReport({ filters: req.query });
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    },

    async changeReportStatus(req, res) {
        try {
            const outcome = await ReportService.changeReportStatus({ filters: req.query });
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    },

    //! Customer
    async initiateReportPayment(req, res) {
        try {
            const outcome = await ReportService.initiateReportPayment({ requestUser: req.user, payload: req.body });
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error, { statusCode: error.message.includes('Invalid') ? 400 : 500 });
        }
    },

    async verifyReportPayment(req, res) {
        try {
            const outcome = await ReportService.verifyReportPayment({ requestUser: req.user, payload: req.body });
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    },

    async cancelReportPayment(req, res) {
        try {
            const outcome = await ReportService.cancelReportPayment({ requestUser: req.user, payload: req.body });
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    },

    async getLatestReportPurchase(req, res) {
        try {
            const outcome = await ReportService.getLatestReportPurchase({ requestUser: req.user });
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    },

    async getReportPurchaseHistory(req, res) {
        try {
            const outcome = await ReportService.getReportPurchaseHistory({ requestUser: req.user, filters: req.query });
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    }
};

export default reportController;
