import mongoose from 'mongoose';

const NewsletterSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    coverImageUrl: { type: String, default: '' },
    pdfUrl: { type: String, required: true, trim: true },
    issueNumber: { type: String, default: '', trim: true },
    publishDate: { type: Date, default: Date.now },
    isPublished: { type: Boolean, default: true },
  },
  { timestamps: true, collection: 'newsletters' }
);

NewsletterSchema.index({ publishDate: -1, isPublished: 1 });

export default mongoose.models.Newsletter || mongoose.model('Newsletter', NewsletterSchema);
