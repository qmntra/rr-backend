import ApiResponseUtils from '../../../shared/utils/api-response.utils.js';
import ListPaginationUtils from '../../../shared/utils/list-pagination.js';

import { WelcomeMessage } from '../../../shared/models/index.js';

import WelcomeMessageValidator from '../validators/welcome-message.validator.js';

const WelcomeMessageService = {

    //! Consultant
    async getWelcomeMessages({ requestUser, filters }) {
        const id = requestUser._id;
        const pageData = await ListPaginationUtils.paginateQuery(WelcomeMessage.find({ consultantId: id, status: false }), filters, { createdAt: -1, _id: -1 });
        const { result } = pageData;
        if (!result) throw ApiResponseUtils.createApiError('Welcome message not found.', 404);

        return { status: true, message: 'Welcome message fetched successfully', ...pageData };
    },

    async getActiveWelcomeMessage({ requestUser }) {
        const id = requestUser._id;

        const result = await WelcomeMessage.findOne({ consultantId: id, status: true });
        if (!result) throw ApiResponseUtils.createApiError('No active welcome message not found.', 404);

        return { status: true, message: 'Active welcome message fetched successfully', result };
    },

    async createWelcomeMessage({ requestUser, payload }) {
        const id = requestUser._id;

        const { title } = payload;
        const required_field = ['title'];
        const missing_field = required_field.filter((field) => !payload[field]);
        WelcomeMessageValidator.validateCreateWelcomeMessageRequiredFields(missing_field);

        //* Set existing welcome messages for this Consultant to status: false
        await WelcomeMessage.updateMany({ consultantId: id, status: true }, { $set: { status: false } });

        const result = await new WelcomeMessage({ title, consultantId: id }).save();

        return { status: true, message: 'Welcome message created successfully', result };
    },

    async updateWelcomeMessage({ filters, payload }) {
        const { welcomemessageId } = filters;
        WelcomeMessageValidator.requireWelcomemessageId(welcomemessageId);

        const { title } = payload;
        const required_field = ['title'];
        const missing_field = required_field.filter((field) => !payload[field]);
        WelcomeMessageValidator.validateUpdateWelcomeMessageRequiredFields(missing_field);

        const result = await WelcomeMessage.findByIdAndUpdate(welcomemessageId, { title }, { new: true });
        if (!result) throw ApiResponseUtils.createApiError('Welcome message not found.', 404);

        return { status: true, message: 'Welcome message updated successfully', result };
    },

    async deleteWelcomeMessage({ filters }) {
        const { welcomemessageId } = filters;
        WelcomeMessageValidator.requireWelcomemessageId(welcomemessageId);

        const result = await WelcomeMessage.findByIdAndDelete(welcomemessageId);
        if (!result) throw ApiResponseUtils.createApiError('Welcome message not found.', 404);

        return { status: true, message: 'Welcome message deleted successfully', result };
    },

    async selectWelcomeMessage({ requestUser, filters }) {
        const id = requestUser._id;

        const { welcomemessageId } = filters;
        WelcomeMessageValidator.requireWelcomemessageId(welcomemessageId);

        const result = await WelcomeMessage.findOne({ _id: welcomemessageId, consultantId: id });
        if (!result) throw ApiResponseUtils.createApiError('Welcome message not found.', 404);

        await WelcomeMessage.updateMany({ consultantId: id, _id: { $ne: welcomemessageId } }, { $set: { status: false } });

        result.status = true;
        await result.save();

        return { status: true, message: 'Welcome message marked as active', result };
    }
};

export default WelcomeMessageService;
