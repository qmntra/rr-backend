import { PROJECT } from '../../config/env.config.js';
import { messaging } from '../../config/firebase.config.js';

const sendPushNotification = async (token, message) => {
    try {
        const payload = {
            token,
            // notification: { title: "New Consultation Request", body: "Please join the session." },
            data: Object.keys(message.data || {}).reduce((acc, key) => {
                acc[key] = String(message.data[key]);
                return acc;
            }, {}),
            android: { priority: 'high' }
        };

        await messaging.send(payload);
        return true;
    } catch (error) {
        return false;
    }
};

const sendPushNotificationToUser = async (user, message) => {
    const tokens = [...new Set([user?.app_fcm_token, user?.web_fcm_token].map((token) => String(token || '').trim()).filter(Boolean))];

    const results = await Promise.all(tokens.map((token) => sendPushNotification(token, message)));

    return { tokenCount: tokens.length, successCount: results.filter(Boolean).length, failureCount: results.filter((result) => !result).length };
};

const deliverRichPushNotification = async (token, message = {}) => {
    const title = String(message.title || '').trim();
    const body = String(message.body || message.content || message.data?.message_text || message.data?.message || '').trim();
    const image = String(message.image || message.data?.image || '').trim();

    const data = Object.keys(message.data || {}).reduce((acc, key) => {
        acc[key] = String(message.data[key]);
        return acc;
    }, {});

    const payload = {
        token,
        data: { ...data, title: title || PROJECT, body, message: body, image },
        android: { priority: 'high' }
    };

    return messaging.send(payload);
};

const sendRichPushNotification = async (token, message = {}) => {
    try { await deliverRichPushNotification(token, message); return true; }
    catch { return false; }
};

const sendNormalPushNotification = async (token, message) => {
    try {
        const payload = {
            token,
            notification: { title: message.title || PROJECT, body: message.data?.message_text || '' },
            data: Object.keys(message.data || {}).reduce((acc, key) => {
                acc[key] = String(message.data[key]);
                return acc;
            }, {}),
            android: { priority: 'high' }
        };

        await messaging.send(payload);
        return true;
    } catch (error) {
        return false;
    }
};

export default { sendPushNotification, sendPushNotificationToUser, sendNormalPushNotification, sendRichPushNotification, deliverRichPushNotification };
