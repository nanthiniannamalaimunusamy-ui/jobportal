import mongoose from 'mongoose';

const reviewSchema = new mongoose.Schema(
  {
    company: { type: mongoose.Schema.Types.ObjectId, ref: 'Company', required: true, index: true },
    author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    rating: { type: Number, min: 1, max: 5, required: true },
    title: { type: String, default: '' },
    comment: { type: String, required: true },
    status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' },
    helpfulCount: { type: Number, default: 0 }
  },
  { timestamps: true, versionKey: false }
);

reviewSchema.index({ company: 1, author: 1 }, { unique: true });

export const Review = mongoose.model('Review', reviewSchema);
