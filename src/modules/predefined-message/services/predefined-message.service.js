import AdminListPaginationUtils from '../../../shared/utils/admin-list-pagination.js';
import ApiResponseUtils from '../../../shared/utils/api-response.utils.js';

import { PredefinedMessage } from '../../../shared/models/index.js';

import PredefinedMessageValidator from '../validators/predefined-message.validator.js';

const PredefinedMessageService = {

    //! Public
    async getConsultantPredefinedMessages() {
        const result = await PredefinedMessage.find({ type: 'consultant', status: true }).sort({ createdAt: -1 });
        return { status: true, message: 'Predefined message fetched successfully.', result };
    },

    async getPredefinedMessages({ filters }) {
        const pageData = await AdminListPaginationUtils.paginateAdminQuery(PredefinedMessage.find({ status: true }).sort({ createdAt: -1 }), filters);
        const { result } = pageData;
        return {
            status: true,
            message: 'Predefined message fetched successfully.',
            result,
            ...(pageData.pagination ? { pagination: pageData.pagination } : {})
        };
    },

    async getPredefinedMessageDetails({ filters }) {
        const { messageId } = filters;
        const result = await PredefinedMessage.findById(messageId);
        return { status: true, message: 'Predefined message fetched successfully.', result };
    },

    //! Admin
    async createPredefinedMessage({ payload }) {
        const { message, type } = payload;
        const required_field = ['message', 'type'];
        const missing_field = required_field.filter((field) => !payload[field]);
        PredefinedMessageValidator.validateCreatePredefinedMessageRequiredFields(missing_field);
        const result = await new PredefinedMessage({ message, type }).save();
        return { status: true, message: 'Predefined message created successfully', result };
    },

    async updatePredefinedMessage({ filters, payload }) {
        const { messageId } = filters;
        const { message, type } = payload;
        PredefinedMessageValidator.requireMessageId(messageId);
        const existingPredefinedMessage = await PredefinedMessage.findById(messageId);
        existingPredefinedMessage.message = message || existingPredefinedMessage.message;
        existingPredefinedMessage.type = type || existingPredefinedMessage.type;
        const result = await existingPredefinedMessage.save();
        return { status: true, message: 'Predefined message updated successfully', result };
    },

    async deletePredefinedMessage({ filters }) {
        const { messageId } = filters;
        PredefinedMessageValidator.requireMessageId(messageId);
        const result = await PredefinedMessage.findByIdAndDelete(messageId);
        if (!result) throw ApiResponseUtils.createApiError('Predefined message not found.', 404);
        return { status: true, message: 'Predefined message deleted successfully', result };
    }
};

export default PredefinedMessageService;
