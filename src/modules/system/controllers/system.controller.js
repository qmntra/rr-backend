import ApiResponseUtils from '../../../shared/utils/api-response.utils.js';

import SystemService from '../services/system.service.js';

const systemController = {

    //! Admin
    async fullSystemReset(req, res) {
        try {
            const outcome = await SystemService.fullSystemReset();
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    }
};

export default systemController;
