import { Router } from 'express';

import ApiResponseUtils from '../../shared/utils/api-response.utils.js';

import walletController from '../../modules/wallet/controllers/wallet.controller.js';

import authMiddleware from '../../shared/middlewares/auth.middleware.js';

//! Router declarations
const router = Router();
const adminRoute = Router();
const customerRoute = Router();
const consultantRoute = Router();

//! Module health
router.get('/health', (req, res) => {
    ApiResponseUtils.sendResult(res, 200, { status: true, module: 'wallet', message: 'Wallet module is healthy.' }, null);
});

//! Admin
adminRoute.get('/customer/ledger', walletController.getCustomerWalletLedgerForAdmin);
adminRoute.get('/consultant/ledger', walletController.getConsultantWalletLedgerForAdmin);
adminRoute.post('/customer/adjust', walletController.adjustCustomerWallet);

//! Customer
customerRoute.get('/customer', walletController.getCustomerWalletLedger);

//! Consultant
consultantRoute.get('/consultant', walletController.getConsultantWalletLedger);

//! Route mounting
router.use(authMiddleware());
router.use(adminRoute);
router.use(customerRoute);
router.use(consultantRoute);

export default router;
