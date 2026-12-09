import mongoose from 'mongoose';

const Schema = mongoose.Schema;

const blogSchema = new Schema(
    {
        categoryId: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true, index: true },
        title: { type: String, required: true, trim: true, lowercase: true },
        slug: { type: String, trim: true, lowercase: true, index: true, sparse: true },
        meta_title: { type: String, trim: true },
        meta_description: { type: String, trim: true },
        content: { type: String, required: true, trim: true },
        cover_image: { type: String, trim: true },
        images: [{ type: String, trim: true }],
        tags: [{ type: String, trim: true, lowercase: true }],
        author: { type: String, trim: true, lowercase: true },
        consultantId: { type: Schema.Types.ObjectId, ref: 'Consultant' },
        views: { type: Number, default: 0 },
        likes: { type: Number, default: 0 },
        status: { type: Boolean, default: true }
    },
    { timestamps: true }
);

//* Same category me same title duplicate na ho
blogSchema.index({ categoryId: 1, title: 1 }, { unique: true, sparse: true });

//* Same category me same slug duplicate na ho
blogSchema.index({ categoryId: 1, slug: 1 }, { unique: true, sparse: true });

export default mongoose.model('Blog', blogSchema);
