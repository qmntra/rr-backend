import ApiResponseUtils from '../../../shared/utils/api-response.utils.js';

import AuthService from '../services/auth.service.js';

const authController = {

    //! Admin
    async createSuperadmin(req, res) {
        try {
            const outcome = await AuthService.createSuperadmin({ payload: req.body });
            return ApiResponseUtils.sendResult(res, 201, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    },

    async oneLogin(req, res) {
        try {
            const outcome = await AuthService.oneLogin({ payload: req.body });
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    },

    //! Customer
    async sendOTPToCustomer(req, res) {
        try {
            const outcome = await AuthService.sendOTPToCustomer({ payload: req.body, geolocation: req.geoContext });
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    },

    async verifyCustomerOtp(req, res) {
        try {
            const outcome = await AuthService.verifyCustomerOtp({ payload: req.body, geolocation: req.geoContext });
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    },

    async sendEmailOTPToCustomer(req, res) {
        try {
            const outcome = await AuthService.sendEmailOTPToCustomer({ payload: req.body, geolocation: req.geoContext });
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    },

    async verifyCustomerEmailOtp(req, res) {
        try {
            const outcome = await AuthService.verifyCustomerEmailOtp({ payload: req.body, geolocation: req.geoContext });
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    },

    async customerLogout(req, res) {},

    //! Consultant
    async consultantLogin(req, res) {
        try {
            const outcome = await AuthService.consultantLogin({ payload: req.body });
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    },

    async consultantLogout(req, res) {},

    //! Admin
    async oneMe(req, res) {
        try {
            const outcome = await AuthService.oneMe({ requestUser: req.user });
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    },

    async changePassword(req, res) {
        try {
            const outcome = await AuthService.changePassword({ requestUser: req.user, payload: req.body });
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    },

    //! Customer
    async getCustomerDetails(req, res) {
        try {
            const outcome = await AuthService.getCustomerDetails({ requestUser: req.user });
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    },

    //! Consultant
    async getConsultantDetails(req, res) {
        try {
            const outcome = await AuthService.getConsultantDetails({ requestUser: req.user });
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    }
};

export default authController;
