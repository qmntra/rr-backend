import { Router } from 'express';

import ApiResponseUtils from '../../shared/utils/api-response.utils.js';

import newsletterController from '../../modules/newsletter/controllers/newsletter.controller.js';

import authMiddleware from '../../shared/middlewares/auth.middleware.js';

//! Router declarations
const router = Router();
const publicRoute = Router();
const adminRoute = Router();

//! Module health
router.get('/health', (req, res) => {
    ApiResponseUtils.sendResult(res, 200, { status: true, module: 'newsletter', message: 'Newsletter module is healthy.' }, null);
});

//! Public
publicRoute.post('/subscribe', newsletterController.subscribeNewsletter);

//! Admin
adminRoute.get('/subscriptions', newsletterController.getNewsletterSubscriptions);

//! Route mounting
router.use(publicRoute);
router.use(authMiddleware());
router.use(adminRoute);

export default router;
