import { Router } from 'express';

import ApiResponseUtils from '../../shared/utils/api-response.utils.js';

import followerController from '../../modules/follower/controllers/follower.controller.js';

import authMiddleware from '../../shared/middlewares/auth.middleware.js';

//! Router declarations
const router = Router();
const customerRoute = Router();
const consultantRoute = Router();

//! Module health
router.get('/health', (req, res) => {
    ApiResponseUtils.sendResult(res, 200, { status: true, module: 'followers', message: 'Followers module is healthy.' }, null);
});

//! Customer
customerRoute.post('/toggle', followerController.toggleFollow);
customerRoute.get('/my-following', followerController.getMyFollowing);
customerRoute.get('/check-status', followerController.checkFollowStatus);

//! Consultant
consultantRoute.get('/my-followers', followerController.getMyFollowers);

//! Route mounting
router.use(authMiddleware());
router.use(customerRoute);
router.use(consultantRoute);

export default router;
