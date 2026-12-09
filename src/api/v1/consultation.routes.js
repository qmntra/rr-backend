import { Router } from 'express';

import ApiResponseUtils from '../../shared/utils/api-response.utils.js';

import MulterService from '../../shared/services/multer.service.js';

import consultationController from '../../modules/consultation/controllers/consultation.controller.js';

import authMiddleware from '../../shared/middlewares/auth.middleware.js';

//! Upload configuration
const consultationFileUpload = MulterService.imageUploader('consultation', { overwrite: false }).fields([{ name: 'image', maxCount: 1 }]);

//! Router declarations
const router = Router();
const publicRoute = Router();
const customerRoute = Router();
const consultantRoute = Router();
const participantRoute = Router();
const adminRoute = Router();

//! Module health
router.get('/health', (req, res) => {
    ApiResponseUtils.sendResult(res, 200, { status: true, module: 'consultation', message: 'Consultation module is healthy.' }, null);
});

//! Public
publicRoute.post('/notification/socket', consultationController.sendSocketNotification);
publicRoute.post('/notification/firebase', consultationController.sendFirebaseNotification);

//! Customer
customerRoute.post('/request/initiate', consultationController.initiateConsultationRequest);
customerRoute.post('/ongoing/check', consultationController.checkOngoingConsultation);
customerRoute.get('/agora/token/generate', consultationController.generateAgoraToken);
customerRoute.get('/customer/history', consultationController.getCustomerConsultationHistory);
customerRoute.get('/customer/history/detail', consultationController.getCustomerConsultationHistoryDetail);
customerRoute.get('/customer/consultants', consultationController.getCustomerConsultants);

//! Consultant
consultantRoute.post('/consultant/request/action', consultationController.acceptRejectConsultationRequest);
consultantRoute.get('/consultant/history', consultationController.getConsultantConsultationHistory);
consultantRoute.get('/consultant/history/detail', consultationController.getConsultantConsultationHistoryDetail);
consultantRoute.get('/consultant/customers', consultationController.getCustomersByConsultant);

//! Customer & Consultant
participantRoute.get('/current-request', consultationController.currentConsultationRequest);
participantRoute.post('/files/store', consultationFileUpload, consultationController.storeConsultationFile);

//! Admin
adminRoute.get('/history', consultationController.getConsultationHistory);

//! Route mounting
router.use(publicRoute);
router.use(authMiddleware());
router.use(customerRoute);
router.use(consultantRoute);
router.use(participantRoute);
router.use(adminRoute);

export default router;
