import mongoose from 'mongoose';

const Schema = mongoose.Schema;

const predefinedMessageSchema = new Schema(
    {
        message: { type: String, required: true, trim: true },
        type: { type: String, default: 'consultant', trim: true, lowercase: true },
        status: { type: Boolean, default: true }
    },
    { timestamps: true }
);

export default mongoose.model('PredefinedMessage', predefinedMessageSchema);
