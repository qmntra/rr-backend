import mongoose from 'mongoose';

const Schema = mongoose.Schema;

const rechargeSchema = new Schema(
    {
        customerId: { type: Schema.Types.ObjectId, ref: 'Customer', required: true, index: true },
        recharge_amount: { type: Number },
        gst_percent: { type: Number },
        gst_amount: { type: Number },
        final_amount_to_pay: { type: Number },
        extra_percent: { type: Number },
        extra_amount: { type: Number },
        final_amount_credited: { type: Number },

        razorpayorderId: { type: String, index: true, trim: true },
        razorpaypaymentId: { type: String, index: true, trim: true },
        payment_status: { type: String, enum: ['Success', 'Pending', 'Failed', 'Cancelled'], default: 'Pending' },
        // payment_method: { type: String, enum: ['Wallet', 'UPI', 'Net-Banking', 'Card', 'Pay-Later', 'Unknown'], trim: true },
        payment_method: { type: String, trim: true }, //* Wallet | UPI | Net-Banking | Card | Pay-Later | EMI ...
        payment_method_detail: { type: String, trim: true },
        payment_method_detail_with_name: { type: String, trim: true }
    },
    { timestamps: true }
);

export default mongoose.model('Recharge', rechargeSchema);
