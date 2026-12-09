import ApiResponseUtils from '../../../shared/utils/api-response.utils.js';

function validateCreateMasterImageFiles(files) {
    if (!files.length) throw ApiResponseUtils.createApiError('Please upload at least one image.', 400);
}

function requireImageId(imageId) {
    if (!imageId) throw ApiResponseUtils.createApiError('Image ID is required.', 400);
}

export default { validateCreateMasterImageFiles, requireImageId };
