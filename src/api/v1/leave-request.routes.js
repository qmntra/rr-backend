import { Router } from 'express';

import ApiResponseUtils from '../../shared/utils/api-response.utils.js';

import leaveRequestController from '../../modules/leave-request/controllers/leave-request.controller.js';

import authMiddleware from '../../shared/middlewares/auth.middleware.js';

//! Router declarations
const router = Router();
const consultantRoute = Router();

//! Module health
router.get('/health', (req, res) => {
    ApiResponseUtils.sendResult(res, 200, { status: true, module: 'leave-request', message: 'Leave-request module is healthy.' }, null);
});

//! Consultant
consultantRoute.get('/current', leaveRequestController.getLeaveRequest);
consultantRoute.get('/past', leaveRequestController.getPastLeaveRequest);
consultantRoute.get('/applied', leaveRequestController.getAppliedLeaveRequest);
consultantRoute.post('/', leaveRequestController.createLeaveRequest);
consultantRoute.delete('/', leaveRequestController.deleteLeaveRequest);

//! Route mounting
router.use(authMiddleware());
router.use(consultantRoute);

export default router;
