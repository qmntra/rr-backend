import { connectRedis, disconnectRedis } from '../../../config/redis.config.js';

import NotificationQueue from './notification.queue.js';
import NotificationWorker from './notification.worker.js';

let stopping = false;
const stop = async code => {
    if (stopping) return;
    stopping = true;
    const timeout = setTimeout(() => process.exit(1), 30000);
    timeout.unref();
    try {
        try { await NotificationWorker.closeWorker(); }
        finally {
            try { await NotificationQueue.closeQueue(); }
            finally { await disconnectRedis(); }
        }
        clearTimeout(timeout);
        process.exit(code);
    } catch { process.exit(1); }
};

process.once('SIGINT', () => { void stop(0); });
process.once('SIGTERM', () => { void stop(0); });
try {
    await connectRedis();
    await NotificationQueue.initializeQueue();
    await NotificationWorker.startWorker();
    console.log('Notification worker ready.');
} catch (error) {
    console.error('Notification worker failed to start:', error.code || error.name);
    await stop(1);
}
