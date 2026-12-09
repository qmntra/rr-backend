import mongoose from 'mongoose';

import ApiResponseUtils from '../../../shared/utils/api-response.utils.js';

const getActivityPagination = (query) => {
    const page = Math.max(1, parseInt(query.page, 10) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(query.limit, 10) || 10));
    return { page, limit, offset: (page - 1) * limit };
};

function validateGetCustomerRecentActivityCustomerId(customerId) {
    if (customerId && !mongoose.Types.ObjectId.isValid(customerId)) throw ApiResponseUtils.createApiError('Invalid customerId', 400);
}

function validateGetConsultantRecentActivityConsultantId(consultantId) {
    if (consultantId && !mongoose.Types.ObjectId.isValid(consultantId)) throw ApiResponseUtils.createApiError('Invalid consultantId', 400);
}

function validateGetActivityPersonType(type, id) {
    if (!['customer', 'consultant'].includes(type) || !mongoose.Types.ObjectId.isValid(id)) throw ApiResponseUtils.createApiError('Invalid person', 400);
}

export default {
    validateGetCustomerRecentActivityCustomerId,
    validateGetConsultantRecentActivityConsultantId,
    validateGetActivityPersonType,
    getActivityPagination
};
