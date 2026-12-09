import ApiResponseUtils from '../../../shared/utils/api-response.utils.js';

import ContentService from '../services/content.service.js';

const contentController = {

    //! Public
    async getStaticPage(req, res) {
        try {
            const outcome = await ContentService.getStaticPage({ filters: req.query });
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error, { details: { result: {} } });
        }
    },

    //! Admin
    async manageStaticPage(req, res) {
        try {
            const outcome = await ContentService.manageStaticPage({ payload: req.body });
            return ApiResponseUtils.sendResult(res, outcome.created ? 201 : 200, outcome.data, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error, { details: { result: {} } });
        }
    }
};

export default contentController;
