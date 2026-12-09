import ApiResponseUtils from '../../../shared/utils/api-response.utils.js';

function validateCreateRechargePlanNormalizedCurrency(normalizedCurrency) {
    if (!['INR', 'USD'].includes(normalizedCurrency)) throw ApiResponseUtils.createApiError('Invalid currency. Allowed values are INR or USD.', 400);
}

function requireAmount(amount) {
    if (!amount) throw ApiResponseUtils.createApiError('Amount is required', 400);
}

function requireRechargePlanId(rechargePlanId) {
    if (!rechargePlanId) throw ApiResponseUtils.createApiError('Recharge plan ID is required', 400);
}

export default { validateCreateRechargePlanNormalizedCurrency, requireAmount, requireRechargePlanId };
