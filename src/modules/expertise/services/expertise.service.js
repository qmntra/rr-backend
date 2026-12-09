import AdminListPaginationUtils from '../../../shared/utils/admin-list-pagination.js';
import ApiResponseUtils from '../../../shared/utils/api-response.utils.js';
import CommonUtils from '../../../shared/utils/common.utils.js';

import { Expertise } from '../../../shared/models/index.js';

import ExpertiseValidator from '../validators/expertise.validator.js';

const ExpertiseService = {

    //! Public
    async getExpertises({ routeBasePath, filters }) {
        const isMasterRoute = String(routeBasePath || '').includes('/api/master');
        const projection = isMasterRoute
            ? 'title slug heading description meta_title meta_description faqs'
            : 'title slug heading description meta_title meta_description';
        const pageData = await AdminListPaginationUtils.paginateAdminQuery(Expertise.find().select(projection), filters);
        const { result } = pageData;
        return { status: true, message: 'Expertises fetched successfully', result, ...(pageData.pagination ? { pagination: pageData.pagination } : {}) };
    },

    async getExpertiseDetails({ filters, payload, routeParams }) {
        const title = String(filters.title || payload.title || routeParams.title || '').trim();
        const slug = String(filters.slug || payload.slug || routeParams.slug || '')
            .trim()
            .toLowerCase();
        ExpertiseValidator.validateGetExpertiseDetailsTitle(title, slug);

        const query = title ? { title: String(title).trim().toLowerCase() } : { slug };
        const existingExpertise = await Expertise.findOne(query).select('title slug heading description meta_title meta_description faqs');
        if (!existingExpertise) throw ApiResponseUtils.createApiError('Expertise not found', 404);

        return {
            status: true,
            message: 'Expertise details fetched successfully',
            result: {
                title: existingExpertise.title,
                slug: existingExpertise.slug || '',
                heading: existingExpertise.heading || '',
                description: existingExpertise.description || '',
                meta_title: existingExpertise.meta_title || '',
                meta_description: existingExpertise.meta_description || '',
                faqs: existingExpertise.faqs || []
            }
        };
    },

    //! Admin
    async createExpertise({ payload }) {
        const { title, heading, description, meta_title, meta_description } = payload;
        const faqs = ExpertiseValidator.normalizeFaqs(payload.faqs);
        ExpertiseValidator.requireTitle(title);
        const newExpertise = new Expertise({
            title: String(title).trim().toLowerCase(),
            slug: CommonUtils.createSlug(title),
            heading: heading || '',
            description,
            meta_title,
            meta_description,
            faqs
        });
        const result = await newExpertise.save();
        return { status: true, message: 'Expertise created successfully', result };
    },

    async updateExpertise({ payload, filters }) {
        const expertiseId = payload.expertiseId || filters.expertiseId;
        const { title, heading, description, meta_title, meta_description } = payload;
        const faqs = ExpertiseValidator.normalizeFaqs(payload.faqs);
        ExpertiseValidator.requireExpertiseId(expertiseId);
        const existingExpertise = await Expertise.findById(expertiseId);
        if (!existingExpertise) throw ApiResponseUtils.createApiError('Expertise not found', 404);
        if (title) {
            existingExpertise.title = String(title).trim().toLowerCase();
            existingExpertise.slug = CommonUtils.createSlug(title);
        }
        if (heading !== undefined) existingExpertise.heading = heading;
        existingExpertise.description = description ?? existingExpertise.description;
        existingExpertise.meta_title = meta_title ?? existingExpertise.meta_title;
        existingExpertise.meta_description = meta_description ?? existingExpertise.meta_description;
        if (Array.isArray(faqs)) existingExpertise.faqs = faqs;
        const result = await existingExpertise.save();
        return { status: true, message: 'Expertise updated successfully', result };
    },

    async deleteExpertise({ filters }) {
        const { expertiseId } = filters;
        ExpertiseValidator.requireExpertiseId(expertiseId);
        const result = await Expertise.findByIdAndDelete(expertiseId);
        if (!result) throw ApiResponseUtils.createApiError('Expertise not found', 404);
        return { status: true, message: 'Expertise deleted successfully', result };
    },

    async changeExpertiseStatus({ filters }) {
        const { expertiseId } = filters;
        ExpertiseValidator.requireExpertiseId(expertiseId);
        const existingExpertise = await Expertise.findById(expertiseId);
        if (!existingExpertise) throw ApiResponseUtils.createApiError('Expertise not found', 404);
        existingExpertise.status = !existingExpertise.status;
        const result = await existingExpertise.save();
        return { status: true, message: 'Expertise status updated successfully', result };
    }
};

export default ExpertiseService;
