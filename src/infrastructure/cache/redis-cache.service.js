import { REDIS_DEFAULT_TTL_SECONDS, REDIS_PREFIX } from "../../config/env.config.js";
import redisClient, { isRedisReady } from "../../config/redis.config.js";

const buildCacheKey = key => `${REDIS_PREFIX}:cache:${String(key).replace(/^:+|:+$/g, "")}`;
const cacheFailure = error => console.warn("[Redis cache] Operation skipped:", error.code || error.name);

const RedisCacheService = {
    async get(key) {
        if (!isRedisReady()) return null;
        try {
            const value = await redisClient.withAbortSignal(AbortSignal.timeout(1000)).get(buildCacheKey(key));
            return value === null ? null : JSON.parse(value);
        } catch (error) {
            cacheFailure(error);
            return null;
        }
    },

    async set(key, value, ttlSeconds = REDIS_DEFAULT_TTL_SECONDS) {
        if (!isRedisReady()) return false;
        if (!Number.isSafeInteger(ttlSeconds) || ttlSeconds < 1) throw new Error("Redis cache TTL must be a positive integer.");
        try {
            await redisClient.withAbortSignal(AbortSignal.timeout(1000)).set(buildCacheKey(key), JSON.stringify(value), { EX: ttlSeconds });
            return true;
        } catch (error) {
            cacheFailure(error);
            return false;
        }
    },

    async delete(key) {
        if (!isRedisReady()) return false;
        try {
            await redisClient.withAbortSignal(AbortSignal.timeout(1000)).del(buildCacheKey(key));
            return true;
        } catch (error) {
            cacheFailure(error);
            return false;
        }
    },

    async exists(key) {
        if (!isRedisReady()) return false;
        try { return Boolean(await redisClient.withAbortSignal(AbortSignal.timeout(1000)).exists(buildCacheKey(key))); }
        catch (error) { cacheFailure(error); return false; }
    }
};

export default RedisCacheService;
