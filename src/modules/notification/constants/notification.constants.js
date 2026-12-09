export const NOTIFICATION_QUEUE_NAME = 'notifications';
export const NOTIFICATION_JOB_NAME = 'deliver-notification';

export const RETRYABLE_PUSH_CODES = Object.freeze([
    'messaging/internal-error', 'messaging/server-unavailable', 'messaging/quota-exceeded',
    'messaging/message-rate-exceeded', 'messaging/device-message-rate-exceeded',
    'messaging/topics-message-rate-exceeded', 'app/network-error', 'app/network-timeout'
]);
