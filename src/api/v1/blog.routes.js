import { Router } from 'express';

import ApiResponseUtils from '../../shared/utils/api-response.utils.js';

import MulterService from '../../shared/services/multer.service.js';

import blogController from '../../modules/blog/controllers/blog.controller.js';

import authMiddleware from '../../shared/middlewares/auth.middleware.js';

//! Upload configuration
const blogUpload = MulterService.imageUploader('blogs').fields([
    { name: 'cover_image', maxCount: 1 },
    { name: 'images', maxCount: 20 }
]);

//! Router declarations
const router = Router();
const publicRoute = Router();
const adminRoute = Router();

//! Module health
router.get('/health', (req, res) => {
    ApiResponseUtils.sendResult(res, 200, { status: true, module: 'blogs', message: 'Blogs module is healthy.' }, null);
});

//! Public
publicRoute.get('/list', blogController.getBlogList);
publicRoute.get('/published', blogController.getPublishedBlogs);
publicRoute.get('/published/title', blogController.getPublishedBlogByTitle);
publicRoute.get('/published/slug', blogController.getPublishedBlogBySlug);
publicRoute.patch('/views/increment', blogController.incrementBlogViews);
publicRoute.patch('/likes/toggle', blogController.toggleBlogLike);

//! Admin
adminRoute.get('/', blogController.getBlogs);
adminRoute.get('/detail', blogController.getBlogDetail);
adminRoute.post('/', blogUpload, blogController.createBlog);
adminRoute.patch('/', blogUpload, blogController.updateBlog);
adminRoute.delete('/', blogController.deleteBlog);
adminRoute.patch('/status/toggle', blogController.toggleBlogStatus);

//! Route mounting
router.use(publicRoute);
router.use(authMiddleware());
router.use(adminRoute);

export default router;
