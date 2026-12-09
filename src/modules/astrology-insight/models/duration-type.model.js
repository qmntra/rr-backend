import mongoose from 'mongoose';

const Schema = mongoose.Schema;

const horoscopeDurationTypeSchema = new Schema(
    {
        duration_type: { type: String, required: true, trim: true, lowercase: true, unique: true, index: true } //* daily | yearly ....
    },
    { timestamps: true }
);

export default mongoose.model('HoroscopeDurationType', horoscopeDurationTypeSchema);
