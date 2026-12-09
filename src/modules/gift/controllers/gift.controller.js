import ApiResponseUtils from '../../../shared/utils/api-response.utils.js';

import GiftService from '../services/gift.service.js';

const giftController = {

    //! Public
    async getGifts(req, res) {
        try {
            const outcome = await GiftService.getGifts({ filters: req.query });
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    },

    //! Admin
    async createGift(req, res) {
        try {
            const outcome = await GiftService.createGift({ payload: req.body, uploadedFiles: req.files });
            return ApiResponseUtils.sendResult(res, 201, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    },

    async updateGift(req, res) {
        try {
            const outcome = await GiftService.updateGift({ filters: req.query, payload: req.body, uploadedFiles: req.files });
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    },

    async deleteGift(req, res) {
        try {
            const outcome = await GiftService.deleteGift({ filters: req.query });
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    },

    async changeGiftStatus(req, res) {
        try {
            const outcome = await GiftService.changeGiftStatus({ filters: req.query });
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    }
};

export default giftController;
