import { UnrecoverableError } from 'bullmq';

import { NOTIFICATION_WORKER_CONCURRENCY, NOTIFICATION_RATE_LIMIT } from '../../../config/env.config.js';

import FirebaseNotificationService from '../../../infrastructure/firebase/firebase-notification.service.js';
import BullmqService from '../../../infrastructure/queue/bullmq.service.js';

import { NOTIFICATION_QUEUE_NAME, NOTIFICATION_JOB_NAME, RETRYABLE_PUSH_CODES } from '../constants/notification.constants.js';

const retryableCodes = new Set(RETRYABLE_PUSH_CODES);
let workerPromise;
let runPromise;

const processNotification = async job => {
    const payload = job.data;
    if (job.name !== NOTIFICATION_JOB_NAME || !payload || typeof payload.reference !== 'string' || !payload.reference || !Number.isFinite(payload.expiresAt))
        throw new UnrecoverableError('Invalid notification job.');
    if (Date.now() >= payload.expiresAt) return { status: 'EXPIRED' };
    if (payload.channel !== 'push' || typeof payload.token !== 'string' || !payload.token.trim() || typeof payload.message?.title !== 'string' || !payload.message.title.trim())
        throw new UnrecoverableError('Invalid push notification job.');
    try {
        const messageId = await FirebaseNotificationService.deliverRichPushNotification(payload.token, {
            ...payload.message, data: { ...payload.message.data, notification_id: payload.reference }
        });
        return { status: 'ACCEPTED', message_id: messageId };
    } catch (error) {
        if (retryableCodes.has(error.code)) throw new Error('Notification provider temporarily unavailable.');
        throw new UnrecoverableError('Notification provider rejected this delivery.');
    }
};

const NotificationWorker = {
    processNotification,

    async startWorker() {
        if (!workerPromise) {
            workerPromise = (async () => {
                for (const value of [NOTIFICATION_WORKER_CONCURRENCY, NOTIFICATION_RATE_LIMIT]) {
                    if (!Number.isSafeInteger(value) || value < 1) throw new Error('Notification worker options must be positive integers.');
                }
                const worker = await BullmqService.createWorker(NOTIFICATION_QUEUE_NAME, processNotification, {
                    concurrency: NOTIFICATION_WORKER_CONCURRENCY,
                    limiter: { max: NOTIFICATION_RATE_LIMIT, duration: 1000 },
                    maxStalledCount: 1
                });
                worker.on('failed', job => console.error('[Notification] Job failed:', job?.id || 'unknown'));
                runPromise = worker.run();
                runPromise.catch(error => console.error('[Notification] Worker stopped:', error.code || error.name));
                return worker;
            })().catch(error => { workerPromise = null; throw error; });
        }
        return workerPromise;
    },

    async closeWorker() {
        const pending = workerPromise;
        if (!pending) return;
        try {
            const worker = await pending;
            await worker.close();
            if (runPromise) await runPromise.catch(() => {});
        } finally {
            workerPromise = null;
            runPromise = null;
        }
    }
};

export default NotificationWorker;
