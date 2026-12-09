import ApiResponseUtils from '../../../shared/utils/api-response.utils.js';

import AnnouncementService from '../services/announcement.service.js';

const announcementController = {

    //! Public
    async getAnnouncements(req, res) {
        try {
            const outcome = await AnnouncementService.getAnnouncements({ filters: req.query });
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    },

    //! Admin
    async createAnnouncement(req, res) {
        try {
            const outcome = await AnnouncementService.createAnnouncement({ payload: req.body, uploadedFiles: req.files });
            return ApiResponseUtils.sendResult(res, 201, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    },

    async deleteAnnouncement(req, res) {
        try {
            const outcome = await AnnouncementService.deleteAnnouncement({ filters: req.query });
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    }
};

export default announcementController;
