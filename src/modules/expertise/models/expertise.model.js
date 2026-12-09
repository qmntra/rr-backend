import mongoose from 'mongoose';

const expertiseFaqSchema = new mongoose.Schema(
    {
        question: { type: String, trim: true, default: '' },
        answer: { type: String, trim: true, default: '' }
    },
    { _id: false }
);

const expertiseSchema = new mongoose.Schema(
    {
        title: { type: String, required: true, trim: true, lowercase: true, unique: true, index: true },
        slug: { type: String, trim: true, lowercase: true, index: true, sparse: true, unique: true },
        heading: { type: String, trim: true, default: '' },
        description: { type: String, trim: true, default: '' },
        meta_title: { type: String, trim: true, default: '' },
        meta_description: { type: String, trim: true, default: '' },
        faqs: { type: [expertiseFaqSchema], default: [] },
        status: { type: Boolean, default: true }
    },
    { timestamps: true }
);

export default mongoose.model('Expertise', expertiseSchema);
