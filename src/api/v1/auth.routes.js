import { Router } from 'express';

import ApiResponseUtils from '../../shared/utils/api-response.utils.js';

import authController from '../../modules/auth/controllers/auth.controller.js';

import authMiddleware from '../../shared/middlewares/auth.middleware.js';

//! Router declarations
const router = Router();
const publicRoute = Router();
const adminRoute = Router();
const customerRoute = Router();
const consultantRoute = Router();

//! Module health
router.get('/health', (req, res) => {
    ApiResponseUtils.sendResult(res, 200, { status: true, module: 'auth', message: 'Auth module is healthy.' }, null);
});

//! Public
publicRoute.post('/super-admin/create', authController.createSuperadmin);
publicRoute.post('/one-login', authController.oneLogin);
publicRoute.post('/send-otp-to-customer', (req, res) => {
    ApiResponseUtils.sendResult(res, 400, { status: false, message: 'Service is temporarily under maintenance. Please try again later.' }, null);
});
publicRoute.post('/send-email-otp-to-customer', (req, res) => {
    ApiResponseUtils.sendResult(res, 400, { status: false, message: 'Service is temporarily under maintenance. Please try again later.' }, null);
});
publicRoute.post('/customer/otp/send', authController.sendOTPToCustomer);
publicRoute.post('/customer/otp/verify', authController.verifyCustomerOtp);
publicRoute.post('/customer/email-otp/send', authController.sendEmailOTPToCustomer);
publicRoute.post('/customer/email-otp/verify', authController.verifyCustomerEmailOtp);
publicRoute.post('/customer/logout', authController.customerLogout);
publicRoute.post('/consultant-login', (req, res) => {
    ApiResponseUtils.sendResult(res, 400, { status: false, message: 'Service is temporarily under maintenance. Please try again later.' }, null);
});
publicRoute.post('/consultant/login', authController.consultantLogin);
publicRoute.post('/consultant/logout', authController.consultantLogout);

//! Admin
adminRoute.get('/one-me', authController.oneMe);
adminRoute.post('/password/change', authController.changePassword);

//! Customer
customerRoute.get('/customer/details', authController.getCustomerDetails);

//! Consultant
consultantRoute.get('/consultant/details', authController.getConsultantDetails);

//! Route mounting
router.use(publicRoute);
router.use(authMiddleware());
router.use(adminRoute);
router.use(customerRoute);
router.use(consultantRoute);

export default router;
