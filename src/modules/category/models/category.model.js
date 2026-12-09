import mongoose from 'mongoose';

const Schema = mongoose.Schema;
const categorySchema = new Schema(
    {
        module: { type: String, enum: ['Blog', 'Consultation', 'Report', 'Other'], required: true },
        title: { type: String, required: true, trim: true, lowercase: true, index: true },
        slug: { type: String, trim: true, lowercase: true },
        image: { type: String, default: null, trim: true },
        status: { type: Boolean, default: true }
    },
    { timestamps: true }
);

categorySchema.index({ module: 1, title: 1 }, { unique: true, sparse: true });
categorySchema.index({ module: 1, slug: 1 }, { unique: true, partialFilterExpression: { slug: { $type: 'string' } } });
export default mongoose.model('Category', categorySchema);
