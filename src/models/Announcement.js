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
    category: {
      type: String,
      enum: [
        'parish_theme',
        'upcoming_event',
        'worship',
        'important_announcement',
        'general_news',
      ],
      default: 'important_announcement',
    },
    link: { type: String, default: '', trim: true },
    showInTicker: { type: Boolean, default: false },
    displayOrder: { type: Number, default: 0 },
    isPublished: { type: Boolean, default: true },
  },
  { timestamps: true, collection: 'announcements' }
);

AnnouncementSchema.index({ publishDate: -1, isPublished: 1 });
AnnouncementSchema.index({ showInTicker: 1, isPublished: 1, displayOrder: 1, publishDate: -1 });

export default mongoose.models.Announcement || mongoose.model('Announcement', AnnouncementSchema);
