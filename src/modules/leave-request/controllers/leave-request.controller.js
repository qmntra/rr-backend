import ApiResponseUtils from '../../../shared/utils/api-response.utils.js';

import LeaveRequestService from '../services/leave-request.service.js';

const leaveRequestController = {

    //! Consultant
    async getLeaveRequest(req, res) {
        try {
            const outcome = await LeaveRequestService.getLeaveRequest({ requestUser: req.user, filters: req.query });
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    },

    async getPastLeaveRequest(req, res) {
        try {
            const outcome = await LeaveRequestService.getPastLeaveRequest({ requestUser: req.user, filters: req.query });
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error, { details: { error: 'Error' } });
        }
    },

    async getAppliedLeaveRequest(req, res) {
        try {
            const outcome = await LeaveRequestService.getAppliedLeaveRequest({ requestUser: req.user, filters: req.query });
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error, { details: { error: 'Error' } });
        }
    },

    async createLeaveRequest(req, res) {
        try {
            const outcome = await LeaveRequestService.createLeaveRequest({ requestUser: req.user, payload: req.body });
            return ApiResponseUtils.sendResult(res, 201, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error, { details: { error: 'Error' } });
        }
    },

    async deleteLeaveRequest(req, res) {
        try {
            const outcome = await LeaveRequestService.deleteLeaveRequest({ filters: req.query });
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    }
};

export default leaveRequestController;
