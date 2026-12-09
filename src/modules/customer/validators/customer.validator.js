import ApiResponseUtils from '../../../shared/utils/api-response.utils.js';

function validateGetAdminAudiencePage(page) {
    if (page !== null && (!Number.isInteger(page) || page < 1)) throw ApiResponseUtils.createApiError('Invalid page number.', 400);
}

function validateGetAdminAudienceFilters(filters, limit) {
    if (filters?.limit !== undefined && (!Number.isInteger(limit) || limit < 1 || limit > 100))
        throw ApiResponseUtils.createApiError('Invalid page size.', 400);
}

function validateGetAdminAudienceLogin(login, loginCount) {
    if (login && loginCount === null) throw ApiResponseUtils.createApiError('Invalid login count filter.', 400);
}

function validateGetAdminAudienceRechargeCount(rechargeCount, rechargeCountMatch) {
    if (rechargeCount && rechargeCountMatch === null) throw ApiResponseUtils.createApiError('Invalid recharge count filter.', 400);
}

function validateGetAdminAudienceAmountMode(amountMode) {
    if (amountMode && !['total', 'latest', 'any'].includes(amountMode)) throw ApiResponseUtils.createApiError('Invalid recharge amount mode.', 400);
}

function validateGetAdminAudienceAmount(amount, amountMatch) {
    if (amount && !amountMatch) throw ApiResponseUtils.createApiError('Invalid recharge amount filter.', 400);
}

function validateGetAdminAudienceWallet(wallet, walletExpr) {
    if (wallet && !walletExpr('$wallet_balance', wallet)) throw ApiResponseUtils.createApiError('Invalid wallet filter.', 400);
}

function validateGetAdminAudienceRegion(region) {
    if (region && !['INR', 'USD'].includes(region)) throw ApiResponseUtils.createApiError('Invalid customer location filter.', 400);
}

function validateGetAdminAudienceStatus(status) {
    if (status && !['active', 'blocked'].includes(status)) throw ApiResponseUtils.createApiError('Invalid customer status filter.', 400);
}

function requireCustomerId(customerId) {
    if (!customerId) throw ApiResponseUtils.createApiError('Customer ID is required', 400);
}

export default {
    validateGetAdminAudiencePage,
    validateGetAdminAudienceFilters,
    validateGetAdminAudienceLogin,
    validateGetAdminAudienceRechargeCount,
    validateGetAdminAudienceAmountMode,
    validateGetAdminAudienceAmount,
    validateGetAdminAudienceWallet,
    validateGetAdminAudienceRegion,
    validateGetAdminAudienceStatus,
    requireCustomerId
};
