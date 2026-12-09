import mongoose from 'mongoose';

import ApiResponseUtils from '../../../shared/utils/api-response.utils.js';

function validateProcessLastMonthSalaryConsultantIds(consultantIds) {
    if (!Array.isArray(consultantIds) || consultantIds.length === 0) throw ApiResponseUtils.createApiError('consultantIds array is required', 400);
}

function validateGetSalaryDeductionReportConsultantId(consultantId) {
    if (!mongoose.Types.ObjectId.isValid(consultantId)) {
        throw ApiResponseUtils.createApiError('Invalid consultantId', 400);
    }
}

function validateGetSalaryDeductionReportParsedYear(parsedYear) {
    if (!parsedYear || parsedYear < 2000 || parsedYear > 2100) {
        throw ApiResponseUtils.createApiError('Valid year is required with month/year filter', 400);
    }
}

function validateGetSalaryDeductionReportParsedMonth(parsedMonth) {
    if (!parsedMonth || parsedMonth < 1 || parsedMonth > 12) {
        throw ApiResponseUtils.createApiError('Valid month is required (1-12) with month/year filter', 400);
    }
}

export default {
    validateProcessLastMonthSalaryConsultantIds,
    validateGetSalaryDeductionReportConsultantId,
    validateGetSalaryDeductionReportParsedYear,
    validateGetSalaryDeductionReportParsedMonth
};
