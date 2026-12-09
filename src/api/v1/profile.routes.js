import { Router } from 'express';

import ApiResponseUtils from '../../shared/utils/api-response.utils.js';

import profileController from '../../modules/profile/controllers/profile.controller.js';

import authMiddleware from '../../shared/middlewares/auth.middleware.js';

//! Router declarations
const router = Router();
const customerRoute = Router();

//! Module health
router.get('/health', (req, res) => {
    ApiResponseUtils.sendResult(res, 200, { status: true, module: 'profiles', message: 'Profiles module is healthy.' }, null);
});

//! Customer
customerRoute.get('/', profileController.getProfiles);
customerRoute.get('/detail', profileController.getProfileDetail);
customerRoute.post('/', profileController.createProfile);
customerRoute.patch('/', profileController.updateProfile);
customerRoute.delete('/', profileController.deleteProfile);
customerRoute.get('/matching', profileController.getMatchingProfiles);
customerRoute.get('/matching/detail', profileController.getMatchingProfileDetail);
customerRoute.post('/matching', profileController.createMatchingProfile);
customerRoute.patch('/matching', profileController.updateMatchingProfile);
customerRoute.delete('/matching', profileController.deleteMatchingProfile);

//! Route mounting
router.use(authMiddleware());
router.use(customerRoute);

export default router;
