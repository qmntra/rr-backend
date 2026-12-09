import ApiResponseUtils from '../../../shared/utils/api-response.utils.js';

import NewsletterService from '../services/newsletter.service.js';

const newsletterController = {

    //! Public
    async subscribeNewsletter(req, res) {
        try {
            const outcome = await NewsletterService.subscribeNewsletter({ payload: req.body });
            return ApiResponseUtils.sendResult(res, outcome.created ? 201 : 200, outcome.data, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    },

    //! Admin
    async getNewsletterSubscriptions(req, res) {
        try {
            const outcome = await NewsletterService.getNewsletterSubscriptions({ filters: req.query });
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    }
};

export default newsletterController;
