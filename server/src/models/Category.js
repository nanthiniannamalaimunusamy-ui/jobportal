import mongoose from 'mongoose';
import { slugify } from '../utils/slugify.js';

const categorySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, index: true },
    description: { type: String, default: '' },
    icon: { type: String, default: '' },
    color: { type: String, default: '' },
    isActive: { type: Boolean, default: true }
  },
  { timestamps: true, versionKey: false }
);

categorySchema.pre('validate', function setSlug() {
  if (this.isModified('name') || !this.slug) {
    this.slug = slugify(this.name);
  }
});

export const Category = mongoose.model('Category', categorySchema);
