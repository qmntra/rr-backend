import { Router } from 'express';

import ApiResponseUtils from '../../shared/utils/api-response.utils.js';

import MulterService from '../../shared/services/multer.service.js';

import reportController from '../../modules/report/controllers/report.controller.js';

import authMiddleware from '../../shared/middlewares/auth.middleware.js';

//! Upload configuration
const reportUpload = MulterService.imageUploader('master/report').fields([
    { name: 'image', maxCount: 1 },
    { name: 'pdf', maxCount: 1 }
]);

//! Router declarations
const router = Router();
const publicRoute = Router();
const adminRoute = Router();
const customerRoute = Router();

//! Module health
router.get('/health', (req, res) => {
    ApiResponseUtils.sendResult(res, 200, { status: true, module: 'reports', message: 'Reports module is healthy.' }, null);
});

//! Public
publicRoute.get('/catalog', reportController.getReports);
publicRoute.get('/catalog/detail', reportController.getReportDetail);
publicRoute.get('/catalog/:slug', reportController.getReportBySlug);
publicRoute.post('/payment/webhook', reportController.verifyReportPaymentViaWebhook);

//! Admin
adminRoute.get('/purchases', reportController.getPurchasedReports);
adminRoute.patch('/purchases/mark-delivered', reportController.markPurchaseAsDelivered);
adminRoute.get('/', reportController.getReports);
adminRoute.post('/', reportUpload, reportController.createReport);
adminRoute.patch('/', reportUpload, reportController.updateReport);
adminRoute.delete('/', reportController.deleteReport);
adminRoute.patch('/status', reportController.changeReportStatus);

//! Customer
customerRoute.post('/payment/initiate', reportController.initiateReportPayment);
customerRoute.post('/payment/verify', reportController.verifyReportPayment);
customerRoute.post('/payment/cancel', reportController.cancelReportPayment);
customerRoute.get('/purchase/latest-successful', reportController.getLatestReportPurchase);
customerRoute.get('/purchases/history', reportController.getReportPurchaseHistory);

//! Route mounting
router.use(publicRoute);
router.use(authMiddleware());
router.use(adminRoute);
router.use(customerRoute);

export default router;
