import { Router } from 'express';

import ApiResponseUtils from '../../shared/utils/api-response.utils.js';

import languageController from '../../modules/language/controllers/language.controller.js';

import authMiddleware from '../../shared/middlewares/auth.middleware.js';

//! Router declarations
const router = Router();
const publicRoute = Router();
const adminRoute = Router();

//! Module health
router.get('/health', (req, res) => {
    ApiResponseUtils.sendResult(res, 200, { status: true, module: 'languages', message: 'Languages module is healthy.' }, null);
});

//! Public
publicRoute.get('/', languageController.getLanguages);

//! Admin
adminRoute.post('/', languageController.createLanguage);
adminRoute.patch('/', languageController.updateLanguage);
adminRoute.delete('/', languageController.deleteLanguage);
adminRoute.patch('/status', languageController.changeLanguageStatus);

//! Route mounting
router.use(publicRoute);
router.use(authMiddleware());
router.use(adminRoute);

export default router;
