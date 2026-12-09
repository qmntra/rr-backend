import { fileURLToPath } from 'url';
import { dirname as getDirname } from 'path';
import fs from 'fs';
import path from 'path';

import multer from 'multer';

const __dirname = getDirname(fileURLToPath(import.meta.url));

/**
 * Creates a dynamic multer uploader for image files.
 * @param {string} folderName - Folder inside `/uploads` to save images.
 * @returns multer middleware
 */

const imageUploader = (folderName, options = { overwrite: true }) => {
    const uploadPath = path.join(__dirname, `../../../uploads/${folderName}`);

    // Ensure the upload folder exists
    if (!fs.existsSync(uploadPath)) {
        fs.mkdirSync(uploadPath, { recursive: true });
    }

    const storage = multer.diskStorage({
        destination: function (req, file, cb) {
            cb(null, uploadPath);
        },
        filename: function (req, file, cb) {
            // const ext = path.extname(file.originalname);
            // const fileName = `${Date.now()}-${Math.round(Math.random() * 1e9)}${ext}`;
            // cb(null, fileName);

            const ext = path.extname(file.originalname);

            //* Possible keys
            const possibleKeys = ['title', 'name', 'rashi_name', 'gift_title', 'product_name', 'heading'];
            let rawName = possibleKeys.find((key) => req.body[key]) ? req.body[possibleKeys.find((key) => req.body[key])] : null; //* Check which key is present
            let baseName = rawName ? rawName.trim().toLowerCase().replace(/\s+/g, '-') : 'file';

            let suffix = '';
            if (file.fieldname === 'id_proof') suffix = '-id-proof';
            if (file.fieldname === 'achievement_doc_one') suffix = '-achievement-doc-one';
            if (file.fieldname === 'achievement_doc_two') suffix = '-achievement-doc-two';

            let fileName = `${baseName}${suffix}${ext}`;
            let filePath = path.join(uploadPath, fileName);

            // let counter = 1;
            // while (fs.existsSync(filePath)) {
            //     fileName = `${baseName}${suffix}-${counter}${ext}`;
            //     filePath = path.join(uploadPath, fileName);
            //     counter++;
            // }
            if (fs.existsSync(filePath)) {
                if (options.overwrite === false) {
                    // 🚫 File already exists, don’t upload again
                    // return cb(new multer.MulterError("FILE_EXISTS", fileName));
                    return cb(null, fileName);
                } else {
                    // ✅ Add counter if overwrite = true
                    let counter = 1;
                    while (fs.existsSync(filePath)) {
                        fileName = `${baseName}${suffix}-${counter}${ext}`;
                        filePath = path.join(uploadPath, fileName);
                        counter++;
                    }
                }
            }

            cb(null, fileName);
        }
    });

    const fileFilter = function (req, file, cb) {
        const allowedTypes = options.allowedTypes || /jpeg|jpg|png|webp|gif|pdf|mp4|mov|avi|mkv/;
        const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
        const mimetype = allowedTypes.test(file.mimetype);
        if (mimetype && extname) return cb(null, true);
        // cb(new Error("Only image and PDF files are allowed"));
        else cb(new multer.MulterError('Only image and PDF files are allowed'));
    };

    return multer({
        storage,
        fileFilter,
        limits: { fileSize: 100 * 1024 * 1024 }
    });
};

export default { imageUploader };
