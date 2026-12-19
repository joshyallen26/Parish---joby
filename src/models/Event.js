import mongoose from 'mongoose';

const EventSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    slug: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
    },
    shortDescription: { type: String, default: '', trim: true },
    description: { type: String, default: '' },
    date: { type: Date, required: true },
    endDate: { type: Date, default: null },
    time: { type: String, default: '', trim: true },
    venue: { type: String, default: '', trim: true },
    imageUrl: { type: String, default: '' },
    category: { type: String, default: 'General', trim: true },
    ministry: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Ministry',
      default: null,
    },
    registrationInfo: { type: String, default: '' },
    registrationUrl: { type: String, default: '' },
    isFeatured: { type: Boolean, default: false },
    isPublished: { type: Boolean, default: true },
  },
  { timestamps: true, collection: 'events' }
);

EventSchema.index({ date: 1, isPublished: 1 });

export default mongoose.models.Event || mongoose.model('Event', EventSchema);
