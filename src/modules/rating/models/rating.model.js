import mongoose from 'mongoose';

const Schema = mongoose.Schema;

const ratingSchema = new Schema(
    {
        consultantId: { type: Schema.Types.ObjectId, ref: 'Consultant', required: true, index: true },
        customerId: { type: Schema.Types.ObjectId, ref: 'Customer', required: true, index: true },
        roomId: { type: Schema.Types.ObjectId, ref: 'ConsultationHistory', default: null, index: true },
        consultation_type: { type: String, enum: ['', 'chat', 'voice-call', 'video-call'], default: '', trim: true },
        rating: { type: Number, required: true, min: 1, max: 5 },
        review: { type: String, trim: true },
        emoji: { type: String, enum: ['😡', '😐', '🙂', '😍', '🤩', ''], default: '' },
        replied_message: { type: String, default: 'Thank you.', trim: true },
        status: { type: Boolean, default: true },
        show_on_landing: { type: Boolean, default: false }
    },
    { timestamps: true }
);

export default mongoose.model('Rating', ratingSchema);
