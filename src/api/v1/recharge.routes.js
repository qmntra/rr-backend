import { Router } from 'express';

import ApiResponseUtils from '../../shared/utils/api-response.utils.js';

import rechargeController from '../../modules/recharge/controllers/recharge.controller.js';

import authMiddleware from '../../shared/middlewares/auth.middleware.js';
import optionalAuthMiddleware from '../../shared/middlewares/optional-auth.middleware.js';

//! Router declarations
const router = Router();
const publicRoute = Router();
const adminRoute = Router();
const customerRoute = Router();

//! Module health
router.get('/health', (req, res) => {
    ApiResponseUtils.sendResult(res, 200, { status: true, module: 'recharge', message: 'Recharge module is healthy.' }, null);
});

//! Public
publicRoute.get('/plans', optionalAuthMiddleware(), rechargeController.getRechargePlans);
publicRoute.post('/payment/webhook', rechargeController.verifyRechargePaymentViaWebhook);

//! Admin
adminRoute.post('/plans', rechargeController.createRechargePlan);
adminRoute.post('/plans/manage', rechargeController.manageRechargePlans);
adminRoute.patch('/plans', rechargeController.updateRechargePlan);
adminRoute.delete('/plans', rechargeController.deleteRechargePlan);
adminRoute.patch('/plans/status/toggle', rechargeController.toggleRechargePlanStatus);

//! Customer
customerRoute.post('/payment/initiate', rechargeController.initiateRechargePayment);
customerRoute.post('/payment/verify', rechargeController.verifyRechargePayment);
customerRoute.post('/payment/cancel', rechargeController.cancelRechargePayment);
customerRoute.get('/transactions', rechargeController.getRechargeTransactionHistory);

//! Route mounting
router.use(publicRoute);
router.use(authMiddleware());
router.use(adminRoute);
router.use(customerRoute);

export default router;
