import mongoose from 'mongoose';

const Schema = mongoose.Schema;

const newsletterSchema = new Schema(
    {
        email: { type: String, trim: true, lowercase: true, required: true, unique: true, index: true },
        status: { type: Boolean, default: true }
    },
    { timestamps: true }
);

export default mongoose.model('Newsletter', newsletterSchema);
