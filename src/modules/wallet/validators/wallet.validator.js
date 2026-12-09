import ApiResponseUtils from '../../../shared/utils/api-response.utils.js';

function requireCustomerId(customerId) {
    if (!customerId) throw ApiResponseUtils.createApiError('Customer ID is required', 400);
}

function requireConsultantId(consultantId) {
    if (!consultantId) throw ApiResponseUtils.createApiError('Consultant ID is required', 400);
}

function validateAdjustCustomerWalletCustomerId(customerId, amount, transaction_type) {
    if (!customerId || !amount || !transaction_type) throw ApiResponseUtils.createApiError('customerId, amount, transaction type are required.', 400);
}

function validateAdjustCustomerWalletAmount(amount) {
    if (isNaN(amount) || amount <= 0) throw ApiResponseUtils.createApiError('Invalid amount.', 400);
}

function validateAdjustCustomerWalletTransactionType(transaction_type) {
    if (!['credit', 'debit'].includes(transaction_type)) throw ApiResponseUtils.createApiError('Invalid transaction type.', 400);
}

export default {
    requireCustomerId,
    requireConsultantId,
    validateAdjustCustomerWalletCustomerId,
    validateAdjustCustomerWalletAmount,
    validateAdjustCustomerWalletTransactionType
};
