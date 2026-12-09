import mongoose from 'mongoose';

const Schema = mongoose.Schema;

const horoscopeDailySchema = new Schema(
    {
        rashi_name: { type: String, required: true, trim: true, lowercase: true, index: true },
        date: { type: Date, required: true, index: true }, //* e.g. 2025-10-13 | 2025-10-14
        content: { type: String, required: true, trim: true }
    },
    { timestamps: true }
);

horoscopeDailySchema.index({ rashi_name: 1, date: 1 }, { unique: true });

export default mongoose.model('HoroscopeDaily', horoscopeDailySchema);
