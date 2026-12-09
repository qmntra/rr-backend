import { Router } from 'express';

import ApiResponseUtils from '../../shared/utils/api-response.utils.js';

import categoryController from '../../modules/category/controllers/category.controller.js';

import authMiddleware from '../../shared/middlewares/auth.middleware.js';

//! Router declarations
const router = Router();
const publicRoute = Router();
const adminRoute = Router();

//! Module health
router.get('/health', (req, res) => {
    ApiResponseUtils.sendResult(res, 200, { status: true, module: 'categories', message: 'Categories module is healthy.' }, null);
});

//! Public
publicRoute.get('/modules', categoryController.getCategoryModules);
publicRoute.get('/module/categories', categoryController.getCategoriesForModule);

//! Admin
adminRoute.get('/', categoryController.getCategories);
adminRoute.get('/details', categoryController.getCategoryDetails);
adminRoute.post('/', categoryController.createUpdateCategory);
adminRoute.delete('/', categoryController.deleteCategory);
adminRoute.delete('/status', categoryController.changeCategoryStatus);

//! Route mounting
router.use(publicRoute);
router.use(authMiddleware());
router.use(adminRoute);

export default router;
