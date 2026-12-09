import mongoose from 'mongoose';

const Schema = mongoose.Schema;

const matchingProfileSchema = new Schema(
    {
        customerId: { type: Schema.Types.ObjectId, ref: 'Customer', required: true, index: true },
        male_name: { type: String, trim: true, lowercase: true },
        male_date_of_birth: { type: Date },
        male_time_of_birth: { type: String, trim: true },
        male_place_of_birth: { type: String, trim: true, lowercase: true },
        male_latitude: { type: String, trim: true },
        male_longitude: { type: String, trim: true },
        female_name: { type: String, trim: true, lowercase: true },
        female_date_of_birth: { type: Date },
        female_time_of_birth: { type: String, trim: true },
        female_place_of_birth: { type: String, trim: true, lowercase: true },
        female_latitude: { type: String, trim: true },
        female_longitude: { type: String, trim: true }
    },
    { timestamps: true }
);

export default mongoose.model('MatchingProfile', matchingProfileSchema);
