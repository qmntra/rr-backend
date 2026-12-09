import ApiResponseUtils from '../../../shared/utils/api-response.utils.js';

function validateGetHoroscopeRashiName(rashi_name, type) {
    if (!rashi_name || !type) throw ApiResponseUtils.createApiError('rashi_name and type are required', 400);
}

function validateCreateUpdateHoroscopeRashiRequiredFields(missing_field) {
    if (missing_field.length > 0) throw ApiResponseUtils.createApiError(`Please provide: ${missing_field.join(', ')}.`, 400);
}

function requireRashiId(rashiId) {
    if (!rashiId) throw ApiResponseUtils.createApiError('Rashi ID is required', 400);
}

function requireHeading(heading) {
    if (!heading) throw ApiResponseUtils.createApiError('Heading is required.', 400);
}

function requireDurationType(duration_type) {
    if (!duration_type) throw ApiResponseUtils.createApiError('Duration type is required.', 400);
}

function validateCreateUpdateHoroscopeContentRequiredFields(missing_field) {
    if (missing_field.length > 0) throw ApiResponseUtils.createApiError(`Please provide : ${missing_field.join(', ')}.`, 400);
}

function validateCreateHoroscopeRashiName(rashi_name, type, data) {
    if (!rashi_name || !type || !data) throw ApiResponseUtils.createApiError('rashi_name, type and data are required', 400, {}, null);
}

export default {
    validateGetHoroscopeRashiName,
    validateCreateUpdateHoroscopeRashiRequiredFields,
    requireRashiId,
    requireHeading,
    requireDurationType,
    validateCreateUpdateHoroscopeContentRequiredFields,
    validateCreateHoroscopeRashiName
};
