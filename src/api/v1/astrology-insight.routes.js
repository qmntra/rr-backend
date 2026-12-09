import { Router } from 'express';

import ApiResponseUtils from '../../shared/utils/api-response.utils.js';

import MulterService from '../../shared/services/multer.service.js';

import astrologyInsightController from '../../modules/astrology-insight/controllers/astrology-insight.controller.js';

import authMiddleware from '../../shared/middlewares/auth.middleware.js';

//! Upload configuration
const rashiUpload = MulterService.imageUploader('horoscope/rashi').fields([{ name: 'rashi_image', maxCount: 1 }]);

//! Router declarations
const router = Router();
const publicRoute = Router();
const adminRoute = Router();

//! Module health
router.get('/health', (req, res) => {
    ApiResponseUtils.sendResult(res, 200, { status: true, module: 'astrology-insights', message: 'Astrology-insights module is healthy.' }, null);
});

//! Public
publicRoute.get('/horoscope/rashi-list', astrologyInsightController.getHoroscopeRashiList);
publicRoute.get('/horoscope/rashis', astrologyInsightController.getHoroscopeRashis);
publicRoute.get('/horoscope/rashi-headings', astrologyInsightController.getHoroscopeRashiHeadings);
publicRoute.get('/horoscope/duration-types', astrologyInsightController.getHoroscopeDurationTypes);
publicRoute.get('/horoscope/content', astrologyInsightController.getHoroscopeContent);
publicRoute.get('/horoscope', astrologyInsightController.getHoroscope);

//! Admin
adminRoute.post('/horoscope/rashis', rashiUpload, astrologyInsightController.createUpdateHoroscopeRashi);
adminRoute.delete('/horoscope/rashis', astrologyInsightController.deleteHoroscopeRashi);
adminRoute.post('/horoscope/rashi-headings', astrologyInsightController.createUpdateHoroscopeRashiHeading);
adminRoute.delete('/horoscope/rashi-headings', astrologyInsightController.deleteHoroscopeRashiHeading);
adminRoute.post('/horoscope/duration-types', astrologyInsightController.createUpdateHoroscopeDurationType);
adminRoute.delete('/horoscope/duration-types', astrologyInsightController.deleteHoroscopeDurationType);
adminRoute.post('/horoscope/content', astrologyInsightController.createUpdateHoroscopeContent);
adminRoute.post('/horoscope', astrologyInsightController.createHoroscope);

//! Route mounting
router.use(publicRoute);
router.use(authMiddleware());
router.use(adminRoute);

export default router;
