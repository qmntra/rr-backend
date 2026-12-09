import ApiResponseUtils from '../../../shared/utils/api-response.utils.js';

import AdminService from '../services/admin.service.js';

const adminUserController = {

    //! Admin
    async getAdmin(req, res) {
        try {
            const outcome = await AdminService.getAdmin({ requestUser: req.user, filters: req.query });
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    },

    async createAdmin(req, res) {
        try {
            const outcome = await AdminService.createAdmin({ requestUser: req.user, payload: req.body });
            return ApiResponseUtils.sendResult(res, 201, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error, { duplicate: { statusCode: 400, message: 'Same entry already exist.' } });
        }
    },

    async updateAdmin(req, res) {
        try {
            const outcome = await AdminService.updateAdmin({ requestUser: req.user, filters: req.query, payload: req.body });
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error, { duplicate: { statusCode: 400, message: 'Same entry already exist.' } });
        }
    },

    async deleteAdmin(req, res) {
        try {
            const outcome = await AdminService.deleteAdmin({ filters: req.query });
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    }
};

export default adminUserController;
