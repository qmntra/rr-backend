import { Router } from 'express';

import ApiResponseUtils from '../../shared/utils/api-response.utils.js';

import addressBookController from '../../modules/address-book/controllers/address-book.controller.js';

import authMiddleware from '../../shared/middlewares/auth.middleware.js';

//! Router declarations
const router = Router();
const customerRoute = Router();

//! Module health
router.get('/health', (req, res) => {
    ApiResponseUtils.sendResult(res, 200, { status: true, module: 'address-book', message: 'Address-book module is healthy.' }, null);
});

//! Customer
customerRoute.get('/', addressBookController.getAddressBook);
customerRoute.get('/active', addressBookController.getActiveAddressBook);
customerRoute.post('/', addressBookController.createAddressBook);
customerRoute.patch('/', addressBookController.updateAddressBook);
customerRoute.delete('/', addressBookController.deleteAddressBook);
customerRoute.patch('/select', addressBookController.selectAddressBook);

//! Route mounting
router.use(authMiddleware());
router.use(customerRoute);

export default router;
