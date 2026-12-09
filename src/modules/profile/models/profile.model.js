import mongoose from 'mongoose';

const Schema = mongoose.Schema;

const profileSchema = new Schema(
    {
        customerId: { type: Schema.Types.ObjectId, ref: 'Customer', required: true, index: true },
        name: { type: String, trim: true, lowercase: true },
        gender: { type: String, trim: true, lowercase: true },
        date_of_birth: { type: Date },
        time_of_birth: { type: String, trim: true },
        place_of_birth: { type: String, trim: true, lowercase: true },
        latitude: { type: String, trim: true },
        longitude: { type: String, trim: true }
    },
    { timestamps: true }
);

export default mongoose.model('Profile', profileSchema);
