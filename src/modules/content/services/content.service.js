import { StaticPage } from '../../../shared/models/index.js';

import ContentValidator from '../validators/content.validator.js';

const ContentService = {

    //! Public
    async getStaticPage({ filters }) {
        const { user_type, type } = filters;
        ContentValidator.validateGetStaticPageUserType(user_type, type);
        const result = await StaticPage.findOne({ user_type, type });
        return { status: true, message: `${type} fetched successfully.`, result };
    },

    //! Admin
    async manageStaticPage({ payload }) {
        const { description, user_type, type } = payload;
        ContentValidator.validateManageStaticPageDescription(description, user_type, type);
        const existingPage = await StaticPage.findOne({ user_type, type });
        if (existingPage) {
            existingPage.description = description;
            const result = await existingPage.save();
            if (type == 'About-Us') return { created: false, data: { status: true, message: `${type?.split('-')?.join(' ')} updated successfully.`, result } };
            return {
                created: false,
                data: { status: true, message: `${type?.split('-')?.join(' ')} updated for ${user_type?.toLowerCase()} successfully.`, result }
            };
        }
        const result = await new StaticPage({ description, user_type, type }).save();
        if (type == 'About-Us') return { created: true, data: { status: true, message: `${type?.split('-')?.join(' ')} created successfully.`, result } };
        return {
            created: true,
            data: { status: true, message: `${type?.split('-')?.join(' ')} created for ${user_type?.toLowerCase()} successfully.`, result }
        };
    }
};

export default ContentService;
