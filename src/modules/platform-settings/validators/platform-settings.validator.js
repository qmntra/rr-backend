import ApiResponseUtils from '../../../shared/utils/api-response.utils.js';

function validateManagePlatformSettingsInstantCommissionPercent(instant_commission_percent, scheduled_commission_percent) {
    if (instant_commission_percent < 0 || instant_commission_percent > 100 || scheduled_commission_percent < 0 || scheduled_commission_percent > 100)
        throw ApiResponseUtils.createApiError('Commission percent must be between 0 and 100', 400);
}

function validateManagePlatformSettingsRechargeGstApplicable(recharge_gst_applicable, recharge_gst_percent) {
    if (recharge_gst_applicable && (recharge_gst_percent < 0 || recharge_gst_percent > 100))
        throw ApiResponseUtils.createApiError('GST percent must be between 1 and 100', 400);
}

function validateManagePlatformSettingsWelcomeBonusApplicable(welcome_bonus_applicable, welcome_bonus_amount, welcome_bonus_amount_usd) {
    if (welcome_bonus_applicable && (Number(welcome_bonus_amount) <= 0 || Number(welcome_bonus_amount_usd) <= 0))
        throw ApiResponseUtils.createApiError('Welcome bonus amount (INR and USD) must be greater than 0', 400);
}

function validateManagePlatformSettingsAppointmentPlans(appointment_plans) {
    if (!Array.isArray(appointment_plans) || !appointment_plans.length)
        throw ApiResponseUtils.createApiError('Appointment plans must be a non-empty array.', 400);
}

function validateManagePlatformSettingsAppointmentMinimumDurationMinutes(appointment_minimum_duration_minutes) {
    if (appointment_minimum_duration_minutes !== undefined && Number(appointment_minimum_duration_minutes) < 0)
        throw ApiResponseUtils.createApiError('Appointment minimum duration minutes must be greater than or equal to 0', 400);
}

function validateManagePlatformSettingsDefaultMinutes(defaultMinutes) {
    if (defaultMinutes < 0) throw ApiResponseUtils.createApiError('Free consultation minutes cannot be negative', 400);
}

function validateHappyHoursEnabled(happy_hours_enabled) {
    if (happy_hours_enabled !== undefined && typeof happy_hours_enabled !== 'boolean')
        throw ApiResponseUtils.createApiError('Happy Hours enabled must be a boolean.', 400);
}

export default {
    validateHappyHoursEnabled,
    validateManagePlatformSettingsInstantCommissionPercent,
    validateManagePlatformSettingsRechargeGstApplicable,
    validateManagePlatformSettingsWelcomeBonusApplicable,
    validateManagePlatformSettingsAppointmentPlans,
    validateManagePlatformSettingsAppointmentMinimumDurationMinutes,
    validateManagePlatformSettingsDefaultMinutes
};
