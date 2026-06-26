import mongoose from 'mongoose';

const adminSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true, index: true },
    permissions: [{ type: String, trim: true }],
    lastAccessAt: { type: Date, default: null }
  },
  { timestamps: true, versionKey: false }
);

export const Admin = mongoose.model('Admin', adminSchema);
