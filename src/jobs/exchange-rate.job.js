import ExchangeRateCache from '../infrastructure/cache/exchange-rate.cache.js';

import SchedulerService from '../infrastructure/scheduling/scheduler.service.js';

const refreshExchangeRates = () => ExchangeRateCache.loadExchangeRatesCache();

const startExchangeRateJob = () => SchedulerService.startScheduledJob({
    name: 'exchange-rate-refresh',
    task: refreshExchangeRates,
    initialTask: async () => {
        const rates = await ExchangeRateCache.getCachedExchangeRates();
        if (!rates.usd_to_inr || !rates.inr_to_usd) await ExchangeRateCache.loadExchangeRatesCache();
    }
});

export default { startExchangeRateJob };
