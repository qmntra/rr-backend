import mongoose from 'mongoose';

const otpSchema = new mongoose.Schema(
    {
        phone_number: { type: String, default: null },
        dial_code: { type: String, default: '' },
        email: { type: String, trim: true, lowercase: true, default: null },
        otp: { type: String, required: true },
        expiry: { type: Date, required: true }
    },
    { timestamps: true }
);

export default mongoose.model('Otp', otpSchema);
