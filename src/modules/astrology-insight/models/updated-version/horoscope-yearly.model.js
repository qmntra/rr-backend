import mongoose from 'mongoose';

const Schema = mongoose.Schema;

const horoscopeYearlySchema = new Schema(
    {
        rashi_name: { type: String, required: true, trim: true, lowercase: true, index: true },
        year: { type: Number, required: true, index: true }, //* 2025 | 2026
        content: { type: String, required: true, trim: true }
    },
    { timestamps: true }
);

horoscopeYearlySchema.index({ rashi_name: 1, year: 1 }, { unique: true });

export default mongoose.model('HoroscopeYearly', horoscopeYearlySchema);
