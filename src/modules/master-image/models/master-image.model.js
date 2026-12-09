import mongoose from 'mongoose';

const Schema = mongoose.Schema;

const masterImageSchema = new Schema(
    {
        image: { type: String, required: true, trim: true },
        status: { type: Boolean, default: true }
    },
    { timestamps: true }
);

export default mongoose.model('MasterImage', masterImageSchema);
