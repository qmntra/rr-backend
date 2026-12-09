import mongoose from 'mongoose';

const Schema = mongoose.Schema;

const chatMessageSchema = new Schema(
    {
        consultationId: { type: String, required: true }, // Format: customer_customerId_astrologer_consultantId
        data: [
            {
                roomId: { type: Schema.Types.ObjectId, ref: 'ConsultationHistory', required: true },
                messages: [
                    {
                        user: {
                            id: { type: String },
                            name: { type: String }
                        },
                        text: { type: String },
                        intake_detail: {},
                        image: { type: String },
                        createdAt: { type: Date },
                        timestamp: { type: Date }
                    }
                ]
            }
        ]
    },
    { timestamps: true }
);

export default mongoose.model('ChatMessage', chatMessageSchema);
