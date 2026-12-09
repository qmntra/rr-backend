import mongoose from 'mongoose';

import { PROJECT_NAME } from '../../../config/env.config.js';

const announcementSchema = new mongoose.Schema(
    {
        title: { type: String, required: true, trim: true, lowercase: true, unique: true, index: true },
        description: { type: String, required: true, trim: true },
        image: { type: String, trim: true },
        author: { type: String, default: PROJECT_NAME, trim: true }
    },
    { timestamps: true }
);

export default mongoose.model('Announcement', announcementSchema);
