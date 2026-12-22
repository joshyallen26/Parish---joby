import mongoose from 'mongoose';

const BibleReflectionSchema = new mongoose.Schema(
  {
    title: { type: String, default: '', trim: true },
    verse: { type: String, required: true },
    reference: { type: String, required: true, trim: true },
    reflection: { type: String, required: true },
    author: { type: String, default: 'Parish Spiritual Desk', trim: true },
    date: { type: Date, default: Date.now },
    imageUrl: { type: String, default: '' },
    category: {
      type: String,
      enum: ['daily_verse', 'reflection', 'sermon'],
      default: 'reflection',
    },
    isFeatured: { type: Boolean, default: false },
    displayOrder: { type: Number, default: 0 },
    isPublished: { type: Boolean, default: true },
  },
  { timestamps: true, collection: 'bibleReflections' }
);

BibleReflectionSchema.index({ date: -1, isPublished: 1 });
BibleReflectionSchema.index({ isFeatured: -1, displayOrder: 1, date: -1, isPublished: 1 });

export default mongoose.models.BibleReflection ||
  mongoose.model('BibleReflection', BibleReflectionSchema);
