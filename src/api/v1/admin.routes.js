import { Router } from 'express';

import ApiResponseUtils from '../../shared/utils/api-response.utils.js';

import adminController from '../../modules/admin/controllers/admin.controller.js';

import authMiddleware from '../../shared/middlewares/auth.middleware.js';

//! Router declarations
const router = Router();
const adminRoute = Router();

//! Module health
router.get('/health', (req, res) => {
    ApiResponseUtils.sendResult(res, 200, { status: true, module: 'admin', message: 'Admin module is healthy.' }, null);
});

//! Admin
adminRoute.get('/', adminController.getAdmin);
adminRoute.post('/', adminController.createAdmin);
adminRoute.patch('/', adminController.updateAdmin);
adminRoute.delete('/', adminController.deleteAdmin);

//! Route mounting
router.use(authMiddleware());
router.use(adminRoute);

export default router;
