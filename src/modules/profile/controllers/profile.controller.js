import ApiResponseUtils from '../../../shared/utils/api-response.utils.js';

import ProfileService from '../services/profile.service.js';

const profileController = {

    //! Customer
    async getProfiles(req, res) {
        try {
            const outcome = await ProfileService.getProfiles({ requestUser: req.user });
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    },

    async getProfileDetail(req, res) {
        try {
            const outcome = await ProfileService.getProfileDetail({ filters: req.query });
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    },

    async createProfile(req, res) {
        try {
            const outcome = await ProfileService.createProfile({ requestUser: req.user, payload: req.body });
            return ApiResponseUtils.sendResult(res, 201, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    },

    async updateProfile(req, res) {
        try {
            const outcome = await ProfileService.updateProfile({ filters: req.query, payload: req.body });
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    },

    async deleteProfile(req, res) {
        try {
            const outcome = await ProfileService.deleteProfile({ filters: req.query });
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    },

    async getMatchingProfiles(req, res) {
        try {
            const outcome = await ProfileService.getMatchingProfiles({ requestUser: req.user });
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    },

    async getMatchingProfileDetail(req, res) {
        try {
            const outcome = await ProfileService.getMatchingProfileDetail({ filters: req.query });
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    },

    async createMatchingProfile(req, res) {
        try {
            const outcome = await ProfileService.createMatchingProfile({ requestUser: req.user, payload: req.body });
            return ApiResponseUtils.sendResult(res, 201, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    },

    async updateMatchingProfile(req, res) {
        try {
            const outcome = await ProfileService.updateMatchingProfile({ filters: req.query, payload: req.body });
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    },

    async deleteMatchingProfile(req, res) {
        try {
            const outcome = await ProfileService.deleteMatchingProfile({ filters: req.query });
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    }
};

export default profileController;
