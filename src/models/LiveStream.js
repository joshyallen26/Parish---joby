import mongoose from 'mongoose';

const LiveStreamSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    youtubeUrl: { type: String, required: true, trim: true },
    youtubeId: { type: String, default: '', trim: true },
    isLive: { type: Boolean, default: false },
    scheduledDate: { type: Date, default: Date.now },
    description: { type: String, default: '' },
    thumbnailUrl: { type: String, default: '' },
    isPublished: { type: Boolean, default: true },
  },
  { timestamps: true, collection: 'liveStreams' }
);

LiveStreamSchema.index({ isLive: -1, scheduledDate: -1 });

export default mongoose.models.LiveStream || mongoose.model('LiveStream', LiveStreamSchema);
