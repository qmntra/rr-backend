import ApiResponseUtils from '../../../shared/utils/api-response.utils.js';

import RatingService from '../services/rating.service.js';

const ratingController = {

    //! Public
    async getFeaturedRatings(req, res) {
        try {
            const outcome = await RatingService.getFeaturedRatings({ filters: req.query });
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    },

    async getConsultantRatings(req, res) {
        try {
            const outcome = await RatingService.getConsultantRatings({ filters: req.query });
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    },

    //! Admin
    async getRatings(req, res) {
        try {
            const outcome = await RatingService.getRatings({ requestUser: req.user, filters: req.query });
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    },

    async createRating(req, res) {
        try {
            const outcome = await RatingService.createRating({ payload: req.body });
            return ApiResponseUtils.sendResult(res, 201, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    },

    async updateRating(req, res) {
        try {
            const outcome = await RatingService.updateRating({ payload: req.body });
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    },

    async deleteRating(req, res) {
        try {
            const outcome = await RatingService.deleteRating({ filters: req.query });
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    },

    //! Customer
    async submitCustomerRating(req, res) {
        try {
            const outcome = await RatingService.submitCustomerRating({ requestUser: req.user, payload: req.body });
            return ApiResponseUtils.sendResult(res, 201, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    },

    //! Consultant
    async getReceivedRatings(req, res) {
        try {
            const outcome = await RatingService.getReceivedRatings({ requestUser: req.user, filters: req.query });
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    }
};

export default ratingController;
