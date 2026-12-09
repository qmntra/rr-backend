import mongoose from 'mongoose';

const Schema = mongoose.Schema;

const reportPurchaseSchema = new Schema(
    {
        reference_number: { type: String, required: true, unique: true, index: true, sparse: true, immutable: true, trim: true },
        customerId: { type: Schema.Types.ObjectId, ref: 'Customer', required: true, index: true },
        reportId: { type: Schema.Types.ObjectId, ref: 'Report', required: true, index: true },
        generated_report_pdf: { type: String },

        name: { type: String, required: true, trim: true, lowercase: true },
        email: { type: String, required: true, trim: true, lowercase: true },
        timezone: { type: String, trim: true, default: 'Asia/Kolkata' },
        birth_datetime: { type: Date, required: true },
        birth_place: { type: String, trim: true, lowercase: true },
        spouse_birth_datetime: { type: Date },
        spouse_birth_place: { type: String, trim: true, lowercase: true },
        life_event: { type: String, trim: true },

        amount: { type: Number, required: true },
        currency: { type: String, enum: ['INR', 'USD'], required: true, default: 'INR' },
        razorpayorderId: { type: String, index: true, trim: true },
        razorpaypaymentId: { type: String, index: true, trim: true },
        payment_status: { type: String, enum: ['Pending', 'Success', 'Failed', 'Cancelled'], default: 'Pending' },
        payment_method: { type: String, trim: true }, //* Wallet | UPI | Net-Banking | Card | Pay-Later | EMI ...
        payment_method_detail: { type: String, trim: true },
        payment_method_detail_with_name: { type: String, trim: true },

        email_status: { type: String, enum: ['Delivered', 'Pending', 'Not-Applicable'], default: 'Not-Applicable' }
    },
    { timestamps: true }
);

reportPurchaseSchema.index({ customerId: 1, reportId: 1 });

export default mongoose.model('ReportPurchase', reportPurchaseSchema);
