import mongoose from 'mongoose';

const giftSchema = new mongoose.Schema(
    {
        title: { type: String, required: true, trim: true, lowercase: true, index: true },
        image: { type: String, required: true, trim: true },
        price: { type: Number, required: true },
        status: { type: Boolean, default: true }
    },
    { timestamps: true }
);

// Optional: unique title if needed
giftSchema.index({ title: 1 }, { unique: true, sparse: true });

export default mongoose.model('Gift', giftSchema);
