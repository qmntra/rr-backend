import { Router } from 'express';

import ApiResponseUtils from '../../shared/utils/api-response.utils.js';

import MulterService from '../../shared/services/multer.service.js';

import announcementController from '../../modules/announcement/controllers/announcement.controller.js';

import authMiddleware from '../../shared/middlewares/auth.middleware.js';

//! Upload configuration
const announcementUpload = MulterService.imageUploader('announcement').fields([{ name: 'image', maxCount: 1 }]);

//! Router declarations
const router = Router();
const publicRoute = Router();
const adminRoute = Router();

//! Module health
router.get('/health', (req, res) =>
    ApiResponseUtils.sendResult(res, 200, { status: true, module: 'announcement', message: 'Announcement module is healthy.' }, null)
);

//! Public
publicRoute.get('/', announcementController.getAnnouncements);

//! Admin
adminRoute.post('/', announcementUpload, announcementController.createAnnouncement);
adminRoute.delete('/', announcementController.deleteAnnouncement);

//! Route mounting
router.use(publicRoute);
router.use(authMiddleware());
router.use(adminRoute);

export default router;
