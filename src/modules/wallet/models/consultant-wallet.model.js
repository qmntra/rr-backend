import mongoose from 'mongoose';

const Schema = mongoose.Schema;

const consultantWalletSchema = new Schema(
    {
        consultantId: { type: Schema.Types.ObjectId, ref: 'Consultant', required: true, index: true },
        currency: { type: String, enum: ['INR', 'USD'], required: true },
        source: { type: String, required: true, enum: ['instant-consultation', 'scheduled-consultation', 'salary', 'refund', 'adjustment'] },
        transaction_type: { type: String, required: true, enum: ['credit', 'debit'] },
        amount: { type: Number, required: true, min: 0 },
        wallet_balance: { type: Number, required: true, min: 0 },
        wallet_reference: {
            schema_name: { type: String, trim: true },
            schema_id: { type: Schema.Types.ObjectId }
        }
    },
    { timestamps: true }
);

//* Indexes
consultantWalletSchema.index({ consultantId: 1 });

export default mongoose.model('ConsultantWallet', consultantWalletSchema);
