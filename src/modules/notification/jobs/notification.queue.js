import { randomUUID } from 'node:crypto';

import { NOTIFICATION_JOB_ATTEMPTS, NOTIFICATION_RETRY_DELAY_MS, NOTIFICATION_JOB_TTL_SECONDS } from '../../../config/env.config.js';

import BullmqService from '../../../infrastructure/queue/bullmq.service.js';

import { NOTIFICATION_QUEUE_NAME, NOTIFICATION_JOB_NAME } from '../constants/notification.constants.js';

let queuePromise;

const NotificationQueue = {
    async initializeQueue() {
        if (!queuePromise) {
            for (const value of [NOTIFICATION_JOB_ATTEMPTS, NOTIFICATION_RETRY_DELAY_MS, NOTIFICATION_JOB_TTL_SECONDS]) {
                if (!Number.isSafeInteger(value) || value < 1) throw new Error('Notification queue options must be positive integers.');
            }
            queuePromise = BullmqService.createQueue(NOTIFICATION_QUEUE_NAME, {
                defaultJobOptions: {
                    attempts: NOTIFICATION_JOB_ATTEMPTS,
                    backoff: { type: 'exponential', delay: NOTIFICATION_RETRY_DELAY_MS },
                    removeOnComplete: { age: 3600, count: 1000 },
                    removeOnFail: { age: 86400, count: 1000 }
                }
            }).catch(error => { queuePromise = null; throw error; });
        }
        return queuePromise;
    },

    async enqueueNotifications(tokens, message) {
        const queue = await NotificationQueue.initializeQueue();
        const campaignId = randomUUID();
        const expiresAt = Date.now() + NOTIFICATION_JOB_TTL_SECONDS * 1000;
        // One token per job; retrying a failed token never replays the entire campaign.
        const jobs = await queue.addBulk(tokens.map((token, index) => ({
            name: NOTIFICATION_JOB_NAME,
            data: { channel: 'push', token, message, reference: `${campaignId}-${index}`, expiresAt },
            opts: { jobId: `${campaignId}-${index}` }
        })));
        return { campaign_id: campaignId, queued_count: jobs.length };
    },

    async closeQueue() {
        const pending = queuePromise;
        queuePromise = null;
        if (pending) await (await pending).close();
    }
};

export default NotificationQueue;
