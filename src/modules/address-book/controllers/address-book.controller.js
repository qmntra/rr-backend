import ApiResponseUtils from '../../../shared/utils/api-response.utils.js';

import AddressBookService from '../services/address-book.service.js';

const addressBookController = {

    //! Customer
    async getAddressBook(req, res) {
        try {
            const outcome = await AddressBookService.getAddressBook({ requestUser: req.user });
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    },

    async getActiveAddressBook(req, res) {
        try {
            const outcome = await AddressBookService.getActiveAddressBook({ requestUser: req.user });
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    },

    async createAddressBook(req, res) {
        try {
            const outcome = await AddressBookService.createAddressBook({ requestUser: req.user, payload: req.body });
            return ApiResponseUtils.sendResult(res, 201, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    },

    async updateAddressBook(req, res) {
        try {
            const outcome = await AddressBookService.updateAddressBook({ filters: req.query, payload: req.body });
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    },

    async deleteAddressBook(req, res) {
        try {
            const outcome = await AddressBookService.deleteAddressBook({ filters: req.query });
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    },

    async selectAddressBook(req, res) {
        try {
            const outcome = await AddressBookService.selectAddressBook({ requestUser: req.user, filters: req.query });
            return ApiResponseUtils.sendResult(res, 200, outcome, null);
        } catch (error) {
            return ApiResponseUtils.sendControllerError(res, error);
        }
    }
};

export default addressBookController;
