import ApiResponseUtils from '../../../shared/utils/api-response.utils.js';

import FollowerService from '../services/follower.service.js';

const followerController = {

    //! Customer
    async toggleFollow(req, res) {
        try {
            const outcome = await FollowerService.toggleFollow({ requestUser: req.user, filters: req.query });
            return ApiResponseUtils.sendResult(res, outcome.created ? 201 : 200, outcome.data, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    },

    async getMyFollowing(req, res) {
        try {
            const outcome = await FollowerService.getMyFollowing({ requestUser: req.user, filters: req.query });
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    },

    async checkFollowStatus(req, res) {
        try {
            const outcome = await FollowerService.checkFollowStatus({ requestUser: req.user, filters: req.query });
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    },

    //! Consultant
    async getMyFollowers(req, res) {
        try {
            const outcome = await FollowerService.getMyFollowers({ requestUser: req.user, filters: req.query });
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    }
};

export default followerController;
