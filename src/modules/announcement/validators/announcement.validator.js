import ApiResponseUtils from '../../../shared/utils/api-response.utils.js';

function validateCreateAnnouncementRequiredFields(missing_field) {
    if (missing_field.length > 0) throw ApiResponseUtils.createApiError(`Please provide : ${missing_field.join(', ')}.`, 400);
}

function requireAnnouncementId(announcementId) {
    if (!announcementId) throw ApiResponseUtils.createApiError('Announcement is required.', 400);
}

export default { validateCreateAnnouncementRequiredFields, requireAnnouncementId };
