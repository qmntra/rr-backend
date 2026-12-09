import moment from 'moment';
import mongoose from 'mongoose';

import AdminListPaginationUtils from '../../../shared/utils/admin-list-pagination.js';
import ApiResponseUtils from '../../../shared/utils/api-response.utils.js';
import CommonUtils from '../../../shared/utils/common.utils.js';
import DateUtils from '../../../shared/utils/date.utils.js';

import { Blog, Category } from '../../../shared/models/index.js';

import BlogValidator from '../validators/blog.validator.js';

const BlogService = {

    //! Public
    async getBlogList() {
        const result = await Blog.find({ status: true }).select('title slug cover_image').sort({ createdAt: -1 }).lean();
        return { status: true, message: 'Blog list fetched successfully', result };
    },

    async getPublishedBlogs({ filters }) {
        const { page = 1, limit, category = '', search = '', alphabetical_order = '' } = filters;
        const currentPage = Math.max(Number(page) || 1, 1);
        const perPage = limit ? Number(limit) : null;
        const skip = perPage ? (currentPage - 1) * perPage : 0;
        const categoryValues = category
            ? category
                  .split(',')
                  .map((value) => value.trim())
                  .filter(Boolean)
            : [];
        let categoryIds = [];
        if (categoryValues.length) {
            const categoryObjectIds = categoryValues.filter((value) => mongoose.Types.ObjectId.isValid(value));
            const matchedCategories = await Category.find({
                module: 'Blog',
                $or: [
                    ...(categoryObjectIds.length ? [{ _id: { $in: categoryObjectIds } }] : []),
                    { slug: { $in: categoryValues.map((value) => value.toLowerCase()) } }
                ]
            })
                .select('_id')
                .lean();
            categoryIds = matchedCategories.map((item) => item._id);
            const legacyCategories = await Category.find({ module: 'Blog', $or: [{ slug: { $exists: false } }, { slug: null }, { slug: '' }] })
                .select('_id title')
                .lean();
            categoryIds.push(
                ...legacyCategories
                    .filter((item) => categoryValues.some((value) => CommonUtils.createSlug(item.title) === value.toLowerCase()))
                    .map((item) => item._id)
            );
        }
        let searchCondition = {};
        if (search) {
            const escaped = search.trim().replace(/[-[\]{}()*+?.,\\^$|#\s]/g, '');
            const searchRegex = new RegExp(escaped.split('').join('.*'), 'i');
            searchCondition = { $or: [{ title: { $regex: searchRegex } }, { tags: { $regex: searchRegex } }] };
        }
        const sortStage = {
            ...(alphabetical_order === 'A-to-Z' && { title: 1 }),
            ...(alphabetical_order === 'Z-to-A' && { title: -1 }),
            ...(!alphabetical_order && { createdAt: -1 }),
            _id: -1
        };
        const result = await Blog.aggregate([
            { $match: { status: true, ...(categoryValues.length ? { categoryId: { $in: categoryIds } } : {}), ...searchCondition } },
            {
                $facet: {
                    data: [
                        { $lookup: { from: 'categories', localField: 'categoryId', foreignField: '_id', as: 'category' } },
                        { $unwind: { path: '$category', preserveNullAndEmptyArrays: true } },
                        { $lookup: { from: 'consultants', localField: 'consultantId', foreignField: '_id', as: 'consultant' } },
                        { $unwind: { path: '$consultant', preserveNullAndEmptyArrays: true } },
                        { $sort: sortStage },
                        ...(perPage ? [{ $skip: skip }, { $limit: perPage }] : []),
                        {
                            $project: {
                                slug: 1,
                                title: 1,
                                cover_image: 1,
                                tags: 1,
                                author: 1,
                                category: { _id: 1, title: 1, slug: 1 },
                                consultant: { _id: 1, name: 1, tagline: 1 },
                                views: 1,
                                likes: 1,
                                createdAt: 1,
                                updatedAt: 1
                            }
                        }
                    ],
                    totalCount: [{ $count: 'count' }]
                }
            }
        ]);
        const blogs = result[0]?.data || [];
        const total_document = result[0]?.totalCount[0]?.count || 0;
        const total_pages = perPage ? Math.ceil(total_document / perPage) : 1;
        const has_next_page = perPage ? currentPage < total_pages : false;
        return {
            status: true,
            message: 'Blogs fetched successfully',
            result: { data: blogs, total_document, per_page: perPage, total_pages, current_page: currentPage, has_next_page }
        };
    },

    async getPublishedBlogByTitle({ filters }) {
        const title = String(filters?.title || '')
            .trim()
            .toLowerCase();
        BlogValidator.requireTitle(title);
        const result = await Blog.findOne({ title, status: true }).populate('categoryId', 'title slug').populate('consultantId', 'name tagline');
        if (!result) throw ApiResponseUtils.createApiError('Blog not found.', 404);
        return { status: true, message: 'Blog fetched successfully', result };
    },

    async getPublishedBlogBySlug({ filters }) {
        const slug = String(filters?.slug || '')
            .trim()
            .toLowerCase();
        BlogValidator.requireSlug(slug);
        const result = await Blog.findOne({ slug, status: true }).populate('categoryId', 'title slug').populate('consultantId', 'name tagline');
        if (!result) throw ApiResponseUtils.createApiError('Blog not found.', 404);
        return { status: true, message: 'Blog fetched successfully', result };
    },

    async incrementBlogViews({ filters }) {
        const { blogId } = filters;
        BlogValidator.requireBlogId(blogId);
        const result = await Blog.findByIdAndUpdate(blogId, { $inc: { views: 1 } }, { new: true });
        if (!result) throw ApiResponseUtils.createApiError('Blog not found', 404);
        return { status: true, message: 'Blog view count incremented', result };
    },

    async toggleBlogLike({ filters }) {
        const { blogId } = filters;
        BlogValidator.requireBlogId(blogId);
        const existingBlog = await Blog.findById(blogId);
        if (!existingBlog) throw ApiResponseUtils.createApiError('Blog not found', 404);
        existingBlog.likes += 1;
        const result = await existingBlog.save();
        return { status: true, message: 'Blog liked', result };
    },

    //! Admin
    async getBlogs({ filters }) {
        const pageData = await AdminListPaginationUtils.paginateAdminQuery(
            Blog.find({ status: true }).populate('categoryId', 'title').populate('consultantId', 'name'),
            filters
        );
        const { result } = pageData;
        return { status: true, message: 'Blogs fetched successfully.', result, ...(pageData.pagination ? { pagination: pageData.pagination } : {}) };
    },

    async getBlogDetail({ filters }) {
        const { blogId } = filters;
        const result = await Blog.findById(blogId).populate('consultantId', 'name');
        if (!result) throw ApiResponseUtils.createApiError('Blog not found', 404);
        return { status: true, message: 'Blog fetched successfully.', result };
    },

    async createBlog({ payload, uploadedFiles }) {
        const { categoryId, title, meta_title, meta_description, content, tags, author, consultantId } = payload;
        const required_field = ['categoryId', 'title', 'content'];
        const missing_field = required_field.filter((field) => !payload[field]);
        BlogValidator.validateCreateBlogRequiredFields(missing_field);
        const getFilePath = (field) => {
            if (uploadedFiles && uploadedFiles[field] && uploadedFiles[field][0]) return `uploads/blogs/${uploadedFiles[field][0].filename}`;
            return '';
        };
        const getFilePaths = (field) => {
            if (uploadedFiles && uploadedFiles[field]) return uploadedFiles[field].map((file) => `uploads/blogs/${file.filename}`);
            return [];
        };
        const newBlog = new Blog({
            categoryId,
            title,
            slug: CommonUtils.createSlug(title),
            meta_title,
            meta_description,
            content,
            tags,
            author,
            consultantId: author !== 'other' ? null : mongoose.Types.ObjectId.isValid(consultantId) ? new mongoose.Types.ObjectId(consultantId) : null,
            cover_image: getFilePath('cover_image'),
            images: getFilePaths('images'),
            published_at: moment.utc(DateUtils.getCurrentISTDateTimeWithSecond()).toDate()
        });
        const result = await newBlog.save();
        return { status: true, message: 'Blog created successfully.', result };
    },

    async updateBlog({ payload, uploadedFiles }) {
        const { blogId, categoryId, title, meta_title, meta_description, content, tags, author, consultantId } = payload;
        BlogValidator.requireBlogId(blogId);
        const existingBlog = await Blog.findById(blogId);
        if (!existingBlog) throw ApiResponseUtils.createApiError('Blog not found', 404);
        const getFilePath = (field) => {
            if (uploadedFiles && uploadedFiles[field] && uploadedFiles[field][0]) return `uploads/blogs/${uploadedFiles[field][0].filename}`;
            return '';
        };
        const getFilePaths = (field) => {
            if (uploadedFiles && uploadedFiles[field]) return uploadedFiles[field].map((file) => `uploads/blogs/${file.filename}`);
            return [];
        };
        existingBlog.categoryId = categoryId || existingBlog.categoryId;
        existingBlog.title = title || existingBlog.title;
        if (title) existingBlog.slug = CommonUtils.createSlug(title);
        existingBlog.meta_title = meta_title || existingBlog.meta_title;
        existingBlog.meta_description = meta_description || existingBlog.meta_description;
        existingBlog.content = content || existingBlog.content;
        existingBlog.cover_image = getFilePath('cover_image') || existingBlog.cover_image;
        existingBlog.images = [...existingBlog.images, ...getFilePaths('images')];
        existingBlog.tags = tags || existingBlog.tags;
        existingBlog.author = author;
        existingBlog.consultantId =
            author !== 'other' ? null : mongoose.Types.ObjectId.isValid(consultantId) ? new mongoose.Types.ObjectId(consultantId) : null;
        const result = await existingBlog.save();
        return { status: true, message: 'Blog updated successfully', result };
    },

    async deleteBlog({ filters }) {
        const { blogId } = filters;
        BlogValidator.requireBlogId(blogId);
        const result = await Blog.findByIdAndDelete(blogId);
        if (!result) throw ApiResponseUtils.createApiError('Blog not found', 404);
        return { status: true, message: 'Blog deleted successfully', result };
    },

    async toggleBlogStatus({ filters }) {
        const { blogId } = filters;
        BlogValidator.requireBlogId(blogId);
        const existingBlog = await Blog.findById(blogId);
        if (!existingBlog) throw ApiResponseUtils.createApiError('Blog not found', 404);
        existingBlog.status = !existingBlog.status;
        const result = await existingBlog.save();
        return { status: true, message: 'Blog status updated successfully', result };
    }
};

export default BlogService;
