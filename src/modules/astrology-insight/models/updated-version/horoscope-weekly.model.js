import mongoose from 'mongoose';

const Schema = mongoose.Schema;

const horoscopeWeeklySchema = new Schema(
    {
        rashi_name: { type: String, required: true, trim: true, lowercase: true, index: true },
        week: { type: String, required: true, trim: true }, //* e.g. 2025-W42 | 2025-W43
        content: { type: String, required: true, trim: true }
    },
    { timestamps: true }
);

horoscopeWeeklySchema.index({ rashi_name: 1, week: 1 }, { unique: true });

export default mongoose.model('HoroscopeWeekly', horoscopeWeeklySchema);
