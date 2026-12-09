import mongoose from 'mongoose';

const Schema = mongoose.Schema;

const leaveRequestSchema = new Schema(
    {
        leaveId: { type: String, trim: true, unique: true, index: true }, // unique per leave
        consultantId: { type: Schema.Types.ObjectId, ref: 'Consultant', required: true, index: true },
        leave_reason: { type: String, trim: true },
        start_date_time: { type: Date },
        end_date_time: { type: Date },
        status: { type: String, enum: ['Pending', 'Rejected', 'Accepted'], default: 'Pending', trim: true }
    },
    { timestamps: true }
);

export default mongoose.model('LeaveRequest', leaveRequestSchema);
