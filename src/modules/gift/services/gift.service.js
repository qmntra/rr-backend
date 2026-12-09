import path, { dirname as getDirname } from 'path';
import { fileURLToPath } from 'url';

import FileUtils from '../../../shared/utils/file.utils.js';
import AdminListPaginationUtils from '../../../shared/utils/admin-list-pagination.js';
import ApiResponseUtils from '../../../shared/utils/api-response.utils.js';

import { Gift } from '../../../shared/models/index.js';

import GiftValidator from '../validators/gift.validator.js';

const __dirname = getDirname(fileURLToPath(import.meta.url));

const GiftService = {

    //! Public
    async getGifts({ filters }) {
        const pageData = await AdminListPaginationUtils.paginateAdminQuery(Gift.find(), filters);
        const { result } = pageData;
        return { status: true, message: 'Gifts fetched successfully', result, ...(pageData.pagination ? { pagination: pageData.pagination } : {}) };
    },

    //! Admin
    async createGift({ payload, uploadedFiles }) {
        const { title, price } = payload;
        const required_field = ['title', 'price'];
        const missing_field = required_field.filter((field) => !payload[field]);
        GiftValidator.validateCreateGiftRequiredFields(missing_field);
        const getFilePath = (field) =>
            uploadedFiles && uploadedFiles[field] && uploadedFiles[field][0] ? `uploads/master/gifts/${uploadedFiles[field][0].filename}` : '';
        const getFilePaths = (field) =>
            uploadedFiles && uploadedFiles[field] ? uploadedFiles[field].map((file) => `uploads/master/gifts/${file.filename}`) : [];
        const newGift = new Gift({ title, price, image: getFilePath('image') });
        const result = await newGift.save();
        return { status: true, message: 'Gift created successfully', result };
    },

    async updateGift({ filters, payload, uploadedFiles }) {
        const { giftId } = filters;
        GiftValidator.requireGiftId(giftId);
        const existingGift = await Gift.findById(giftId);
        if (!existingGift) throw ApiResponseUtils.createApiError('Gift not found', 404);
        const { title, price } = payload;
        const getFilePath = (field) =>
            uploadedFiles && uploadedFiles[field] && uploadedFiles[field][0] ? `uploads/master/gifts/${uploadedFiles[field][0].filename}` : '';
        const getFilePaths = (field) =>
            uploadedFiles && uploadedFiles[field] ? uploadedFiles[field].map((file) => `uploads/master/gifts/${file.filename}`) : [];
        existingGift.title = title || existingGift.title;
        existingGift.price = price || existingGift.price;
        const newImagePath = getFilePath('image');
        if (newImagePath) {
            if (existingGift.image) {
                const oldImagePath = path.join(__dirname, `../../../${existingGift.image}`);
                FileUtils.removeFileIfExists(oldImagePath);
            }
            existingGift.image = newImagePath;
        }
        const result = await existingGift.save();
        return { status: true, message: 'Gift updated successfully', result };
    },

    async deleteGift({ filters }) {
        const { giftId } = filters;
        GiftValidator.requireGiftId(giftId);
        const existingGift = await Gift.findById(giftId);
        if (!existingGift) throw ApiResponseUtils.createApiError('Gift not found', 404);
        if (existingGift.image) {
            const imagePath = path.join(__dirname, `../../../${existingGift.image}`);
            FileUtils.removeFileIfExists(imagePath);
        }
        const result = await Gift.findByIdAndDelete(giftId);
        return { status: true, message: 'Gift deleted successfully', result };
    },

    async changeGiftStatus({ filters }) {
        const { giftId } = filters;
        GiftValidator.requireGiftId(giftId);
        const existingGift = await Gift.findById(giftId);
        if (!existingGift) throw ApiResponseUtils.createApiError('Gift not found', 404);
        existingGift.status = !existingGift.status;
        const result = await existingGift.save();
        return { status: true, message: 'Gift status updated successfully', result };
    }
};

export default GiftService;
