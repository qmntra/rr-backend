import path, { dirname as getDirname } from 'path';
import { fileURLToPath } from 'url';

import FileUtils from '../../../shared/utils/file.utils.js';
import AdminListPaginationUtils from '../../../shared/utils/admin-list-pagination.js';
import ApiResponseUtils from '../../../shared/utils/api-response.utils.js';

import { MasterImage } from '../../../shared/models/index.js';

import MasterImageValidator from '../validators/master-image.validator.js';

const __dirname = getDirname(fileURLToPath(import.meta.url));

const MasterImageService = {

    //! Public
    async getMasterImages({ filters }) {
        const pageData = await AdminListPaginationUtils.paginateAdminQuery(MasterImage.find().sort({ createdAt: -1 }), filters);
        const { result } = pageData;
        return { status: true, message: 'Images fetched successfully.', result, ...(pageData.pagination ? { pagination: pageData.pagination } : {}) };
    },

    //! Admin
    async createMasterImage({ uploadedFiles }) {
        const files = Array.isArray(uploadedFiles?.image) ? uploadedFiles.image : [];
        MasterImageValidator.validateCreateMasterImageFiles(files);
        const result = await MasterImage.insertMany(files.map((file) => ({ image: `uploads/master/images/${file.filename}` })));
        return { status: true, message: 'Images uploaded successfully.', result };
    },

    async deleteMasterImage({ filters }) {
        const { imageId } = filters;
        MasterImageValidator.requireImageId(imageId);
        const existingImage = await MasterImage.findById(imageId);
        if (!existingImage) throw ApiResponseUtils.createApiError('Image not found.', 404);
        if (existingImage.image) {
            const imagePath = path.join(__dirname, `../../../${existingImage.image}`);
            FileUtils.removeFileIfExists(imagePath);
        }
        const result = await MasterImage.findByIdAndDelete(imageId);
        return { status: true, message: 'Image deleted successfully.', result };
    }
};

export default MasterImageService;
