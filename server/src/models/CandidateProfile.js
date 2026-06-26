import mongoose from 'mongoose';

const educationSchema = new mongoose.Schema(
  {
    institution: { type: String, default: '' },
    degree: { type: String, default: '' },
    fieldOfStudy: { type: String, default: '' },
    startDate: { type: Date, default: null },
    endDate: { type: Date, default: null },
    isCurrent: { type: Boolean, default: false }
  },
  { _id: false }
);

const experienceSchema = new mongoose.Schema(
  {
    company: { type: String, default: '' },
    title: { type: String, default: '' },
    startDate: { type: Date, default: null },
    endDate: { type: Date, default: null },
    isCurrent: { type: Boolean, default: false },
    description: { type: String, default: '' }
  },
  { _id: false }
);

const candidateProfileSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true, index: true },
    headline: { type: String, default: '' },
    summary: { type: String, default: '' },
    skills: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Skill' }],
    education: { type: [educationSchema], default: [] },
    experience: { type: [experienceSchema], default: [] },
    certifications: [{ type: String, trim: true }],
    projects: [{ type: String, trim: true }],
    resume: { type: mongoose.Schema.Types.ObjectId, ref: 'Resume', default: null },
    socialLinks: {
      website: { type: String, default: '' },
      github: { type: String, default: '' },
      linkedin: { type: String, default: '' },
      portfolio: { type: String, default: '' }
    },
    isOpenToWork: { type: Boolean, default: true }
  },
  { timestamps: true, versionKey: false }
);

export const CandidateProfile = mongoose.model('CandidateProfile', candidateProfileSchema);
