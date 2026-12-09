import { Router } from 'express';

import ApiResponseUtils from '../../shared/utils/api-response.utils.js';

import remediesController from '../../modules/remedy/controllers/remedy.controller.js';

import authMiddleware from '../../shared/middlewares/auth.middleware.js';

//! Router declarations
const router = Router();
const publicRoute = Router();
const adminRoute = Router();

//! Module health
router.get('/health', (req, res) => {
    ApiResponseUtils.sendResult(res, 200, { status: true, module: 'remedies', message: 'Remedies module is healthy.' }, null);
});

//! Public
publicRoute.get('/', remediesController.getRemedies);

//! Admin
adminRoute.post('/', remediesController.createRemedies);
adminRoute.patch('/', remediesController.updateRemedies);
adminRoute.delete('/', remediesController.deleteRemedies);
adminRoute.patch('/status', remediesController.changeRemediesStatus);

//! Route mounting
router.use(publicRoute);
router.use(authMiddleware());
router.use(adminRoute);

export default router;
