import ApiResponseUtils from '../../../shared/utils/api-response.utils.js';

function validateInitiateConsultationRequestRequiredFields(missing_field) {
    if (missing_field.length > 0) throw ApiResponseUtils.createApiError(`Please provide : ${missing_field.join(', ')}.`, 400);
}

function validateInitiateConsultationRequestAllowedTypes(allowedTypes, consultation_type) {
    if (!allowedTypes.includes(consultation_type))
        throw ApiResponseUtils.createApiError('We are working on it.' || `Invalid consultation type. Allowed values are ${allowedTypes.join(', ')}`, 400);
}

function requireChannelName(channel_name) {
    if (!channel_name) throw ApiResponseUtils.createApiError('Please provide channel name.', 400);
}

function validateAcceptRejectConsultationRequestRoomId(roomId, action) {
    if (!roomId || !action) throw ApiResponseUtils.createApiError('Missing roomId & action', 400);
}

function validateGetConsultationHistoryStart(start, end, start_date, end_date) {
    if (start && end && end < start)
        throw ApiResponseUtils.createApiError(
            'Invalid date range: end date must be greater than or equal to start date',
            400,
            { received: { start_date, end_date, start, end } },
            false
        );
}

export default {
    validateInitiateConsultationRequestRequiredFields,
    validateInitiateConsultationRequestAllowedTypes,
    requireChannelName,
    validateAcceptRejectConsultationRequestRoomId,
    validateGetConsultationHistoryStart
};
