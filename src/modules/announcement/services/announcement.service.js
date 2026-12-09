import path, { dirname as getDirname } from 'path';
import { fileURLToPath } from 'url';

import FileUtils from '../../../shared/utils/file.utils.js';
import AdminListPaginationUtils from '../../../shared/utils/admin-list-pagination.js';
import ApiResponseUtils from '../../../shared/utils/api-response.utils.js';

import { Announcement } from '../../../shared/models/index.js';

import AnnouncementValidator from '../validators/announcement.validator.js';

const __dirname = getDirname(fileURLToPath(import.meta.url));

const AnnouncementService = {

    //! Public
    async getAnnouncements({ filters }) {
        const pageData = await AdminListPaginationUtils.paginateAdminQuery(Announcement.find().sort({ createdAt: -1 }), filters);
        const { result } = pageData;
        return { status: true, message: 'Announcements fetched successfully', result, ...(pageData.pagination ? { pagination: pageData.pagination } : {}) };
    },

    //! Admin
    async createAnnouncement({ payload, uploadedFiles }) {
        const { title, description, author } = payload;
        const required_field = ['title', 'description'];
        const missing_field = required_field.filter((field) => !payload[field]);
        AnnouncementValidator.validateCreateAnnouncementRequiredFields(missing_field);
        const getFilePath = (field) => (uploadedFiles?.[field]?.[0] ? `uploads/announcement/${uploadedFiles[field][0].filename}` : '');
        const result = await new Announcement({ title, description, image: getFilePath('image'), author }).save();
        return { status: true, message: 'Announcement created successfully', result };
    },

    async deleteAnnouncement({ filters }) {
        const { announcementId } = filters;
        AnnouncementValidator.requireAnnouncementId(announcementId);
        const existingAnnouncement = await Announcement.findById(announcementId);
        if (!existingAnnouncement) throw ApiResponseUtils.createApiError('Announcement not found', 404);
        if (existingAnnouncement.image) {
            const imagePath = path.join(__dirname, `../../../${existingAnnouncement.image}`);
            FileUtils.removeFileIfExists(imagePath);
        }
        const result = await Announcement.findByIdAndDelete(announcementId);
        if (!result) throw ApiResponseUtils.createApiError('Announcement not found.', 404);
        return { status: true, message: 'Announcement deleted successfully', result };
    }
};

export default AnnouncementService;
