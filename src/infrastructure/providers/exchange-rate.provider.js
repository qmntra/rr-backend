import axios from 'axios';

import { EXCHANGE_RATE_API_URL } from '../../config/env.config.js';

import CommonUtils from '../../shared/utils/common.utils.js';

// External provider adapter: this file only talks to the exchange-rate API.
const fetchExchangeRate = async ({ base, symbol }) => {
    const { data } = await axios.get(EXCHANGE_RATE_API_URL, {
        params: { base, symbols: symbol },
        timeout: 10000
    });

    const rate = data?.rates?.[symbol];
    if (!Number.isFinite(Number(rate)) || Number(rate) <= 0) {
        throw new Error(`Rate not found for ${base}->${symbol}`);
    }

    return { rate: CommonUtils.round2(rate), date: data?.date || null };
};

const ExchangeRateProvider = { fetchExchangeRate };

export default ExchangeRateProvider;
