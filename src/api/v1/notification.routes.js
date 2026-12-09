import { Router } from 'express';

import ApiResponseUtils from '../../shared/utils/api-response.utils.js';

import notificationController from '../../modules/notification/controllers/notification.controller.js';

import authMiddleware from '../../shared/middlewares/auth.middleware.js';

//! Router declarations
const router = Router();
const adminRoute = Router();

//! Module health
router.get('/health', (req, res) => {
    ApiResponseUtils.sendResult(res, 200, { status: true, module: 'notifications', message: 'Notifications module is healthy.' }, null);
});

//! Admin
adminRoute.post('/users/notify', notificationController.notifyUsers);

//! Route mounting
router.use(authMiddleware());
router.use(adminRoute);

export default router;
