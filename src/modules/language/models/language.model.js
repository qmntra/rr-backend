import mongoose from 'mongoose';

const languageSchema = new mongoose.Schema(
    {
        title: { type: String, required: true, trim: true, lowercase: true, unique: true, index: true },
        status: { type: Boolean, default: true }
    },
    { timestamps: true }
);

export default mongoose.model('Language', languageSchema);
