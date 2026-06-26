import mongoose from 'mongoose';

const resumeSchema = new mongoose.Schema(
  {
    candidate: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    fileUrl: { type: String, required: true },
    fileKey: { type: String, default: '' },
    originalName: { type: String, required: true },
    mimeType: { type: String, default: '' },
    size: { type: Number, default: null },
    parsedText: { type: String, default: '' },
    parsedData: {
      name: { type: String, default: '' },
      skills: [{ type: String }],
      education: [{ type: String }],
      experience: [{ type: String }],
      certifications: [{ type: String }],
      projects: [{ type: String }]
    },
    skillScore: { type: Number, default: 0 },
    matchScore: { type: Number, default: 0 },
    summary: { type: String, default: '' },
    isPrimary: { type: Boolean, default: false }
  },
  { timestamps: true, versionKey: false }
);

export const Resume = mongoose.model('Resume', resumeSchema);
