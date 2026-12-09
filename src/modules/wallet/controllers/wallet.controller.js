import ApiResponseUtils from '../../../shared/utils/api-response.utils.js';

import WalletService from '../services/wallet.service.js';

const walletController = {

    //! Admin
    async getCustomerWalletLedgerForAdmin(req, res) {
        try {
            const outcome = await WalletService.getCustomerWalletLedgerForAdmin({ filters: req.query });
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    },

    async getConsultantWalletLedgerForAdmin(req, res) {
        try {
            const outcome = await WalletService.getConsultantWalletLedgerForAdmin({ filters: req.query });
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    },

    async adjustCustomerWallet(req, res) {
        try {
            const outcome = await WalletService.adjustCustomerWallet({ payload: req.body });
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    },

    //! Customer
    async getCustomerWalletLedger(req, res) {
        try {
            const outcome = await WalletService.getCustomerWalletLedger({ requestUser: req.user, filters: req.query });
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    },

    //! Consultant
    async getConsultantWalletLedger(req, res) {
        try {
            const outcome = await WalletService.getConsultantWalletLedger({ requestUser: req.user, filters: req.query });
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    }
};

export default walletController;
