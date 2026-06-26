import mongoose from 'mongoose';
import { slugify } from '../utils/slugify.js';

const skillSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, index: true },
    category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', default: null },
    aliases: [{ type: String, trim: true }],
    description: { type: String, default: '' },
    isActive: { type: Boolean, default: true }
  },
  { timestamps: true, versionKey: false }
);

skillSchema.pre('validate', function setSlug() {
  if (this.isModified('name') || !this.slug) {
    this.slug = slugify(this.name);
  }
});

export const Skill = mongoose.model('Skill', skillSchema);
