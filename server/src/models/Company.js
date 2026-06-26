import mongoose from 'mongoose';
import { slugify } from '../utils/slugify.js';

const socialSchema = new mongoose.Schema(
  {
    website: { type: String, default: '' },
    linkedin: { type: String, default: '' },
    twitter: { type: String, default: '' },
    facebook: { type: String, default: '' }
  },
  { _id: false }
);

const locationSchema = new mongoose.Schema(
  {
    city: { type: String, default: '' },
    state: { type: String, default: '' },
    country: { type: String, default: '' },
    address: { type: String, default: '' }
  },
  { _id: false }
);

const companySchema = new mongoose.Schema(
  {
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, index: true },
    description: { type: String, default: '' },
    industry: { type: String, default: '' },
    size: { type: String, default: '' },
    foundedYear: { type: Number, default: null },
    logoUrl: { type: String, default: '' },
    bannerUrl: { type: String, default: '' },
    locations: { type: [locationSchema], default: [] },
    socialLinks: { type: socialSchema, default: () => ({}) },
    isVerified: { type: Boolean, default: false },
    status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending', index: true }
  },
  { timestamps: true, versionKey: false }
);

companySchema.pre('validate', function setSlug() {
  if (this.isModified('name') || !this.slug) {
    this.slug = slugify(this.name);
  }
});

export const Company = mongoose.model('Company', companySchema);
