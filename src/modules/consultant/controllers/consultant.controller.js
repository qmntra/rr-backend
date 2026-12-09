import ApiResponseUtils from '../../../shared/utils/api-response.utils.js';

import ConsultantService from '../services/consultant.service.js';

const consultantController = {

    //! Public
    async getConsultantList(req, res) {
        try {
            const outcome = await ConsultantService.getConsultantList({ filters: req.query, requestUser: req.user, geolocation: req.geoContext });
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    },

    async getCelebrityConsultants(req, res) {
        try {
            const outcome = await ConsultantService.getCelebrityConsultants();
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    },

    async getConsultantsByExpertise(req, res) {
        try {
            const outcome = await ConsultantService.getConsultantsByExpertise({ filters: req.query, routeParams: req.params, requestUser: req.user, geolocation: req.geoContext });
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    },

    async getConsultantContacts(req, res) {
        try {
            const outcome = await ConsultantService.getConsultantContacts();
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    },

    async getConsultantProfileBySlug(req, res) {
        try {
            const outcome = await ConsultantService.getConsultantProfileBySlug({ filters: req.query, routeBasePath: req.baseUrl, requestUser: req.user, geolocation: req.geoContext });
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    },

    async createConsultantEnquiry(req, res) {
        try {
            const outcome = await ConsultantService.createConsultantEnquiry({ payload: req.body });
            return ApiResponseUtils.sendResult(res, 201, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    },

    //! Admin
    async searchAdminConsultants(req, res) {
        if (!['Admin', 'Superadmin'].includes(req.user?.role)) return ApiResponseUtils.sendResult(res, 403, { status: false, message: 'Access denied.' }, null);
        try {
            const outcome = await ConsultantService.searchAdminConsultants({ filters: req.query });
            res.set('Cache-Control', 'private, no-store');
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    },

    async getConsultants(req, res) {
        try {
            const outcome = await ConsultantService.getConsultants({ filters: req.query });
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    },

    async getActiveConsultants(req, res) {
        try {
            const outcome = await ConsultantService.getActiveConsultants();
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    },

    async getConsultantDetail(req, res) {
        try {
            const outcome = await ConsultantService.getConsultantDetail({ filters: req.query, requestUser: req.user, geolocation: req.geoContext });
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    },

    async createConsultant(req, res) {
        try {
            const outcome = await ConsultantService.createConsultant({ payload: req.body, uploadedFiles: req.files });
            return ApiResponseUtils.sendResult(res, 201, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    },

    async updateConsultant(req, res) {
        try {
            const outcome = await ConsultantService.updateConsultant({ filters: req.query, uploadedFiles: req.files, payload: req.body });
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    },

    async deleteConsultant(req, res) {
        try {
            const outcome = await ConsultantService.deleteConsultant({ filters: req.query });
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    },

    async toggleConsultantStatus(req, res) {
        try {
            const outcome = await ConsultantService.toggleConsultantStatus({ filters: req.query });
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    },

    async toggleConsultantAvailability(req, res) {
        try {
            const outcome = await ConsultantService.toggleConsultantAvailability({ payload: req.body });
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    },

    async getConsultantEnquiry(req, res) {
        try {
            const outcome = await ConsultantService.getConsultantEnquiry({ filters: req.query });
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    },

    //! Consultant
    async getConsultantOverview(req, res) {
        try {
            const outcome = await ConsultantService.getConsultantOverview({ requestUser: req.user });
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    },

    async getConsultantProfile(req, res) {
        try {
            const outcome = await ConsultantService.getConsultantProfile({ requestUser: req.user });
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    },

    async updateConsultantProfile(req, res) {
        try {
            const outcome = await ConsultantService.updateConsultantProfile({ requestUser: req.user, uploadedFiles: req.files, payload: req.body });
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    },

    async updateFCMToken(req, res) {
        try {
            const outcome = await ConsultantService.updateFCMToken({ requestUser: req.user, payload: req.body });
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    },

    async toggleMyAvailability(req, res) {
        try {
            const outcome = await ConsultantService.toggleMyAvailability({ requestUser: req.user, payload: req.body });
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    },

    async setConsultantAvailabilityOffline(req, res) {
        try {
            const outcome = await ConsultantService.setConsultantAvailabilityOffline({ filters: req.query });
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    }
};

export default consultantController;
