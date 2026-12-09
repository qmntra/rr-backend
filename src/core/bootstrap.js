import { NOTIFICATION_WORKER_ENABLED } from '../config/env.config.js';
import { connectRedis, disconnectRedis } from '../config/redis.config.js';

import NotificationQueue from '../modules/notification/jobs/notification.queue.js';
import NotificationWorker from '../modules/notification/jobs/notification.worker.js';

import DatabaseCleanupJob from '../jobs/db-cleanup.job.js';
import ExchangeRateJob from '../jobs/exchange-rate.job.js';
import PlatformSettingsRefreshJob from '../jobs/platform-settings-refresh.job.js';

const initializeApplication = async () => {
    const jobStops = [];
    const stopJobs = async () => {
        const results = await Promise.allSettled(jobStops.map((stop) => stop()));
        if (results.some((result) => result.status === 'rejected')) console.error('[Jobs] Shutdown cleanup failed.');
    };
    const closeNotificationConnections = async () => {
        try { await NotificationWorker.closeWorker(); }
        finally {
            try { await NotificationQueue.closeQueue(); }
            finally { await disconnectRedis(); }
        }
    };

    try {
        await connectRedis();
        await NotificationQueue.initializeQueue();
        if (NOTIFICATION_WORKER_ENABLED) await NotificationWorker.startWorker();
        jobStops.push(ExchangeRateJob.startExchangeRateJob());
        jobStops.push(PlatformSettingsRefreshJob.startPlatformSettingsRefreshJob());
        jobStops.push(DatabaseCleanupJob.startDatabaseCleanupJob());
        return async () => {
            try { await stopJobs(); }
            finally { await closeNotificationConnections(); }
        };
    } catch (error) {
        await stopJobs();
        try { await closeNotificationConnections(); }
        catch { console.error('[Notification] Startup cleanup failed.'); }
        throw error;
    }
};

export default { initializeApplication };
