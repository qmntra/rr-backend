import mongoose from 'mongoose';

const Schema = mongoose.Schema;

const reportSchema = new Schema(
    {
        categoryId: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true, index: true },
        title: { type: String, required: true, trim: true, lowercase: true, index: true },
        slug: { type: String, trim: true, lowercase: true, index: true, sparse: true },
        description: { type: String, required: true, trim: true },
        price: { type: Number, required: true, min: 0 },
        price_usd: { type: Number, required: true, min: 0 },
        features: [{ type: String, trim: true }],
        image: { type: String, trim: true },
        pdf: { type: String, trim: true },
        status: { type: Boolean, default: true }
    },
    { timestamps: true }
);

//* Same category me same title duplicate na ho
reportSchema.index({ categoryId: 1, title: 1 }, { unique: true, sparse: true });
reportSchema.index({ slug: 1 }, { unique: true, sparse: true });

export default mongoose.model('Report', reportSchema);
