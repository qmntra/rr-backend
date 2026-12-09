import ApiResponseUtils from '../../../shared/utils/api-response.utils.js';
import CommonUtils from '../../../shared/utils/common.utils.js';
import SocketEventPublisher from '../../../infrastructure/socket/socket-event.publisher.js';

import { PlatformSettings, Customer } from '../../../shared/models/index.js';

import PlatformSettingsValidator from '../validators/platform-settings.validator.js';

import ExchangeRateCache from '../../../infrastructure/cache/exchange-rate.cache.js';
import PlatformSettingsCache from '../../../infrastructure/cache/platform-settings.cache.js';

const PlatformSettingsService = {

    //! Public
    async getPlatformSettingsDetails({ requestUser, geolocation }) {
        const { platformSettings } = await PlatformSettingsCache.getCachedPlatformSettings();
        const tokenCurrency = CommonUtils.normalizeCurrency(requestUser?.currency);
        const geoCurrency = CommonUtils.normalizeCurrency(geolocation?.currency);
        const displayCurrency = tokenCurrency || geoCurrency || 'USD';
        const countryCode = String(geolocation?.countryCode || '').toUpperCase();
        if (!platformSettings) throw ApiResponseUtils.createApiError('Error loading platform settings cache', 400);
        // Read this live switch from its record so other API instances cannot serve an old banner flag.
        const happyHoursSettings = await PlatformSettings.findOne({}, { happy_hours_enabled: 1 }).lean();
        const result = {
            free_consultation_applicable: platformSettings.free_consultation_applicable,
            free_consultation_default_minutes: platformSettings.free_consultation_default_minutes,
            recharge_gst_applicable: platformSettings.recharge_gst_applicable,
            recharge_gst_percent: platformSettings.recharge_gst_percent,
            happy_hours_enabled: happyHoursSettings?.happy_hours_enabled === true,
            appointment_minimum_duration_minutes: platformSettings.appointment_minimum_duration_minutes,
            country_code: countryCode,
            display_currency: displayCurrency
        };
        return { status: true, message: 'Platform settings fetched successfully.', result };
    },

    //! Admin
    async getPlatformSettings() {
        const result = await PlatformSettings.findOne();
        if (!result) throw ApiResponseUtils.createApiError('Platform consultation commission not found', 400);
        return { status: true, message: 'Platform consultation commission fetched successfully', result };
    },

    async managePlatformSettings({ payload }) {
        const {
            instant_commission_percent,
            scheduled_commission_percent,
            recharge_gst_applicable,
            recharge_gst_percent,
            free_consultation_applicable,
            free_consultation_default_minutes,
            welcome_bonus_applicable,
            welcome_bonus_amount,
            welcome_bonus_amount_usd,
            happy_hours_enabled,
            appointment_plans,
            appointment_minimum_duration_minutes
        } = payload;
        const existingSettings = await PlatformSettings.findOne().lean();
        const effectiveMinimumDuration = Number(appointment_minimum_duration_minutes ?? existingSettings?.appointment_minimum_duration_minutes ?? 30);
        PlatformSettingsValidator.validateManagePlatformSettingsInstantCommissionPercent(instant_commission_percent, scheduled_commission_percent);
        PlatformSettingsValidator.validateManagePlatformSettingsRechargeGstApplicable(recharge_gst_applicable, recharge_gst_percent);
        PlatformSettingsValidator.validateManagePlatformSettingsWelcomeBonusApplicable(
            welcome_bonus_applicable,
            welcome_bonus_amount,
            welcome_bonus_amount_usd
        );
        if (appointment_plans !== undefined) {
            PlatformSettingsValidator.validateManagePlatformSettingsAppointmentPlans(appointment_plans);
            const validExpertTypes = ['revive', 'premium'];
            const seenPlans = new Set();
            for (const plan of appointment_plans) {
                const expert_type = String(plan?.expert_type || '')
                    .trim()
                    .toLowerCase();
                const duration_minutes = Number(plan?.duration_minutes);
                const price = Number(plan?.price);
                const price_usd = Number(plan?.price_usd);
                if (!validExpertTypes.includes(expert_type))
                    throw ApiResponseUtils.createApiError("Appointment plan's expert_type must be revive or premium.", 400);
                if (!Number.isFinite(duration_minutes) || duration_minutes <= 0)
                    throw ApiResponseUtils.createApiError("Appointment plan's duration minutes must be greater than 0.", 400);
                if (duration_minutes < effectiveMinimumDuration)
                    throw ApiResponseUtils.createApiError(
                        `Appointment plan's duration minutes must be greater than or equal to ${effectiveMinimumDuration}.`,
                        400
                    );
                if (!Number.isFinite(price) || price < 0)
                    throw ApiResponseUtils.createApiError("Appointment plan's price must be greater than or equal to 0.", 400);
                if (!Number.isFinite(price_usd) || price_usd < 0)
                    throw ApiResponseUtils.createApiError("Appointment plan's price_usd must be greater than or equal to 0.", 400);
                const uniqueKey = `${expert_type}:${duration_minutes}`;
                if (seenPlans.has(uniqueKey)) throw ApiResponseUtils.createApiError(`Duplicate appointment plan found for ${uniqueKey}.`, 400);
                seenPlans.add(uniqueKey);
            }
        }
        PlatformSettingsValidator.validateManagePlatformSettingsAppointmentMinimumDurationMinutes(appointment_minimum_duration_minutes);
        const defaultMinutes = free_consultation_default_minutes ?? 5;
        PlatformSettingsValidator.validateManagePlatformSettingsDefaultMinutes(defaultMinutes);
        PlatformSettingsValidator.validateHappyHoursEnabled(happy_hours_enabled);
        const settings = await PlatformSettings.findOneAndUpdate(
            {},
            {
                instant_commission_percent,
                scheduled_commission_percent,
                recharge_gst_applicable,
                recharge_gst_percent,
                free_consultation_applicable,
                free_consultation_default_minutes,
                welcome_bonus_applicable,
                welcome_bonus_amount,
                welcome_bonus_amount_usd,
                ...(happy_hours_enabled !== undefined ? { happy_hours_enabled } : {}),
                appointment_plans:
                    appointment_plans !== undefined
                        ? appointment_plans.map((plan) => ({
                              ...plan,
                              expert_type: String(plan?.expert_type || '')
                                  .trim()
                                  .toLowerCase(),
                              duration_minutes: Number(plan?.duration_minutes),
                              price: Number(plan?.price),
                              price_usd: Number(plan?.price_usd)
                          }))
                        : appointment_plans,
                appointment_minimum_duration_minutes
            },
            { new: true, upsert: true }
        );
        await Customer.updateMany({}, { $set: { free_consultation_minutes: free_consultation_applicable ? defaultMinutes : 0 } });
        await PlatformSettingsCache.loadPlatformSettingsCache();
        if (happy_hours_enabled !== undefined && happy_hours_enabled !== (existingSettings?.happy_hours_enabled === true)) {
            SocketEventPublisher.broadcastSocketEvent({
                event: 'happy-hours-updated',
                payload: { happy_hours_enabled: settings.happy_hours_enabled === true }
            });
        }
        return { status: true, message: 'Platform consultation commission updated successfully', result: settings };
    },

    async getExchangeRates() {
        return { status: true, message: 'Exchange rates fetched successfully', result: await ExchangeRateCache.getCachedExchangeRates() };
    },

    async refreshExchangeRates() {
        const result = await ExchangeRateCache.loadExchangeRatesCache();
        return { status: true, message: 'Exchange rates refreshed successfully', result };
    }
};

export default PlatformSettingsService;
