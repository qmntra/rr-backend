import mongoose from 'mongoose';

const Schema = mongoose.Schema;

const addressBookSchema = new Schema(
    {
        customerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Customer', required: true, index: true },
        full_name: { type: String, required: true, trim: true, lowercase: true },
        phone_number: { type: Number, required: true },
        alternate_phone_number: { type: Number },
        state: { type: String, required: true, trim: true, lowercase: true },
        city: { type: String, required: true, trim: true, lowercase: true },
        pincode: { type: Number, required: true },
        house_number_or_building_name: { type: String, required: true, trim: true, lowercase: true },
        landmark: { type: String, required: true, trim: true, lowercase: true },
        status: { type: Boolean, default: true }
    },
    { timestamps: true }
);

//* Compound index to avoid exact duplicate addresses per customer
addressBookSchema.index({ customerId: 1, phone_number: 1, house_number_or_building_name: 1, pincode: 1 }, { unique: true, sparse: true });

export default mongoose.model('AddressBook', addressBookSchema);
