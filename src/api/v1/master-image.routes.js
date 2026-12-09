import { Router } from 'express';

import ApiResponseUtils from '../../shared/utils/api-response.utils.js';

import MulterService from '../../shared/services/multer.service.js';

import masterImageController from '../../modules/master-image/controllers/master-image.controller.js';

import authMiddleware from '../../shared/middlewares/auth.middleware.js';

//! Upload configuration
const masterImageUpload = MulterService.imageUploader('master/images', { allowedTypes: /jpeg|jpg|png|webp|gif/ }).fields([{ name: 'image', maxCount: 20 }]);

//! Router declarations
const router = Router();
const publicRoute = Router();
const adminRoute = Router();

//! Module health
router.get('/health', (req, res) => {
    ApiResponseUtils.sendResult(res, 200, { status: true, module: 'master-images', message: 'Master-images module is healthy.' }, null);
});

//! Public
publicRoute.get('/', masterImageController.getMasterImages);

//! Admin
adminRoute.post('/', masterImageUpload, masterImageController.createMasterImage);
adminRoute.delete('/', masterImageController.deleteMasterImage);

//! Route mounting
router.use(publicRoute);
router.use(authMiddleware());
router.use(adminRoute);

export default router;
