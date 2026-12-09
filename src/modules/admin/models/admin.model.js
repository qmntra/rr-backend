import mongoose from 'mongoose';

const Schema = mongoose.Schema;

const adminSchema = new Schema(
    {
        role: { type: String, enum: ['Superadmin', 'Admin'], default: 'Admin', trim: true },
        name: { type: String, trim: true, default: 'Admin', lowercase: true },
        email: { type: String, required: true, unique: true, trim: true, lowercase: true, index: true },
        password: { type: String, required: true }, // no trim/lowercase
        phone_number: { type: String, trim: true },
        permissions: {
            type: [
                {
                    label: { type: String, trim: true, default: null },
                    path: { type: String, trim: true, default: null },
                    parent: { type: String, trim: true, default: null }
                }
            ],
            default: null
        },
        is_super_admin: { type: Boolean, default: false },
        is_blocked: { type: Boolean, default: false }
    },
    { timestamps: true }
);

export default mongoose.model('Admin', adminSchema);
