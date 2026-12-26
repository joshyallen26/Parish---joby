import mongoose from 'mongoose';

const MediaSchema = new mongoose.Schema(
  {
    filename: { type: String, required: true, trim: true },
    title: { type: String, default: '', trim: true },
    altText: { type: String, default: '', trim: true },
    caption: { type: String, default: '', trim: true },
    mimeType: { type: String, required: true },
    size: { type: Number, required: true },
    folder: { type: String, default: 'bahrain-parish', trim: true },
    resourceType: {
      type: String,
      enum: ['image', 'raw'],
      default: 'image',
    },
    data: { type: Buffer, required: true },
    uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin', default: null },
  },
  { timestamps: true, collection: 'media' }
);

MediaSchema.index({ createdAt: -1 });

export default mongoose.models.Media || mongoose.model('Media', MediaSchema);
