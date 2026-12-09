import { REDIS_URL } from "./env.config.js";

// BullMQ owns these connections; the optional node-redis cache client stays separate.
export const getBullMqConnectionOptions = ({ worker = false } = {}) => {
    if (!REDIS_URL) throw new Error("REDIS_URL is required for BullMQ.");
    let url;
    try { url = new URL(REDIS_URL); } catch { throw new Error("REDIS_URL must be a valid Redis URL."); }
    if (!["redis:", "rediss:"].includes(url.protocol)) throw new Error("REDIS_URL must use redis:// or rediss://.");
    const database = Number(url.pathname.slice(1) || 0);
    if (!Number.isSafeInteger(database) || database < 0) throw new Error("REDIS_URL database must be a nonnegative integer.");
    return {
        host: url.hostname.replace(/^\[|\]$/g, ""),
        port: Number(url.port || 6379),
        username: url.username ? decodeURIComponent(url.username) : undefined,
        password: url.password ? decodeURIComponent(url.password) : undefined,
        db: database,
        ...(url.protocol === "rediss:" ? { tls: {} } : {}),
        connectTimeout: 5000,
        maxRetriesPerRequest: worker ? null : 1,
        enableOfflineQueue: worker
    };
};
