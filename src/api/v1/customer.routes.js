import { Router } from 'express';

import ApiResponseUtils from '../../shared/utils/api-response.utils.js';

import MulterService from '../../shared/services/multer.service.js';

import customerController from '../../modules/customer/controllers/customer.controller.js';

import authMiddleware from '../../shared/middlewares/auth.middleware.js';

//! Upload configuration
const customerUpload = MulterService.imageUploader('customer').fields([{ name: 'image', maxCount: 1 }]);

//! Router declarations
const router = Router();
const adminRoute = Router();
const customerRoute = Router();

//! Module health
router.get('/health', (req, res) => {
    ApiResponseUtils.sendResult(res, 200, { status: true, module: 'customer', message: 'Customer module is healthy.' }, null);
});

//! Admin
adminRoute.get('/admin/audience', customerController.getAdminAudience);
adminRoute.get('/', customerController.getCustomers);
adminRoute.get('/detail', customerController.getCustomerDetails);
adminRoute.patch('/status/toggle', customerController.toggleCustomerStatus);

//! Customer
customerRoute.get('/profile', customerController.getCustomerProfile);
customerRoute.patch('/profile', customerUpload, customerController.updateCustomerProfile);
customerRoute.patch('/fcm-token', customerController.updateFCMToken);

//! Route mounting
router.use(authMiddleware());
router.use(adminRoute);
router.use(customerRoute);

export default router;
