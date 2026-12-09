import ApiResponseUtils from '../../../shared/utils/api-response.utils.js';

import AstrologyInsightService from '../services/astrology-insight.service.js';

const astrologyInsightController = {

    //! Public

    //! Horoscope
    async getHoroscopeRashiList(req, res) {
        try {
            const outcome = await AstrologyInsightService.getHoroscopeRashiList();
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    },

    async getHoroscopeRashis(req, res) {
        try {
            const outcome = await AstrologyInsightService.getHoroscopeRashis({ filters: req.query });
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    },

    async getHoroscopeRashiHeadings(req, res) {
        try {
            const outcome = await AstrologyInsightService.getHoroscopeRashiHeadings({ filters: req.query });
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    },

    async getHoroscopeDurationTypes(req, res) {
        try {
            const outcome = await AstrologyInsightService.getHoroscopeDurationTypes({ filters: req.query });
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    },

    async getHoroscopeContent(req, res) {
        try {
            const outcome = await AstrologyInsightService.getHoroscopeContent({ filters: req.query });
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    },

    async getHoroscope(req, res) {
        try {
            const outcome = await AstrologyInsightService.getHoroscope({ filters: req.query });
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    },

    //! Admin
    async createUpdateHoroscopeRashi(req, res) {
        try {
            const outcome = await AstrologyInsightService.createUpdateHoroscopeRashi({ payload: req.body, uploadedFiles: req.files });
            return ApiResponseUtils.sendResult(res, outcome.created ? 201 : 200, outcome.data, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    },

    async deleteHoroscopeRashi(req, res) {
        try {
            const outcome = await AstrologyInsightService.deleteHoroscopeRashi({ filters: req.query });
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    },

    async createUpdateHoroscopeRashiHeading(req, res) {
        try {
            const outcome = await AstrologyInsightService.createUpdateHoroscopeRashiHeading({ payload: req.body });
            return ApiResponseUtils.sendResult(res, outcome.created ? 201 : 200, outcome.data, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    },

    async deleteHoroscopeRashiHeading(req, res) {
        try {
            const outcome = await AstrologyInsightService.deleteHoroscopeRashiHeading({ filters: req.query });
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    },

    async createUpdateHoroscopeDurationType(req, res) {
        try {
            const outcome = await AstrologyInsightService.createUpdateHoroscopeDurationType({ payload: req.body });
            return ApiResponseUtils.sendResult(res, outcome.created ? 201 : 200, outcome.data, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    },

    async deleteHoroscopeDurationType(req, res) {
        try {
            const outcome = await AstrologyInsightService.deleteHoroscopeDurationType({ filters: req.query });
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    },

    async createUpdateHoroscopeContent(req, res) {
        try {
            const outcome = await AstrologyInsightService.createUpdateHoroscopeContent({ payload: req.body });
            return ApiResponseUtils.sendResult(res, outcome.created ? 201 : 200, outcome.data, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    },

    async createHoroscope(req, res) {
        try {
            const outcome = await AstrologyInsightService.createHoroscope({ payload: req.body });
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    }
};

export default astrologyInsightController;
