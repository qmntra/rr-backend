import AdminListPaginationUtils from '../../../shared/utils/admin-list-pagination.js';
import ApiResponseUtils from '../../../shared/utils/api-response.utils.js';

import { Remedies } from '../../../shared/models/index.js';

import RemedyValidator from '../validators/remedy.validator.js';

const RemedyService = {

    //! Public
    async getRemedies({ filters }) {
        const pageData = await AdminListPaginationUtils.paginateAdminQuery(Remedies.find(), filters);
        const { result } = pageData;
        return { status: true, message: 'Remedies fetched successfully', result, ...(pageData.pagination ? { pagination: pageData.pagination } : {}) };
    },

    //! Admin
    async createRemedies({ payload }) {
        const { title, description } = payload;
        const newRemedies = new Remedies({ title, description });
        const result = await newRemedies.save();
        return { status: true, message: 'Remedies created successfully', result };
    },

    async updateRemedies({ filters, payload }) {
        const { remediesId } = filters;
        const { title, description } = payload;
        RemedyValidator.requireRemediesId(remediesId);
        const existingRemedies = await Remedies.findById(remediesId);
        if (!existingRemedies) throw ApiResponseUtils.createApiError('Remedies not found', 404);
        existingRemedies.title = title || existingRemedies.title;
        existingRemedies.description = description || existingRemedies.description;
        const result = await existingRemedies.save();
        return { status: true, message: 'Remedies updated successfully', result };
    },

    async deleteRemedies({ filters }) {
        const { remediesId } = filters;
        RemedyValidator.requireRemediesId(remediesId);
        const result = await Remedies.findByIdAndDelete(remediesId);
        if (!result) throw ApiResponseUtils.createApiError('Remedies not found', 404);
        return { status: true, message: 'Remedies deleted successfully', result };
    },

    async changeRemediesStatus({ filters }) {
        const { remediesId } = filters;
        RemedyValidator.requireRemediesId(remediesId);
        const existingRemedies = await Remedies.findById(remediesId);
        if (!existingRemedies) throw ApiResponseUtils.createApiError('Remedies not found', 404);
        existingRemedies.status = !existingRemedies.status;
        const result = await existingRemedies.save();
        return { status: true, message: 'Remedies status updated successfully', result };
    }
};

export default RemedyService;
