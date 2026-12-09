import ApiResponseUtils from '../../../shared/utils/api-response.utils.js';

import PlatformSettingsService from '../services/platform-settings.service.js';

const platformSettingsController = {

    //! Public
    async getPlatformSettingsDetails(req, res) {
        try {
            const outcome = await PlatformSettingsService.getPlatformSettingsDetails({ requestUser: req.user, geolocation: req.geoContext });
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    },

    //! Admin
    async getPlatformSettings(req, res) {
        try {
            const outcome = await PlatformSettingsService.getPlatformSettings();
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    },

    async managePlatformSettings(req, res) {
        try {
            const outcome = await PlatformSettingsService.managePlatformSettings({ payload: req.body });
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    },

    async getExchangeRates(req, res) {
        try {
            const outcome = await PlatformSettingsService.getExchangeRates();
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    },

    async refreshExchangeRates(req, res) {
        try {
            const outcome = await PlatformSettingsService.refreshExchangeRates();
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    }
};

export default platformSettingsController;
