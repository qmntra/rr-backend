import AdminListPaginationUtils from '../../../shared/utils/admin-list-pagination.js';
import ApiResponseUtils from '../../../shared/utils/api-response.utils.js';
import ListPaginationUtils from '../../../shared/utils/list-pagination.js';

import { Rating } from '../../../shared/models/index.js';

import RatingValidator from '../validators/rating.validator.js';

const RatingService = {

    //! Public
    async getFeaturedRatings({ filters }) {
        const limit = Number(filters?.limit) || 10;
        const safeLimit = Math.min(Math.max(limit, 1), 50);
        const result = await Rating.find({ status: true, show_on_landing: true })
            .populate('customerId', 'name')
            .select('customerId rating review')
            .sort({ createdAt: -1 })
            .limit(safeLimit);

        return { status: true, message: 'Landing ratings fetched successfully.', result };
    },

    async getConsultantRatings({ filters }) {
        const { consultantId } = filters;
        const pageData = await ListPaginationUtils.paginateQuery(
            Rating.find({ consultantId, status: true }).sort({ createdAt: -1 }).populate('customerId', 'name image gender'),
            filters,
            { createdAt: -1, _id: -1 }
        );
        const { result } = pageData;
        if (!pageData.pagination && (!result || result.length === 0)) throw ApiResponseUtils.createApiError('No rating found for this Consultant', 404);
        return { status: true, message: 'rating fetched successfully', ...pageData };
    },

    //! Admin
    async getRatings({ requestUser, filters }) {
        const customerFields = ['Admin', 'Superadmin'].includes(requestUser?.role) ? 'name phone_number dial_code email' : 'name';
        const pageData = await AdminListPaginationUtils.paginateAdminQuery(
            Rating.find({}).populate('consultantId', 'name').populate('customerId', customerFields).sort({ createdAt: -1 }),
            filters
        );
        const { result } = pageData;
        return { status: true, message: 'Ratings fetched successfully.', result, ...(pageData.pagination ? { pagination: pageData.pagination } : {}) };
    },

    async createRating({ payload }) {
        const { consultantId, customerId, roomId, consultation_type, rating, review, status, show_on_landing } = payload;
        const required_field = ['consultantId', 'customerId', 'consultation_type', 'rating', 'review'];
        const missing_field = required_field.filter((field) => !payload[field]);
        RatingValidator.validateCreateRatingRequiredFields(missing_field);
        const result = await new Rating({ consultantId, customerId, roomId, consultation_type, rating, review, status, show_on_landing }).save();
        return { status: true, message: 'Rating created successfully', result };
    },

    async updateRating({ payload }) {
        const { ratingId, consultantId, customerId, roomId, consultation_type, rating, review, status, show_on_landing } = payload;
        RatingValidator.requireRatingId(ratingId);
        const existingRating = await Rating.findById(ratingId);
        if (!existingRating) throw ApiResponseUtils.createApiError('Rating not found.', 404);
        if (consultantId !== undefined) existingRating.consultantId = consultantId;
        if (customerId !== undefined) existingRating.customerId = customerId;
        if (roomId !== undefined) existingRating.roomId = roomId;
        if (consultation_type !== undefined) existingRating.consultation_type = consultation_type;
        if (rating !== undefined) existingRating.rating = rating;
        if (review !== undefined) existingRating.review = review;
        if (status !== undefined) existingRating.status = status;
        if (show_on_landing !== undefined) existingRating.show_on_landing = show_on_landing;
        const result = await existingRating.save();
        return { status: true, message: 'Rating updated successfully', result };
    },

    async deleteRating({ filters }) {
        const { ratingId } = filters;
        RatingValidator.requireRatingId(ratingId);

        const result = await Rating.findByIdAndDelete(ratingId);
        if (!result) throw ApiResponseUtils.createApiError('Rating not found.', 404);

        return { status: true, message: 'Rating deleted successfully', result };
    },

    //! Customer
    async submitCustomerRating({ requestUser, payload }) {
        const customerId = requestUser._id;
        const { consultantId, roomId, consultation_type, rating, review, emoji } = payload;
        const required_fields = ['consultantId', 'roomId', 'consultation_type', 'rating'];
        const missing_fields = required_fields.filter((field) => !payload[field]);
        RatingValidator.validateSubmitCustomerRatingMissingFields(missing_fields);

        const existingRating = await Rating.findOne({ consultantId, customerId, roomId });
        if (existingRating) throw ApiResponseUtils.createApiError('Rating already submitted for this session', 400);

        const result = await new Rating({ consultantId, customerId, roomId, consultation_type, rating, review, emoji }).save();
        return { status: true, message: 'Rating submitted successfully', result };
    },

    //! Consultant
    async getReceivedRatings({ requestUser, filters }) {
        const consultantId = requestUser._id;
        const pageData = await ListPaginationUtils.paginateQuery(
            Rating.find({ consultantId, status: true }).sort({ createdAt: -1 }).populate('customerId', 'name gender image createdAt'),
            filters,
            { createdAt: -1, _id: -1 }
        );
        const { result } = pageData;
        if (!pageData.pagination && (!result || result.length === 0)) throw ApiResponseUtils.createApiError('No rating found for this Consultant', 404);
        return { status: true, message: 'rating fetched successfully', ...pageData };
    }
};

export default RatingService;
