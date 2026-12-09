import moment from 'moment';

import ApiResponseUtils from '../../../shared/utils/api-response.utils.js';

function validateCreateLeaveRequestRequiredFields(missing_field) {
    if (missing_field.length > 0) throw ApiResponseUtils.createApiError(`Please provide : ${missing_field.join(', ')}.`, 400);
}

function validateCreateLeaveRequestStartDate(startDate, tomorrow, endDate, today) {
    if (moment(startDate).isBefore(tomorrow))
        throw ApiResponseUtils.createApiError('Kindly pick start date from tomorrow onwards', 400, { result: { startDate, endDate, today, tomorrow } }, false);
}

function validateCreateLeaveRequestEndDate(endDate, startDate, today, tomorrow) {
    if (moment(endDate).isSameOrBefore(startDate))
        throw ApiResponseUtils.createApiError('End date must be greater than start date', 400, { result: { startDate, endDate, today, tomorrow } }, false);
}

function requireLeaverequestId(leaverequestId) {
    if (!leaverequestId) throw ApiResponseUtils.createApiError('Leave request ID is required.', 400);
}

export default { validateCreateLeaveRequestRequiredFields, validateCreateLeaveRequestStartDate, validateCreateLeaveRequestEndDate, requireLeaverequestId };
