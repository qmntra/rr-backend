import mongoose from 'mongoose';

const Schema = mongoose.Schema;

const horoscopeRashiHeadingSchema = new Schema(
    {
        heading: { type: String, required: true, trim: true, lowercase: true, unique: true, index: true } //* personal | love.....
    },
    { timestamps: true }
);

export default mongoose.model('HoroscopeRashiHeading', horoscopeRashiHeadingSchema);
