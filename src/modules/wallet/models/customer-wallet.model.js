import mongoose from 'mongoose';

const Schema = mongoose.Schema;

const customerWalletSchema = new Schema(
    {
        customerId: { type: Schema.Types.ObjectId, ref: 'Customer', required: true, index: true },
        currency: { type: String, enum: ['INR', 'USD'], required: true },
        source: { type: String, required: true, enum: ['instant-consultation', 'scheduled-consultation', 'recharge', 'refund', 'admin', 'welcome-bonus'] },
        transaction_type: { type: String, required: true, enum: ['credit', 'debit'] },
        amount: { type: Number, required: true, min: 0 },
        wallet_balance: { type: Number, required: true, min: 0 },
        wallet_reference: {
            schema_name: { type: String, trim: true },
            schema_id: { type: Schema.Types.ObjectId }
        },
        remarks: { type: String, trim: true }
    },
    { timestamps: true }
);

//* Indexes
customerWalletSchema.index({ customerId: 1 });

export default mongoose.model('CustomerWallet', customerWalletSchema);
