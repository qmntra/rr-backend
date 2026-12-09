import { Router } from 'express';

import ApiResponseUtils from '../../shared/utils/api-response.utils.js';

import expertiseController from '../../modules/expertise/controllers/expertise.controller.js';

import authMiddleware from '../../shared/middlewares/auth.middleware.js';

//! Router declarations
const router = Router();
const publicRoute = Router();
const adminRoute = Router();

//! Module health
router.get('/health', (req, res) => {
    ApiResponseUtils.sendResult(res, 200, { status: true, module: 'expertise', message: 'Expertise module is healthy.' }, null);
});

//! Public
publicRoute.get('/', expertiseController.getExpertises);
publicRoute.get('/details', expertiseController.getExpertiseDetails);

//! Admin
adminRoute.post('/', expertiseController.createExpertise);
adminRoute.patch('/', expertiseController.updateExpertise);
adminRoute.delete('/', expertiseController.deleteExpertise);
adminRoute.patch('/status', expertiseController.changeExpertiseStatus);

//! Route mounting
router.use(publicRoute);
router.use(authMiddleware());
router.use(adminRoute);

export default router;
