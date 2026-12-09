import { Router } from 'express';

import ApiResponseUtils from '../../shared/utils/api-response.utils.js';

import platformSettingsController from '../../modules/platform-settings/controllers/platform-settings.controller.js';

import optionalAuthMiddleware from '../../shared/middlewares/optional-auth.middleware.js';
import authMiddleware from '../../shared/middlewares/auth.middleware.js';

//! Router declarations
const router = Router();
const publicRoute = Router();
const adminRoute = Router();

//! Module health
router.get('/health', (req, res) => {
    ApiResponseUtils.sendResult(res, 200, { status: true, module: 'platform-settings', message: 'Platform-settings module is healthy.' }, null);
});

//! Public
publicRoute.get('/details', optionalAuthMiddleware(), platformSettingsController.getPlatformSettingsDetails);

//! Admin
adminRoute.get('/', platformSettingsController.getPlatformSettings);
adminRoute.post('/', platformSettingsController.managePlatformSettings);
adminRoute.get('/exchange-rates', platformSettingsController.getExchangeRates);
adminRoute.post('/exchange-rates/refresh', platformSettingsController.refreshExchangeRates);

//! Route mounting
router.use(publicRoute);
router.use(authMiddleware());
router.use(adminRoute);

export default router;
