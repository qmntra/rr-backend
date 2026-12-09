import ApiResponseUtils from '../../../shared/utils/api-response.utils.js';

import NotificationService from '../services/notification.service.js';

const notificationController = {

    //! Admin
    async notifyUsers(req, res) {
        try {
            const outcome = await NotificationService.notifyUsers({ requestUser: req.user, payload: req.body });
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    }
};

export default notificationController;
