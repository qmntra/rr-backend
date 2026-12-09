import mongoose from 'mongoose';

const Schema = mongoose.Schema;
const platformSettingsSchema = new Schema(
    {
        instant_commission_percent: { type: Number },
        scheduled_commission_percent: { type: Number },
        recharge_gst_applicable: { type: Boolean, default: true },
        recharge_gst_percent: { type: Number, default: 18 },
        free_consultation_applicable: { type: Boolean, default: false },
        free_consultation_default_minutes: { type: Number, default: 5 },
        welcome_bonus_applicable: { type: Boolean, default: false },
        welcome_bonus_amount: { type: Number, default: 0 },
        welcome_bonus_amount_usd: { type: Number, default: 0 },
        happy_hours_enabled: { type: Boolean, default: false },
        appointment_plans: [
            {
                expert_type: { type: String, enum: ['revive', 'premium'], required: true, trim: true, lowercase: true },
                duration_minutes: { type: Number, required: true, min: 1 },
                price: { type: Number, required: true, min: 0 },
                price_usd: { type: Number, required: true, min: 0 }
            }
        ],
        appointment_minimum_duration_minutes: { type: Number, default: 30 }
    },
    { timestamps: true }
);
platformSettingsSchema.path('appointment_plans').default(() => [
    { expert_type: 'revive', duration_minutes: 30, price: 2000, price_usd: 30 },
    { expert_type: 'revive', duration_minutes: 60, price: 3000, price_usd: 45 },
    { expert_type: 'premium', duration_minutes: 30, price: 3000, price_usd: 45 },
    { expert_type: 'premium', duration_minutes: 60, price: 4000, price_usd: 60 }
]);
export default mongoose.model('PlatformSettings', platformSettingsSchema);
