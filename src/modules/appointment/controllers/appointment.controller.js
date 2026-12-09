import ApiResponseUtils from '../../../shared/utils/api-response.utils.js';

import AppointmentService from '../services/appointment.service.js';

const appointmentController = {

    //! Public
    async getAppointmentPlans(req, res) {
        try {
            const outcome = await AppointmentService.getAppointmentPlans({ requestUser: req.user, geolocation: req.geoContext });
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    },

    async verifyAppointmentPaymentViaWebhook(req, res) {
        try {
            const outcome = await AppointmentService.verifyAppointmentPaymentViaWebhook({ rawPayload: req.rawBody, headers: req.headers, payload: req.body });
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    },

    //! Admin
    async getAppointmentBookings(req, res) {
        try {
            const outcome = await AppointmentService.getAppointmentBookings({ filters: req.query });
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    },

    async assignAppointment(req, res) {
        try {
            const outcome = await AppointmentService.assignAppointment({ payload: req.body });
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    },

    async manageAppointmentStatus(req, res) {
        try {
            const outcome = await AppointmentService.manageAppointmentStatus({ payload: req.body });
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    },

    //! Customer
    async initiateAppointmentPayment(req, res) {
        try {
            const outcome = await AppointmentService.initiateAppointmentPayment({ requestUser: req.user, payload: req.body });
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error, { statusCode: error.message.includes('Invalid') ? 400 : 500 });
        }
    },

    async verifyAppointmentPayment(req, res) {
        try {
            const outcome = await AppointmentService.verifyAppointmentPayment({ requestUser: req.user, payload: req.body });
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    },

    async cancelAppointmentPayment(req, res) {
        try {
            const outcome = await AppointmentService.cancelAppointmentPayment({ requestUser: req.user, payload: req.body });
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    },

    async getLatestSuccessfulBooking(req, res) {
        try {
            const outcome = await AppointmentService.getLatestSuccessfulBooking({ requestUser: req.user });
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    },

    async getAppointmentBookingHistory(req, res) {
        try {
            const outcome = await AppointmentService.getAppointmentBookingHistory({ requestUser: req.user, filters: req.query });
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    }
};

export default appointmentController;
