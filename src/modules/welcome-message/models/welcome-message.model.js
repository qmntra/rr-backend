import mongoose from 'mongoose';

const Schema = mongoose.Schema;

const welcomeMessageSchema = new Schema(
    {
        consultantId: { type: Schema.Types.ObjectId, ref: 'Consultant', required: true, index: true },
        title: { type: String, required: true, trim: true },
        status: { type: Boolean, default: true }
    },
    { timestamps: true }
);

export default mongoose.model('WelcomeMessage', welcomeMessageSchema);
