import { Router } from 'express';

import ApiResponseUtils from '../../shared/utils/api-response.utils.js';

import skillController from '../../modules/skill/controllers/skill.controller.js';

import authMiddleware from '../../shared/middlewares/auth.middleware.js';

//! Router declarations
const router = Router();
const publicRoute = Router();
const adminRoute = Router();

//! Module health
router.get('/health', (req, res) => {
    ApiResponseUtils.sendResult(res, 200, { status: true, module: 'skills', message: 'Skills module is healthy.' }, null);
});

//! Public
publicRoute.get('/', skillController.getSkills);

//! Admin
adminRoute.post('/', skillController.createSkill);
adminRoute.patch('/', skillController.updateSkill);
adminRoute.delete('/', skillController.deleteSkill);
adminRoute.patch('/status', skillController.changeSkillStatus);

//! Route mounting
router.use(publicRoute);
router.use(authMiddleware());
router.use(adminRoute);

export default router;
