import ApiResponseUtils from '../../../shared/utils/api-response.utils.js';
import CommonUtils from '../../../shared/utils/common.utils.js';

function validateAssignAppointmentMissingFields(missingFields) {
    if (missingFields.length) throw ApiResponseUtils.createApiError(`Please provide : ${missingFields.join(', ')}`, 400);
}

function validateAssignAppointmentZoomMeetingLink(zoom_meeting_link) {
    if (!CommonUtils.isValidHttpsUrl(zoom_meeting_link)) throw ApiResponseUtils.createApiError('Invalid zoom meeting link.', 400);
}

function requireAppointmentId(appointmentId) {
    if (!appointmentId) throw ApiResponseUtils.createApiError('Please provide appointmentId.', 400);
}

function validateInitiateAppointmentPaymentNormalizedType(normalizedType) {
    if (!['revive', 'premium'].includes(normalizedType)) throw ApiResponseUtils.createApiError('Invalid expert type. Allowed values are revive, premium.', 400);
}

function validateInitiateAppointmentPaymentNormalizedDuration(normalizedDuration) {
    if (!Number.isFinite(normalizedDuration) || normalizedDuration <= 0) throw ApiResponseUtils.createApiError('Invalid duration minutes.', 400);
}

function validateGetAppointmentBookingHistoryView(view) {
    if (!['all', 'upcoming', 'past'].includes(view)) throw ApiResponseUtils.createApiError('Invalid view. Allowed values are all, upcoming, past.', 400);
}

export default {
    validateAssignAppointmentMissingFields,
    validateAssignAppointmentZoomMeetingLink,
    requireAppointmentId,
    validateInitiateAppointmentPaymentNormalizedType,
    validateInitiateAppointmentPaymentNormalizedDuration,
    validateGetAppointmentBookingHistoryView
};
