import mongoose from 'mongoose';

const MessageSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    slug: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
    },
    authorName: { type: String, required: true, trim: true },
    authorRole: { type: String, default: 'Vicar', trim: true },
    authorPhotoUrl: { type: String, default: '' },
    category: {
      type: String,
      enum: ['vicar_message', 'spiritual_message', 'parish_notice'],
      default: 'spiritual_message',
    },
    excerpt: { type: String, default: '' },
    content: { type: String, required: true },
    date: { type: Date, default: Date.now },
    imageUrl: { type: String, default: '' },
    isFeatured: { type: Boolean, default: false },
    isPublished: { type: Boolean, default: true },
  },
  { timestamps: true, collection: 'messages' }
);

MessageSchema.index({ date: -1, category: 1, isPublished: 1 });

export default mongoose.models.Message || mongoose.model('Message', MessageSchema);
