import ApiResponseUtils from '../../../shared/utils/api-response.utils.js';

function validateCreateAddressBookRequiredFields(missing_field) {
    if (missing_field.length > 0) throw ApiResponseUtils.createApiError(`Please provide : ${missing_field.join(', ')}.`, 400);
}

function requireAddressbookId(addressbookId) {
    if (!addressbookId) throw ApiResponseUtils.createApiError('Address book id is required', 400);
}

function validateUpdateAddressBookRequiredFields(missing_field) {
    if (missing_field.length > 0) throw ApiResponseUtils.createApiError(`Please provide address book detail : ${missing_field.join(', ')}.`, 400);
}

export default { validateCreateAddressBookRequiredFields, requireAddressbookId, validateUpdateAddressBookRequiredFields };
