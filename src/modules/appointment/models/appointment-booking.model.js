import mongoose from 'mongoose';

const Schema = mongoose.Schema;

const appointmentBookingSchema = new Schema(
    {
        reference_number: { type: String, required: true, unique: true, index: true, sparse: true, immutable: true, trim: true },
        customerId: { type: Schema.Types.ObjectId, ref: 'Customer', required: true, index: true },
        consultantId: { type: Schema.Types.ObjectId, ref: 'Consultant', index: true },
        consultant_name: { type: String, trim: true, lowercase: true },
        consultant_image: { type: String, trim: true },

        name: { type: String, required: true, trim: true, lowercase: true },
        email: { type: String, required: true, trim: true, lowercase: true },

        timezone: { type: String, trim: true, default: 'Asia/Kolkata' },
        birth_datetime: { type: Date, required: true },
        birth_place: { type: String, trim: true, lowercase: true },
        spouse_birth_datetime: { type: Date },
        spouse_birth_place: { type: String, trim: true, lowercase: true },
        preferred_datetime: { type: Date, required: true },

        questions_or_concerns: { type: String, trim: true },
        expert_type: { type: String, enum: ['revive', 'premium'], required: true, trim: true, lowercase: true },
        duration_minutes: { type: Number, required: true, min: 1 },

        amount: { type: Number, required: true, min: 0 },
        currency: { type: String, trim: true, default: 'INR' },

        razorpayorderId: { type: String, index: true, trim: true },
        razorpaypaymentId: { type: String, index: true, trim: true },
        payment_status: { type: String, enum: ['Pending', 'Success', 'Failed', 'Cancelled'], default: 'Pending' },
        payment_method: { type: String, trim: true },
        payment_method_detail: { type: String, trim: true },
        payment_method_detail_with_name: { type: String, trim: true },

        appointment_status: { type: String, enum: ['Booked', 'Confirmed', 'Completed', 'Cancelled'], default: 'Booked' },
        scheduled_at: { type: Date },
        zoom_meeting_link: { type: String, trim: true },
        admin_note: { type: String, trim: true }
    },
    { timestamps: true }
);

appointmentBookingSchema.index({ customerId: 1, createdAt: -1 });
appointmentBookingSchema.index({ appointment_status: 1, scheduled_at: 1 });
appointmentBookingSchema.index({ consultantId: 1, scheduled_at: 1 });
appointmentBookingSchema.index({ razorpayorderId: 1 });

export default mongoose.model('AppointmentBooking', appointmentBookingSchema);
