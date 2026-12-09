import { Router } from 'express';

import ApiResponseUtils from '../../shared/utils/api-response.utils.js';

import contentController from '../../modules/content/controllers/content.controller.js';

import authMiddleware from '../../shared/middlewares/auth.middleware.js';

//! Router declarations
const router = Router();
const publicRoute = Router();
const adminRoute = Router();

//! Module health
router.get('/health', (req, res) => {
    ApiResponseUtils.sendResult(res, 200, { status: true, module: 'content', message: 'Content module is healthy.' }, null);
});

//! Public
publicRoute.get('/static-page', contentController.getStaticPage);

//! Admin
adminRoute.post('/static-page', contentController.manageStaticPage);

//! Route mounting
router.use(publicRoute);
router.use(authMiddleware());
router.use(adminRoute);

export default router;
