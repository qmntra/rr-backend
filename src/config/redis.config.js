import { createClient } from "redis";

import { REDIS_URL } from "./env.config.js";

// Cache operations fail quickly; BullMQ manages its own persistent worker connections.
export const redisClient = REDIS_URL ? createClient({
    url: REDIS_URL,
    disableOfflineQueue: true,
    socket: { connectTimeout: 3000, reconnectStrategy: retries => Math.min(250 * (retries + 1), 5000) }
}) : null;

if (redisClient) redisClient.on("error", error => console.error("[Redis cache]", error.code || error.name));

export const connectRedis = async () => {
    if (!redisClient) throw new Error("REDIS_URL is required. Configure the RR Redis Cloud connection.");
    if (redisClient.isReady) return true;
    if (redisClient.isOpen) throw new Error("Redis is reconnecting.");
    let timeout;
    try {
        await Promise.race([
            redisClient.connect(),
            new Promise((_, reject) => { timeout = setTimeout(() => reject(new Error("Redis cache connection timed out.")), 4000); })
        ]);
        return true;
    } catch (error) {
        if (redisClient.isOpen) redisClient.destroy();
        throw error;
    } finally {
        clearTimeout(timeout);
    }
};

export const disconnectRedis = async () => {
    if (!redisClient?.isOpen) return;
    // The cache holds no writes that need draining; don't hang shutdown on a reconnect.
    redisClient.destroy();
};

export const isRedisReady = () => Boolean(redisClient?.isReady);
export default redisClient;
