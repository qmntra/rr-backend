import ApiResponseUtils from '../../../shared/utils/api-response.utils.js';

import { Customer, Consultant } from '../../../shared/models/index.js';

import NotificationQueue from '../jobs/notification.queue.js';

import NotificationValidator from '../validators/notification.validator.js';

const NotificationService = {

    //! Admin
    async notifyUsers({ requestUser, payload }) {
        const allowedRoles = ['Superadmin', 'Admin'];
        if (!allowedRoles.includes(requestUser?.role)) throw ApiResponseUtils.createApiError('You do not have permission to send notifications.', 403);
        const recipientType = NotificationValidator.normalizeRecipientType(payload.recipient_type || payload.user_type);
        const title = String(payload?.title || '').trim();
        const content = String(payload?.content || payload?.body || '').trim();
        const image = String(payload?.image || '').trim();
        const sendToAll = NotificationValidator.isTruthy(payload?.send_to_all || payload?.sendToAll);
        const userIds = NotificationValidator.normalizeUserIds(payload.user_ids || payload.userIds || payload.ids);
        const excludedIds = [...new Set(NotificationValidator.normalizeUserIds(payload.exclude_user_ids || payload.excluded_user_ids))];
        NotificationValidator.validateNotifyUsersRecipientType(recipientType);
        NotificationValidator.requireTitle(title);
        NotificationValidator.requireContent(content);
        NotificationValidator.validateNotifyUsersSendToAll(sendToAll, userIds);
        NotificationValidator.validateNotifyUsersUserIds(userIds, excludedIds);
        const UserModel = recipientType === 'customer' ? Customer : Consultant;
        const filter = {
            status: true,
            ...(!sendToAll || excludedIds.length
                ? { _id: { ...(!sendToAll ? { $in: [...new Set(userIds)] } : {}), ...(excludedIds.length ? { $nin: excludedIds } : {}) } }
                : {})
        };
        const users = await UserModel.find(filter).select('_id name email phone_number app_fcm_token web_fcm_token').lean();
        if (!users.length) throw ApiResponseUtils.createApiError('No matching users found.', 404);
        const tokens = [
            ...new Set(users.flatMap((user) => [user.app_fcm_token, user.web_fcm_token].map((token) => String(token || '').trim()).filter(Boolean)))
        ];
        if (!tokens.length) throw ApiResponseUtils.createApiError('Selected users do not have any Firebase tokens.', 400);
        const message = { title, content, body: content, image, data: { title, content, message_text: content, image } };
        let queued;
        try { queued = await NotificationQueue.enqueueNotifications(tokens, message); }
        catch { throw ApiResponseUtils.createApiError('Notification queue is unavailable. Please retry.', 503); }
        return {
            status: true,
            message: 'Notification queued successfully.',
            result: {
                status: 'QUEUED',
                recipient_type: recipientType,
                selected_user_count: users.length,
                selected_user_ids: users.map((user) => user._id),
                token_count: tokens.length,
                ...queued
            }
        };
    }
};

export default NotificationService;
