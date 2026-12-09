import ApiResponseUtils from '../../../shared/utils/api-response.utils.js';

import SalaryService from '../services/salary.service.js';

const salaryController = {

    //! Admin
    async getPendingSalaryconsultants(req, res) {
        try {
            const outcome = await SalaryService.getPendingSalaryconsultants({ filters: req.query });
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    },

    async getSettledSalaryconsultants(req, res) {
        try {
            const outcome = await SalaryService.getSettledSalaryconsultants({ filters: req.query });
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    },

    async processLastMonthSalary(req, res) {
        try {
            const outcome = await SalaryService.processLastMonthSalary({ payload: req.body });
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    },

    async getSalaryDeductionReport(req, res) {
        try {
            const outcome = await SalaryService.getSalaryDeductionReport({ filters: req.query });
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    }
};

export default salaryController;
