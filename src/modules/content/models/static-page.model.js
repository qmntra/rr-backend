import mongoose from 'mongoose';

const Schema = mongoose.Schema;

const staticPageSchema = new Schema(
    {
        description: { type: String },
        user_type: { type: String, enum: ['Consultant', 'Customer', 'Platform'] },
        type: { type: String, enum: ['Terms-Of-Use', 'Privacy-Policy', 'Refund-And-Cancellation-Policy', 'About-Us', 'Contact-Us'], required: true }
    },
    { timestamps: true }
);

export default mongoose.model('StaticPage', staticPageSchema);
