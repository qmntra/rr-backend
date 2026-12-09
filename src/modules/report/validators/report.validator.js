import ApiResponseUtils from '../../../shared/utils/api-response.utils.js';

function requireReportId(reportId) {
    if (!reportId) throw ApiResponseUtils.createApiError('Report ID is required', 400);
}

function requireSlug(slug) {
    if (!slug) throw ApiResponseUtils.createApiError('Report slug is required', 400);
}

function validateCreateReportMissingFields(missingFields) {
    if (missingFields.length) throw ApiResponseUtils.createApiError(`Please provide : ${missingFields.join(', ')}`, 400);
}

function validateCreateReportPrice(price, price_usd) {
    if (Number(price) < 0 || Number(price_usd) < 0) throw ApiResponseUtils.createApiError('Price cannot be negative.', 400);
}

function validateUpdateReportPayload(payload) {
    if (payload.price !== undefined && Number(payload.price) < 0) throw ApiResponseUtils.createApiError('INR price cannot be negative.', 400);
}

function validateUpdateReportPayload2(payload) {
    if (payload.price_usd !== undefined && Number(payload.price_usd) < 0) throw ApiResponseUtils.createApiError('USD price cannot be negative.', 400);
}

export default {
    requireReportId,
    requireSlug,
    validateCreateReportMissingFields,
    validateCreateReportPrice,
    validateUpdateReportPayload,
    validateUpdateReportPayload2
};
