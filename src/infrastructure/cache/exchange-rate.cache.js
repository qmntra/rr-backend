import { REDIS_EXCHANGE_RATE_TTL_SECONDS } from '../../config/env.config.js';
import RedisCacheService from './redis-cache.service.js';
import ExchangeRateProvider from '../providers/exchange-rate.provider.js';

const cacheKey = 'exchange-rates:usd-inr';
const emptyRates = () => ({ usd_to_inr: null, inr_to_usd: null, source: 'frankfurter', rate_date: null, updated_at: null });
const validRates = rates => rates && Number.isFinite(rates.usd_to_inr) && rates.usd_to_inr > 0 && Number.isFinite(rates.inr_to_usd) && rates.inr_to_usd > 0 && typeof rates.updated_at === 'string' && Number.isFinite(Date.parse(rates.updated_at));
let cachedExchangeRates = emptyRates();
let refreshPromise;

const getLocalExchangeRates = () => ({ ...cachedExchangeRates, updated_at: cachedExchangeRates.updated_at ? new Date(cachedExchangeRates.updated_at) : null });

const refreshRates = async () => {
    const [usdToInr, inrToUsd] = await Promise.all([
        ExchangeRateProvider.fetchExchangeRate({ base: 'USD', symbol: 'INR' }),
        ExchangeRateProvider.fetchExchangeRate({ base: 'INR', symbol: 'USD' })
    ]);
    const rates = { usd_to_inr: usdToInr.rate, inr_to_usd: inrToUsd.rate, source: 'frankfurter', rate_date: usdToInr.date || inrToUsd.date || null, updated_at: new Date().toISOString() };
    if (!validRates(rates)) throw new Error('Exchange-rate provider returned invalid rates.');
    cachedExchangeRates = rates;
    await RedisCacheService.set(cacheKey, rates, REDIS_EXCHANGE_RATE_TTL_SECONDS);
    return getLocalExchangeRates();
};

const loadExchangeRatesCache = () => {
    if (!refreshPromise) refreshPromise = refreshRates().finally(() => { refreshPromise = null; });
    return refreshPromise;
};

const getCachedExchangeRates = async () => {
    const rates = await RedisCacheService.get(cacheKey);
    if (validRates(rates)) {
        cachedExchangeRates = { ...rates };
        return getLocalExchangeRates();
    }

    const age = Date.now() - Date.parse(cachedExchangeRates.updated_at);
    if (validRates(cachedExchangeRates) && age < REDIS_EXCHANGE_RATE_TTL_SECONDS * 1000) {
        const remainingTtl = Math.max(1, Math.ceil(REDIS_EXCHANGE_RATE_TTL_SECONDS - age / 1000));
        await RedisCacheService.set(cacheKey, cachedExchangeRates, remainingTtl);
    }
    // Keep the last known rates even after expiry/cache failure, matching K-API.
    // Reads never call the provider; scheduled/manual refresh owns new rates.
    return getLocalExchangeRates();
};

export default { loadExchangeRatesCache, getCachedExchangeRates };
