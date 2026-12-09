import { Router } from 'express';

import ApiResponseUtils from '../../shared/utils/api-response.utils.js';

import ratingController from '../../modules/rating/controllers/rating.controller.js';

import authMiddleware from '../../shared/middlewares/auth.middleware.js';

//! Router declarations
const router = Router();
const publicRoute = Router();
const adminRoute = Router();
const customerRoute = Router();
const consultantRoute = Router();

//! Module health
router.get('/health', (req, res) => {
    ApiResponseUtils.sendResult(res, 200, { status: true, module: 'ratings', message: 'Ratings module is healthy.' }, null);
});

//! Public
publicRoute.get('/featured', ratingController.getFeaturedRatings);
publicRoute.get('/consultant', ratingController.getConsultantRatings);

//! Admin
adminRoute.get('/', ratingController.getRatings);
adminRoute.post('/', ratingController.createRating);
adminRoute.patch('/', ratingController.updateRating);
adminRoute.delete('/', ratingController.deleteRating);

//! Customer
customerRoute.post('/submit', ratingController.submitCustomerRating);

//! Consultant
consultantRoute.get('/received', ratingController.getReceivedRatings);

//! Route mounting
router.use(publicRoute);
router.use(authMiddleware());
router.use(adminRoute);
router.use(customerRoute);
router.use(consultantRoute);

export default router;
