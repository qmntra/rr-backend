import { Router } from 'express';

import ApiResponseUtils from '../../shared/utils/api-response.utils.js';

import analyticsController from '../../modules/analytics/controllers/analytics.controller.js';

import authMiddleware from '../../shared/middlewares/auth.middleware.js';

//! Router declarations
const router = Router();
const adminRoute = Router();

//! Module health
router.get('/health', (req, res) => {
    ApiResponseUtils.sendResult(res, 200, { status: true, module: 'analytics', message: 'Analytics module is healthy.' }, null);
});

//! Admin
adminRoute.get('/dashboard', analyticsController.getAnalyticsDashboard);
adminRoute.get('/recent-activity', analyticsController.getRecentActivity);
adminRoute.get('/activity-person', analyticsController.getActivityPerson);
adminRoute.get('/customers/recent-activity', analyticsController.getCustomerRecentActivity);
adminRoute.get('/consultants/recent-activity', analyticsController.getConsultantRecentActivity);
adminRoute.get('/recharge/report', analyticsController.getRechargeAnalytics);
adminRoute.get('/instant-consultation/report', analyticsController.getInstantConsultationAnalytics);

//! Route mounting
router.use(authMiddleware());
router.use(adminRoute);

export default router;
