import { Router } from 'express';

import ApiResponseUtils from '../../shared/utils/api-response.utils.js';

import MulterService from '../../shared/services/multer.service.js';

import giftController from '../../modules/gift/controllers/gift.controller.js';

import authMiddleware from '../../shared/middlewares/auth.middleware.js';

//! Upload configuration
const giftUpload = MulterService.imageUploader('master/gifts').fields([{ name: 'image', maxCount: 1 }]);

//! Router declarations
const router = Router();
const publicRoute = Router();
const adminRoute = Router();

//! Module health
router.get('/health', (req, res) => {
    ApiResponseUtils.sendResult(res, 200, { status: true, module: 'gifts', message: 'Gifts module is healthy.' }, null);
});

//! Public
publicRoute.get('/', giftController.getGifts);

//! Admin
adminRoute.post('/', giftUpload, giftController.createGift);
adminRoute.patch('/', giftUpload, giftController.updateGift);
adminRoute.delete('/', giftController.deleteGift);
adminRoute.patch('/status', giftController.changeGiftStatus);

//! Route mounting
router.use(publicRoute);
router.use(authMiddleware());
router.use(adminRoute);

export default router;
