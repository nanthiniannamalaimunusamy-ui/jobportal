import mongoose from 'mongoose';

const employerProfileSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true, index: true },
    company: { type: mongoose.Schema.Types.ObjectId, ref: 'Company', default: null },
    title: { type: String, default: '' },
    department: { type: String, default: '' },
    bio: { type: String, default: '' },
    isVerified: { type: Boolean, default: false }
  },
  { timestamps: true, versionKey: false }
);

export const EmployerProfile = mongoose.model('EmployerProfile', employerProfileSchema);
