import { Router } from 'express';

import ApiResponseUtils from '../../shared/utils/api-response.utils.js';

import systemController from '../../modules/system/controllers/system.controller.js';

import authMiddleware from '../../shared/middlewares/auth.middleware.js';

//! Router declarations
const router = Router();
const adminRoute = Router();

//! Module health
router.get('/health', (req, res) => {
    ApiResponseUtils.sendResult(res, 200, { status: true, module: 'system', message: 'System module is healthy.' }, null);
});

//! Admin
adminRoute.post('/full-reset', systemController.fullSystemReset);

//! Route mounting
router.use(authMiddleware());
router.use(adminRoute);

export default router;
