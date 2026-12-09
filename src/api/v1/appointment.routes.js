import { Router } from 'express';

import ApiResponseUtils from '../../shared/utils/api-response.utils.js';

import appointmentController from '../../modules/appointment/controllers/appointment.controller.js';

import authMiddleware from '../../shared/middlewares/auth.middleware.js';
import optionalAuthMiddleware from '../../shared/middlewares/optional-auth.middleware.js';

//! Router declarations
const router = Router();
const publicRoute = Router();
const adminRoute = Router();
const customerRoute = Router();

//! Module health
router.get('/health', (req, res) => {
    ApiResponseUtils.sendResult(res, 200, { status: true, module: 'appointment', message: 'Appointment module is healthy.' }, null);
});

//! Public
publicRoute.get('/plans', optionalAuthMiddleware(), appointmentController.getAppointmentPlans);
publicRoute.post('/payment/webhook', appointmentController.verifyAppointmentPaymentViaWebhook);

//! Admin
adminRoute.get('/bookings', appointmentController.getAppointmentBookings);
adminRoute.patch('/booking/assign', appointmentController.assignAppointment);
adminRoute.patch('/booking/status/manage', appointmentController.manageAppointmentStatus);

//! Customer
customerRoute.post('/payment/initiate', appointmentController.initiateAppointmentPayment);
customerRoute.post('/payment/verify', appointmentController.verifyAppointmentPayment);
customerRoute.post('/payment/cancel', appointmentController.cancelAppointmentPayment);
customerRoute.get('/booking/latest-successful', appointmentController.getLatestSuccessfulBooking);
customerRoute.get('/booking/history', appointmentController.getAppointmentBookingHistory);

//! Route mounting
router.use(publicRoute);
router.use(authMiddleware());
router.use(adminRoute);
router.use(customerRoute);

export default router;
