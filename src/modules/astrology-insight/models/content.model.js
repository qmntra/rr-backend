import mongoose from 'mongoose';

const Schema = mongoose.Schema;

const HoroscopeContentSchema = new Schema(
    {
        rashi_name: { type: String, required: true, trim: true, lowercase: true, index: true }, //* aries | cancer ...
        duration_type: { type: String, required: true, trim: true, lowercase: true, index: true }, //* daily | yearly ....
        description: [
            {
                heading: { type: String, required: true, trim: true, lowercase: true },
                detail: { type: String, required: true, trim: true }
            }
        ] // Todo: [{heading :"love", detail:""},[{heading :"personal_life", detail:""}]]
    },
    { timestamps: true }
);

//* Rashi & duration type conmbination should be unique
HoroscopeContentSchema.index({ rashi_name: 1, duration_type: 1 }, { unique: true });

export default mongoose.model('HoroscopeContent', HoroscopeContentSchema);
