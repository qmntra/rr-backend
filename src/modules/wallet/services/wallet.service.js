import AdminListPaginationUtils from '../../../shared/utils/admin-list-pagination.js';
import ApiResponseUtils from '../../../shared/utils/api-response.utils.js';
import ListPaginationUtils from '../../../shared/utils/list-pagination.js';

import { ConsultantWallet, Customer, CustomerWallet } from '../../../shared/models/index.js';

import WalletValidator from '../validators/wallet.validator.js';

const WalletService = {

    //! Admin
    async getCustomerWalletLedgerForAdmin({ filters }) {
        const { customerId } = filters;
        WalletValidator.requireCustomerId(customerId);
        const pageData = await AdminListPaginationUtils.paginateAdminQuery(CustomerWallet.find({ customerId }).sort({ createdAt: -1 }).lean(), filters);
        const { result } = pageData;
        return {
            status: true,
            message: 'Customer wallet ledger fetched successfully',
            result,
            ...(pageData.pagination ? { pagination: pageData.pagination } : {})
        };
    },

    async getConsultantWalletLedgerForAdmin({ filters }) {
        const { consultantId } = filters;
        WalletValidator.requireConsultantId(consultantId);
        const pageData = await AdminListPaginationUtils.paginateAdminQuery(ConsultantWallet.find({ consultantId }).sort({ createdAt: -1 }).lean(), filters);
        const { result } = pageData;
        return {
            status: true,
            message: 'Consultant wallet ledger fetched successfully',
            result,
            ...(pageData.pagination ? { pagination: pageData.pagination } : {})
        };
    },

    async adjustCustomerWallet({ payload }) {
        const { customerId, amount, transaction_type, remarks } = payload;

        WalletValidator.validateAdjustCustomerWalletCustomerId(customerId, amount, transaction_type);
        WalletValidator.validateAdjustCustomerWalletAmount(amount);
        WalletValidator.validateAdjustCustomerWalletTransactionType(transaction_type);

        const customer = await Customer.findById(customerId);
        if (!customer) throw ApiResponseUtils.createApiError('Customer not found.', 404);

        const currentBalance = Number(customer.wallet_balance) || 0;

        if (transaction_type === 'debit' && currentBalance < amount) throw ApiResponseUtils.createApiError('Insufficient wallet balance.', 400);

        const updatedBalance = transaction_type === 'credit' ? currentBalance + Number(amount) : currentBalance - Number(amount);
        customer.wallet_balance = Number(updatedBalance.toFixed(2));

        await customer.save();
        await CustomerWallet.create({
            customerId: customer._id,
            currency: customer.wallet_currency || 'INR',
            source: 'admin',
            transaction_type,
            amount,
            wallet_balance: customer.wallet_balance,
            remarks: remarks || 'Manual wallet update by admin'
        });

        return { status: true, message: `Wallet ${transaction_type}ed successfully.`, wallet_balance: customer?.wallet_balance };
    },

    //! Customer
    async getCustomerWalletLedger({ requestUser, filters }) {
        const customerId = requestUser._id;
        WalletValidator.requireCustomerId(customerId);
        const pageData = await ListPaginationUtils.paginateQuery(CustomerWallet.find({ customerId }).sort({ createdAt: -1 }).lean(), filters, { createdAt: -1, _id: -1 });
        const { result } = pageData;
        return { status: true, message: 'Customer wallet ledger fetched successfully', ...pageData };
    },

    //! Consultant
    async getConsultantWalletLedger({ requestUser, filters }) {
        const consultantId = requestUser._id;
        WalletValidator.requireConsultantId(consultantId);
        const pageData = await ListPaginationUtils.paginateQuery(ConsultantWallet.find({ consultantId }).sort({ createdAt: -1 }).lean(), filters, { createdAt: -1, _id: -1 });
        const { result } = pageData;
        return { status: true, message: 'Consultant wallet ledger fetched successfully', ...pageData };
    }
};

export default WalletService;
