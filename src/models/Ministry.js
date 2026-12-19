import mongoose from 'mongoose';

const MinistrySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
    },
    shortDescription: { type: String, required: true, trim: true },
    introduction: { type: String, default: '' },
    objectives: [{ type: String }],
    activities: [{ type: String }],
    imageUrl: { type: String, default: '' },
    schedule: { type: String, default: '' },
    coordinatorName: { type: String, default: '' },
    coordinatorContact: { type: String, default: '' },
    order: { type: Number, default: 0 },
    isFeatured: { type: Boolean, default: true },
    isPublished: { type: Boolean, default: true },
  },
  { timestamps: true, collection: 'ministries' }
);

MinistrySchema.index({ order: 1, isPublished: 1 });

export default mongoose.models.Ministry || mongoose.model('Ministry', MinistrySchema);
