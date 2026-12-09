import mongoose from 'mongoose';

const rechargePlanSchema = new mongoose.Schema(
    {
        amount: { type: Number, required: true, index: true },
        currency: { type: String, enum: ['INR', 'USD'], required: true, default: 'INR', index: true },
        extra_percent: { type: Number, default: 0 },
        status: { type: Boolean, default: true }
    },
    { timestamps: true }
);

rechargePlanSchema.index({ amount: 1, currency: 1 }, { unique: true });

export default mongoose.model('RechargePlan', rechargePlanSchema);
