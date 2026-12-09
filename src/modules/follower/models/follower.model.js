import mongoose from 'mongoose';

const Schema = mongoose.Schema;

const followerSchema = new Schema(
    {
        consultantId: { type: Schema.Types.ObjectId, ref: 'Consultant', required: true, index: true },
        customerId: { type: Schema.Types.ObjectId, ref: 'Customer', required: true, index: true },
        status: { type: Boolean, default: true }
    },
    { timestamps: true }
);

//* Compound index to prevent duplicate follow
followerSchema.index({ consultantId: 1, customerId: 1 }, { unique: true });

export default mongoose.model('Follower', followerSchema);
