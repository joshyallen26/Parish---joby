import mongoose from 'mongoose';

const BannerSchema = new mongoose.Schema(
  {
    smallHeading: {
      type: String,
      default: 'BAHRAIN MAR THOMA PARISH',
      trim: true,
    },
    mainHeading: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      default: '',
      trim: true,
    },
    imageUrl: {
      type: String,
      required: true,
      trim: true,
    },
    primaryButtonLabel: { type: String, default: 'Discover Our Parish' },
    primaryButtonLink: { type: String, default: '/about' },
    secondaryButtonLabel: { type: String, default: 'Watch Live' },
    secondaryButtonLink: { type: String, default: '/watch-live' },
    order: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true, collection: 'banners' }
);

BannerSchema.index({ order: 1, isActive: 1 });

export default mongoose.models.Banner || mongoose.model('Banner', BannerSchema);
