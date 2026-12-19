import mongoose from 'mongoose';

const GalleryItemSchema = new mongoose.Schema(
  {
    album: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'GalleryAlbum',
      required: true,
    },
    title: { type: String, default: '', trim: true },
    type: {
      type: String,
      enum: ['image', 'video'],
      default: 'image',
    },
    url: { type: String, required: true, trim: true },
    youtubeId: { type: String, default: '', trim: true },
    caption: { type: String, default: '' },
    order: { type: Number, default: 0 },
    isPublished: { type: Boolean, default: true },
  },
  { timestamps: true, collection: 'galleryItems' }
);

GalleryItemSchema.index({ album: 1, order: 1 });

export default mongoose.models.GalleryItem || mongoose.model('GalleryItem', GalleryItemSchema);
