import ApiResponseUtils from '../../../shared/utils/api-response.utils.js';

const normalizeFaqs = (faqs) => {
    if (faqs === undefined || faqs === null || faqs === '') return undefined;
    let parsedFaqs = faqs;
    if (typeof parsedFaqs === 'string') {
        try {
            parsedFaqs = JSON.parse(parsedFaqs);
        } catch (error) {
            return [];
        }
    }
    if (!Array.isArray(parsedFaqs)) return [];
    return parsedFaqs.filter((item) => item && typeof item === 'object').map((item) => ({ question: item.question || '', answer: item.answer || '' }));
};

function validateGetExpertiseDetailsTitle(title, slug) {
    if (!title && !slug) throw ApiResponseUtils.createApiError('Expertise title or slug is required', 400);
}

function requireTitle(title) {
    if (!title) throw ApiResponseUtils.createApiError('Title is required', 400);
}

function requireExpertiseId(expertiseId) {
    if (!expertiseId) throw ApiResponseUtils.createApiError('Expertise ID is required', 400);
}

export default { validateGetExpertiseDetailsTitle, requireTitle, requireExpertiseId, normalizeFaqs };
