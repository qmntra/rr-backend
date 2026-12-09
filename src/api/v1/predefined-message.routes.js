import { Router } from 'express';

import ApiResponseUtils from '../../shared/utils/api-response.utils.js';

import predefinedMessageController from '../../modules/predefined-message/controllers/predefined-message.controller.js';

import authMiddleware from '../../shared/middlewares/auth.middleware.js';

//! Router declarations
const router = Router();
const publicRoute = Router();
const adminRoute = Router();

//! Module health
router.get('/health', (req, res) =>
    ApiResponseUtils.sendResult(res, 200, { status: true, module: 'predefined-message', message: 'Predefined-message module is healthy.' }, null)
);

//! Public
publicRoute.get('/consultant/messages', predefinedMessageController.getConsultantPredefinedMessages);
publicRoute.get('/', predefinedMessageController.getPredefinedMessages);
publicRoute.get('/details', predefinedMessageController.getPredefinedMessageDetails);

//! Admin
adminRoute.post('/', predefinedMessageController.createPredefinedMessage);
adminRoute.patch('/', predefinedMessageController.updatePredefinedMessage);
adminRoute.delete('/', predefinedMessageController.deletePredefinedMessage);

//! Route mounting
router.use(publicRoute);
router.use(authMiddleware());
router.use(adminRoute);

export default router;
