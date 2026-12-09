import ApiResponseUtils from '../../../shared/utils/api-response.utils.js';

import ConsultationService from '../services/consultation.service.js';

const consultationController = {

    //! Public
    async sendSocketNotification(req, res) {
        try {
            const outcome = await ConsultationService.sendSocketNotification({ payload: req.body });
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    },

    async sendFirebaseNotification(req, res) {
        try {
            const outcome = await ConsultationService.sendFirebaseNotification({ payload: req.body });
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    },

    //! Customer
    async initiateConsultationRequest(req, res) {
        try {
            const outcome = await ConsultationService.initiateConsultationRequest({ payload: req.body, socketServer: req.io });
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    },

    async checkOngoingConsultation(req, res) {
        try {
            const outcome = await ConsultationService.checkOngoingConsultation({ requestUser: req.user, payload: req.body });
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    },

    async generateAgoraToken(req, res) {
        try {
            const outcome = await ConsultationService.generateAgoraToken({ filters: req.query });
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    },

    async getCustomerConsultationHistory(req, res) {
        try {
            const outcome = await ConsultationService.getCustomerConsultationHistory({ requestUser: req.user, filters: req.query });
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    },

    async getCustomerConsultationHistoryDetail(req, res) {
        try {
            const outcome = await ConsultationService.getCustomerConsultationHistoryDetail({ filters: req.query });
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    },

    async getCustomerConsultants(req, res) {
        try {
            const outcome = await ConsultationService.getCustomerConsultants({ requestUser: req.user, filters: req.query });
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    },

    //! Consultant
    async acceptRejectConsultationRequest(req, res) {
        try {
            const outcome = await ConsultationService.acceptRejectConsultationRequest({ socketServer: req.io, payload: req.body });
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    },

    async getConsultantConsultationHistory(req, res) {
        try {
            const outcome = await ConsultationService.getConsultantConsultationHistory({ requestUser: req.user, filters: req.query });
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    },

    async getConsultantConsultationHistoryDetail(req, res) {
        try {
            const outcome = await ConsultationService.getConsultantConsultationHistoryDetail({ filters: req.query });
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    },

    async getCustomersByConsultant(req, res) {
        try {
            const outcome = await ConsultationService.getCustomersByConsultant({ requestUser: req.user, filters: req.query });
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    },

    //! Customer & Consultant
    async currentConsultationRequest(req, res) {
        try {
            const outcome = await ConsultationService.currentConsultationRequest({ requestUser: req.user, filters: req.query });
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    },

    async storeConsultationFile(req, res) {
        try {
            const outcome = await ConsultationService.storeConsultationFile({ uploadedFiles: req.files });
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    },

    //! Admin
    async getConsultationHistory(req, res) {
        try {
            const outcome = await ConsultationService.getConsultationHistory({ filters: req.query });
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    }
};

export default consultationController;
