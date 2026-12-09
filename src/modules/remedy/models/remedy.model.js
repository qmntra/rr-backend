import mongoose from 'mongoose';

const remediesSchema = new mongoose.Schema(
    {
        title: { type: String, required: true, trim: true, lowercase: true, unique: true, index: true },
        description: { type: String, trim: true },
        status: { type: Boolean, default: true }
    },
    { timestamps: true }
);

export default mongoose.model('Remedies', remediesSchema);
