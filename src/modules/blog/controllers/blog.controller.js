import ApiResponseUtils from '../../../shared/utils/api-response.utils.js';

import BlogService from '../services/blog.service.js';

const blogController = {

    //! Public
    async getBlogList(req, res) {
        try {
            const outcome = await BlogService.getBlogList();
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    },

    async getPublishedBlogs(req, res) {
        try {
            const outcome = await BlogService.getPublishedBlogs({ filters: req.query });
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    },

    async getPublishedBlogByTitle(req, res) {
        try {
            const outcome = await BlogService.getPublishedBlogByTitle({ filters: req.query });
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    },

    async getPublishedBlogBySlug(req, res) {
        try {
            const outcome = await BlogService.getPublishedBlogBySlug({ filters: req.query });
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    },

    async incrementBlogViews(req, res) {
        try {
            const outcome = await BlogService.incrementBlogViews({ filters: req.query });
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    },

    async toggleBlogLike(req, res) {
        try {
            const outcome = await BlogService.toggleBlogLike({ filters: req.query });
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    },

    //! Admin
    async getBlogs(req, res) {
        try {
            const outcome = await BlogService.getBlogs({ filters: req.query });
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    },

    async getBlogDetail(req, res) {
        try {
            const outcome = await BlogService.getBlogDetail({ filters: req.query });
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    },

    async createBlog(req, res) {
        try {
            const outcome = await BlogService.createBlog({ payload: req.body, uploadedFiles: req.files });
            return ApiResponseUtils.sendResult(res, 201, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    },

    async updateBlog(req, res) {
        try {
            const outcome = await BlogService.updateBlog({ payload: req.body, uploadedFiles: req.files });
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    },

    async deleteBlog(req, res) {
        try {
            const outcome = await BlogService.deleteBlog({ filters: req.query });
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    },

    async toggleBlogStatus(req, res) {
        try {
            const outcome = await BlogService.toggleBlogStatus({ filters: req.query });
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    }
};

export default blogController;
