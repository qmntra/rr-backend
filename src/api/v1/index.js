import { Router } from 'express';

import ApiResponseUtils from '../../shared/utils/api-response.utils.js';

import authRoutes from './auth.routes.js';
import adminRoutes from './admin.routes.js';
import salaryRoutes from './salary.routes.js';
import analyticsRoutes from './analytics.routes.js';
import systemRoutes from './system.routes.js';
import notificationsRoutes from './notification.routes.js';
import customerRoutes from './customer.routes.js';
import profilesRoutes from './profile.routes.js';
import addressBookRoutes from './address-book.routes.js';
import consultantRoutes from './consultant.routes.js';
import followersRoutes from './follower.routes.js';
import leaveRequestRoutes from './leave-request.routes.js';
import welcomeMessageRoutes from './welcome-message.routes.js';
import predefinedMessageRoutes from './predefined-message.routes.js';
import walletRoutes from './wallet.routes.js';
import consultationRoutes from './consultation.routes.js';
import rechargeRoutes from './recharge.routes.js';
import reportsRoutes from './report.routes.js';
import appointmentRoutes from './appointment.routes.js';
import blogRoutes from './blog.routes.js';
import ratingsRoutes from './rating.routes.js';
import contentRoutes from './content.routes.js';
import newsletterRoutes from './newsletter.routes.js';
import platformSettingsRoutes from './platform-setting.routes.js';
import announcementRoutes from './announcement.routes.js';
import giftRoutes from './gift.routes.js';
import skillRoutes from './skill.routes.js';
import remediesRoutes from './remedy.routes.js';
import expertiseRoutes from './expertise.routes.js';
import languageRoutes from './language.routes.js';
import categoriesRoutes from './category.routes.js';
import masterImageRoutes from './master-image.routes.js';
import astrologyInsightsRoutes from './astrology-insight.routes.js';

//! Router declarations
const router = Router();

//! Routes
router.get('/', (req, res) => ApiResponseUtils.sendResult(res, 200, { status: true, message: 'This is API v1.' }, null));

router.use('/auth', authRoutes);
router.use('/admin', adminRoutes);
router.use('/salary', salaryRoutes);
router.use('/analytics', analyticsRoutes);
router.use('/system', systemRoutes);
router.use('/notification', notificationsRoutes);

router.use('/customer', customerRoutes);
router.use('/profile', profilesRoutes);
router.use('/address-book', addressBookRoutes);

router.use('/consultant', consultantRoutes);
router.use('/follower', followersRoutes);
router.use('/leave-request', leaveRequestRoutes);
router.use('/welcome-message', welcomeMessageRoutes);
router.use('/predefined-message', predefinedMessageRoutes);

router.use('/wallet', walletRoutes);
router.use('/consultation', consultationRoutes);

router.use('/recharge', rechargeRoutes);
router.use('/report', reportsRoutes);
router.use('/appointment', appointmentRoutes);

router.use('/blog', blogRoutes);
router.use('/rating', ratingsRoutes);
router.use('/content', contentRoutes);
router.use('/newsletter', newsletterRoutes);
router.use('/platform-setting', platformSettingsRoutes);
router.use('/announcement', announcementRoutes);

router.use('/gift', giftRoutes);
router.use('/skill', skillRoutes);
router.use('/remedy', remediesRoutes);
router.use('/expertise', expertiseRoutes);
router.use('/language', languageRoutes);
router.use('/category', categoriesRoutes);
router.use('/master-image', masterImageRoutes);

router.use('/astrology-insight', astrologyInsightsRoutes);

export default router;
