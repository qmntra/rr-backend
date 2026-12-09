import ApiResponseUtils from '../../../shared/utils/api-response.utils.js';

import { AddressBook } from '../../../shared/models/index.js';

import AddressBookValidator from '../validators/address-book.validator.js';

const AddressBookService = {

    //! Customer
    async getAddressBook({ requestUser }) {
        const customerId = requestUser._id;
        const result = await AddressBook.find({ customerId }).sort({ createdAt: -1 });
        if (!result) throw ApiResponseUtils.createApiError('Address book not found', 404);

        return { status: true, message: 'Address book fetched successfully.', result };
    },

    async getActiveAddressBook({ requestUser }) {
        const customerId = requestUser._id;

        const result = await AddressBook.findOne({ customerId, status: true });
        if (!result) throw ApiResponseUtils.createApiError('No active address book found', 404);

        return { status: true, message: 'Active address book fetched successfully.', result };
    },

    async createAddressBook({ requestUser, payload }) {
        const customerId = requestUser._id;

        const { full_name, phone_number, alternate_phone_number, state, city, pincode, house_number_or_building_name, landmark } = payload;
        const required_field = ['full_name', 'phone_number', 'state', 'city', 'pincode', 'house_number_or_building_name', 'landmark'];
        const missing_field = required_field.filter((field) => !payload[field]);
        AddressBookValidator.validateCreateAddressBookRequiredFields(missing_field);

        //* Set existing address books for this customer to status: false
        await AddressBook.updateMany({ customerId, status: true }, { $set: { status: false } });

        const result = await new AddressBook({ customerId, full_name, phone_number, alternate_phone_number, state, city, pincode, house_number_or_building_name, landmark }).save();

        return { status: true, message: 'Address book created successfully.', result };
    },

    async updateAddressBook({ filters, payload }) {
        const { addressbookId } = filters;
        AddressBookValidator.requireAddressbookId(addressbookId);

        const { full_name, phone_number, alternate_phone_number, state, city, pincode, house_number_or_building_name, landmark } = payload;
        const required_field = ['full_name', 'phone_number', 'state', 'city', 'pincode', 'house_number_or_building_name', 'landmark'];
        const missing_field = required_field.filter((field) => !payload[field]);
        AddressBookValidator.validateUpdateAddressBookRequiredFields(missing_field);

        const result = await AddressBook.findByIdAndUpdate(
            addressbookId,
            { full_name, phone_number, alternate_phone_number, state, city, pincode, house_number_or_building_name, landmark },
            { new: true }
        );
        if (!result) throw ApiResponseUtils.createApiError('Address book not found', 404);

        return { status: true, message: 'Address book updated successfully', result };
    },

    async deleteAddressBook({ filters }) {
        const { addressbookId } = filters;
        AddressBookValidator.requireAddressbookId(addressbookId);

        const result = await AddressBook.findByIdAndDelete(addressbookId);
        if (!result) throw ApiResponseUtils.createApiError('Address book not found', 404);

        return { status: true, message: 'Address book deleted successfully', result };
    },

    async selectAddressBook({ requestUser, filters }) {
        const customerId = requestUser._id;

        const { addressbookId } = filters;
        AddressBookValidator.requireAddressbookId(addressbookId);

        const result = await AddressBook.findOne({ _id: addressbookId, customerId });
        if (!result) throw ApiResponseUtils.createApiError('Address book not found', 404);

        await AddressBook.updateMany({ customerId, _id: { $ne: addressbookId } }, { $set: { status: false } });

        result.status = true;
        await result.save();

        return { status: true, message: 'Address book marked as active', result };
    }
};

export default AddressBookService;
