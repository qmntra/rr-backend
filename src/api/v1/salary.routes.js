import { Router } from 'express';

import ApiResponseUtils from '../../shared/utils/api-response.utils.js';

import salaryController from '../../modules/salary/controllers/salary.controller.js';

import authMiddleware from '../../shared/middlewares/auth.middleware.js';

//! Router declarations
const router = Router();
const adminRoute = Router();

//! Module health
router.get('/health', (req, res) => {
    ApiResponseUtils.sendResult(res, 200, { status: true, module: 'salary', message: 'Salary module is healthy.' }, null);
});

//! Admin
adminRoute.get('/pending-consultants', salaryController.getPendingSalaryconsultants);
adminRoute.get('/settled-consultants', salaryController.getSettledSalaryconsultants);
adminRoute.post('/process-last-month', salaryController.processLastMonthSalary);
adminRoute.get('/deduction-report', salaryController.getSalaryDeductionReport);

//! Route mounting
router.use(authMiddleware());
router.use(adminRoute);

export default router;
