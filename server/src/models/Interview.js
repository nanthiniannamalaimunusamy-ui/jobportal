import mongoose from 'mongoose';

const interviewSchema = new mongoose.Schema(
  {
    job: { type: mongoose.Schema.Types.ObjectId, ref: 'Job', required: true, index: true },
    application: { type: mongoose.Schema.Types.ObjectId, ref: 'Application', required: true, index: true },
    candidate: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    employer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    company: { type: mongoose.Schema.Types.ObjectId, ref: 'Company', required: true, index: true },
    scheduledAt: { type: Date, required: true },
    mode: { type: String, enum: ['online', 'onsite', 'phone'], default: 'online' },
    meetingLink: { type: String, default: '' },
    location: { type: String, default: '' },
    status: { type: String, enum: ['scheduled', 'rescheduled', 'completed', 'cancelled'], default: 'scheduled' },
    notes: { type: String, default: '' }
  },
  { timestamps: true, versionKey: false }
);

export const Interview = mongoose.model('Interview', interviewSchema);
