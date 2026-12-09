import ApiResponseUtils from '../../../shared/utils/api-response.utils.js';

import MasterImageService from '../services/master-image.service.js';

const masterImageController = {

    //! Public
    async getMasterImages(req, res) {
        try {
            const outcome = await MasterImageService.getMasterImages({ filters: req.query });
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    },

    //! Admin
    async createMasterImage(req, res) {
        try {
            const outcome = await MasterImageService.createMasterImage({ uploadedFiles: req.files });
            return ApiResponseUtils.sendResult(res, 201, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    },

    async deleteMasterImage(req, res) {
        try {
            const outcome = await MasterImageService.deleteMasterImage({ filters: req.query });
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    }
};

export default masterImageController;
