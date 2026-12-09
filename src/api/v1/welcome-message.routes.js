import { Router } from 'express';

import ApiResponseUtils from '../../shared/utils/api-response.utils.js';

import welcomeMessageController from '../../modules/welcome-message/controllers/welcome-message.controller.js';

import authMiddleware from '../../shared/middlewares/auth.middleware.js';

//! Router declarations
const router = Router();
const consultantRoute = Router();

//! Module health
router.get('/health', (req, res) => {
    ApiResponseUtils.sendResult(res, 200, { status: true, module: 'welcome-message', message: 'Welcome-message module is healthy.' }, null);
});

//! Consultant
consultantRoute.get('/', welcomeMessageController.getWelcomeMessages);
consultantRoute.get('/active', welcomeMessageController.getActiveWelcomeMessage);
consultantRoute.post('/', welcomeMessageController.createWelcomeMessage);
consultantRoute.patch('/', welcomeMessageController.updateWelcomeMessage);
consultantRoute.delete('/', welcomeMessageController.deleteWelcomeMessage);
consultantRoute.patch('/select', welcomeMessageController.selectWelcomeMessage);

//! Route mounting
router.use(authMiddleware());
router.use(consultantRoute);

export default router;
