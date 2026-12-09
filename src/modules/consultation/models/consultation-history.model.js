import mongoose from 'mongoose';

const Schema = mongoose.Schema;

const consultationHistorySchema = new Schema(
    {
        consultation_type: { type: String, trim: true, lowercase: true }, // chat | voice-call | video-call
        customerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Customer', required: true, index: true },
        consultantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Consultant', required: true, index: true },
        invoiceId: { type: String, trim: true, index: true },
        requested_data: {},
        duration: { type: Number },
        per_min_price: { type: Number }, //* price per minute in session currency
        platform_commission: { type: Number },
        total_price: { type: Number },
        admin_share: { type: Number },
        consultant_share: { type: Number },

        admin_currency: { type: String, enum: ['INR'], default: 'INR' },
        session_currency: { type: String, enum: ['INR', 'USD'], required: true },
        consultant_currency: { type: String, enum: ['INR', 'USD'], required: true },

        consultant_conversion_applied: { type: Boolean, default: false },
        consultant_conversion_pair: { type: String, enum: ['INR_TO_USD', 'USD_TO_INR', null], default: null },
        consultant_conversion_rate: { type: Number, default: null },

        admin_conversion_applied: { type: Boolean, default: false },
        admin_conversion_pair: { type: String, enum: ['INR_TO_USD', 'USD_TO_INR', null], default: null },
        admin_conversion_rate: { type: Number, default: null },

        start_time: { type: Date },
        end_time: { type: Date },
        closed_by: { type: String, enum: ['Consultant', 'Customer', 'System'], default: 'Customer', trim: true },
        status: { type: String, enum: ['Initiated', 'Ongoing', 'Completed', 'Rejected', 'Missed', 'Cancelled'], default: 'Initiated', trim: true }
    },
    { timestamps: true }
);

//* compound index to speed up lookups per customer-consultant
consultationHistorySchema.index({ customerId: 1, consultantId: 1, start_time: -1 });

export default mongoose.model('ConsultationHistory', consultationHistorySchema);
