import mongoose from 'mongoose';
import { slugify } from '../utils/slugify.js';

const salarySchema = new mongoose.Schema(
  {
    min: { type: Number, default: null },
    max: { type: Number, default: null },
    currency: { type: String, default: 'USD' },
    period: { type: String, enum: ['hour', 'month', 'year'], default: 'year' }
  },
  { _id: false }
);

const jobSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, index: true },
    company: { type: mongoose.Schema.Types.ObjectId, ref: 'Company', required: true, index: true },
    employer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', default: null },
    skills: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Skill' }],
    description: { type: String, required: true },
    responsibilities: [{ type: String, trim: true }],
    requirements: [{ type: String, trim: true }],
    experienceLevel: { type: String, default: 'mid' },
    employmentType: { type: String, enum: ['full-time', 'part-time', 'contract', 'internship'], default: 'full-time' },
    remoteType: { type: String, enum: ['onsite', 'remote', 'hybrid'], default: 'onsite' },
    location: {
      city: { type: String, default: '' },
      state: { type: String, default: '' },
      country: { type: String, default: '' }
    },
    salaryRange: { type: salarySchema, default: () => ({}) },
    benefits: [{ type: String, trim: true }],
    applicationDeadline: { type: Date, default: null },
    expiresAt: { type: Date, default: null },
    featured: { type: Boolean, default: false },
    status: { type: String, enum: ['draft', 'published', 'paused', 'closed'], default: 'draft', index: true },
    viewCount: { type: Number, default: 0 },
    applicantCount: { type: Number, default: 0 }
  },
  { timestamps: true, versionKey: false }
);

jobSchema.pre('validate', function setSlug() {
  if (this.isModified('title') || !this.slug) {
    this.slug = slugify(this.title);
  }
});

export const Job = mongoose.model('Job', jobSchema);
