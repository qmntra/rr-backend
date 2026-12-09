import { isValidObjectId } from 'mongoose';

import ApiResponseUtils from '../../../shared/utils/api-response.utils.js';

const normalizeRecipientType = (value) =>
    String(value || '')
        .trim()
        .toLowerCase();

const normalizeUserIds = (value) => (Array.isArray(value) ? value : String(value || '').split(',')).map((id) => String(id || '').trim()).filter(Boolean);

const isTruthy = (value) =>
    ['true', '1', 'yes', 'on'].includes(
        String(value || '')
            .trim()
            .toLowerCase()
    ) || value === true;

function validateNotifyUsersRecipientType(recipientType) {
    if (!['customer', 'consultant'].includes(recipientType))
        throw ApiResponseUtils.createApiError('Please provide a valid recipient_type: customer or consultant.', 400);
}

function requireTitle(title) {
    if (!title) throw ApiResponseUtils.createApiError('Title is required.', 400);
}

function requireContent(content) {
    if (!content) throw ApiResponseUtils.createApiError('Content is required.', 400);
}

function validateNotifyUsersSendToAll(sendToAll, userIds) {
    if (!sendToAll && !userIds.length) throw ApiResponseUtils.createApiError('Please select at least one user or enable send_to_all.', 400);
}

function validateNotifyUsersUserIds(userIds, excludedIds) {
    if ([...userIds, ...excludedIds].some((id) => !isValidObjectId(id))) throw ApiResponseUtils.createApiError('Invalid recipient or exclusion ID.', 400);
}

export default {
    validateNotifyUsersRecipientType,
    requireTitle,
    requireContent,
    validateNotifyUsersSendToAll,
    validateNotifyUsersUserIds,
    normalizeRecipientType,
    normalizeUserIds,
    isTruthy
};
