import mongoose from 'mongoose';

const Schema = mongoose.Schema;

const horoscopeRashiSchema = new Schema(
    {
        rashi_name: { type: String, required: true, trim: true, lowercase: true, unique: true, index: true }, //* aries | cancer ...
        priority: { type: Number, trim: true },
        rashi_image: { type: String, trim: true },
        description: { type: String, required: true, trim: true }
    },
    { timestamps: true }
);

export default mongoose.model('HoroscopeRashi', horoscopeRashiSchema);
