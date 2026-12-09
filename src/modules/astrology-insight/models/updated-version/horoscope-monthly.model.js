import mongoose from 'mongoose';

const Schema = mongoose.Schema;

const horoscopeMonthlySchema = new Schema(
    {
        rashi_name: { type: String, required: true, trim: true, lowercase: true, index: true },
        month: { type: String, required: true, trim: true }, //* e.g. 2025-10 | 2025-11
        content: { type: String, required: true, trim: true }
    },
    { timestamps: true }
);

horoscopeMonthlySchema.index({ rashi_name: 1, month: 1 }, { unique: true });

export default mongoose.model('HoroscopeMonthly', horoscopeMonthlySchema);
