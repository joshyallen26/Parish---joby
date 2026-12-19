import mongoose from 'mongoose';

const AnnouncementSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    publishDate: { type: Date, default: Date.now },
    expiryDate: { type: Date, default: null },
    imageUrl: { type: String, default: '' },
    priority: {
      type: String,
      enum: ['normal', 'high', 'urgent'],
      default: 'normal',
    },
    isPublished: { type: Boolean, default: true },
  },
  { timestamps: true, collection: 'announcements' }
);

AnnouncementSchema.index({ publishDate: -1, isPublished: 1 });

export default mongoose.models.Announcement || mongoose.model('Announcement', AnnouncementSchema);
