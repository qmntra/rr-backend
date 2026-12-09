import ApiResponseUtils from '../../../shared/utils/api-response.utils.js';

import CustomerService from '../services/customer.service.js';

const customerController = {
    async getAdminAudience(req, res) {
        if (!['Superadmin', 'Admin'].includes(req.user?.role)) return ApiResponseUtils.sendResult(res, 403, { status: false, message: 'Access denied.' }, null);
        try {
            const outcome = await CustomerService.getAdminAudience({ filters: req.query });
            res.set('Cache-Control', 'private, no-store');
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    },

    //! Admin
    async getCustomers(req, res) {
        try {
            const outcome = await CustomerService.getCustomers({ requestUser: req.user });
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    },

    async getCustomerDetails(req, res) {
        try {
            const outcome = await CustomerService.getCustomerDetails({ filters: req.query });
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    },

    async toggleCustomerStatus(req, res) {
        try {
            const outcome = await CustomerService.toggleCustomerStatus({ filters: req.query });
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    },

    //! Customer
    async getCustomerProfile(req, res) {
        try {
            const outcome = await CustomerService.getCustomerProfile({ requestUser: req.user });
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    },

    async updateCustomerProfile(req, res) {
        try {
            const outcome = await CustomerService.updateCustomerProfile({ requestUser: req.user, uploadedFiles: req.files, payload: req.body });
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    },

    async updateFCMToken(req, res) {
        try {
            const outcome = await CustomerService.updateFCMToken({ requestUser: req.user, payload: req.body });
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    }
};

export default customerController;
