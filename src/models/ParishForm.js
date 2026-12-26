import mongoose from 'mongoose';

const ParishFormSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    category: { type: String, default: 'General', trim: true },
    fileUrl: { type: String, default: '', trim: true },
    externalUrl: { type: String, default: '', trim: true },
    fileType: { type: String, default: 'PDF', trim: true },
    isPublished: { type: Boolean, default: true },
  },
  { timestamps: true, collection: 'parishForms' }
);

ParishFormSchema.index({ category: 1, isPublished: 1 });

export default mongoose.models.ParishForm || mongoose.model('ParishForm', ParishFormSchema);
