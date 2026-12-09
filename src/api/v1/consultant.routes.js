import { Router } from 'express';

import ApiResponseUtils from '../../shared/utils/api-response.utils.js';

import MulterService from '../../shared/services/multer.service.js';

import consultantController from '../../modules/consultant/controllers/consultant.controller.js';

import authMiddleware from '../../shared/middlewares/auth.middleware.js';
import optionalAuthMiddleware from '../../shared/middlewares/optional-auth.middleware.js';

//! Upload configuration
const consultantUpload = MulterService.imageUploader('consultant').fields([
    { name: 'image', maxCount: 1 },
    { name: 'id_proof', maxCount: 1 },
    { name: 'achievement_doc_one', maxCount: 1 },
    { name: 'achievement_doc_two', maxCount: 1 }
]);

//! Router declarations
const router = Router();
const publicRoute = Router();
const adminRoute = Router();
const consultantRoute = Router();

//! Module health
router.get('/health', (req, res) => {
    ApiResponseUtils.sendResult(res, 200, { status: true, module: 'consultant', message: 'Consultant module is healthy.' }, null);
});

//! Public
publicRoute.get('/list', optionalAuthMiddleware(), consultantController.getConsultantList);
publicRoute.get('/celebrity', consultantController.getCelebrityConsultants);
publicRoute.get('/expertise', optionalAuthMiddleware(), consultantController.getConsultantsByExpertise);
publicRoute.get('/contacts', consultantController.getConsultantContacts);
publicRoute.get('/profile/slug', optionalAuthMiddleware(), consultantController.getConsultantProfileBySlug);
publicRoute.post('/enquiry', consultantController.createConsultantEnquiry);

//! Admin
adminRoute.get('/admin/search', consultantController.searchAdminConsultants);
adminRoute.get('/', consultantController.getConsultants);
adminRoute.get('/active', consultantController.getActiveConsultants);
adminRoute.get('/detail', consultantController.getConsultantDetail);
adminRoute.post('/', consultantUpload, consultantController.createConsultant);
adminRoute.patch('/', consultantUpload, consultantController.updateConsultant);
adminRoute.delete('/', consultantController.deleteConsultant);
adminRoute.patch('/status/toggle', consultantController.toggleConsultantStatus);
adminRoute.patch('/availability/toggle/admin', consultantController.toggleConsultantAvailability);
adminRoute.get('/enquiry', consultantController.getConsultantEnquiry);

//! Consultant
consultantRoute.get('/overview', consultantController.getConsultantOverview);
consultantRoute.get('/profile', consultantController.getConsultantProfile);
consultantRoute.patch('/profile', consultantUpload, consultantController.updateConsultantProfile);
consultantRoute.patch('/fcm-token', consultantController.updateFCMToken);
consultantRoute.patch('/availability/toggle', consultantController.toggleMyAvailability);
consultantRoute.patch('/availability/offline', consultantController.setConsultantAvailabilityOffline);

//! Route mounting
router.use(publicRoute);
router.use(authMiddleware());
router.use(adminRoute);
router.use(consultantRoute);

export default router;
