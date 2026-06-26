import bcrypt from 'bcrypt';
import mongoose from 'mongoose';

const profileSchema = new mongoose.Schema(
  {
    headline: { type: String, default: '' },
    bio: { type: String, default: '' },
    location: { type: String, default: '' }
  },
  { _id: false }
);

const userSchema = new mongoose.Schema(
  {
    firstName: { type: String, required: true, trim: true },
    lastName: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    passwordHash: { type: String, required: true, select: false },
    role: { type: String, enum: ['candidate', 'employer', 'admin'], default: 'candidate' },
    avatarUrl: { type: String, default: '' },
    phone: { type: String, default: '' },
    isEmailVerified: { type: Boolean, default: false },
    emailVerificationTokenHash: { type: String, default: '' , select: false },
    emailVerificationTokenExpiresAt: { type: Date, default: null },
    passwordResetTokenHash: { type: String, default: '', select: false },
    passwordResetTokenExpiresAt: { type: Date, default: null },
    refreshTokenHash: { type: String, default: '', select: false },
    profile: { type: profileSchema, default: () => ({}) },
    lastLoginAt: { type: Date, default: null }
  },
  {
    timestamps: true,
    versionKey: false
  }
);

userSchema.virtual('fullName').get(function fullName() {
  return `${this.firstName} ${this.lastName}`.trim();
});

userSchema.methods.comparePassword = async function comparePassword(candidatePassword) {
  return bcrypt.compare(candidatePassword, this.passwordHash);
};

export const User = mongoose.model('User', userSchema);
