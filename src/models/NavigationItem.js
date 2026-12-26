import mongoose from 'mongoose';

const SubMenuSchema = new mongoose.Schema(
  {
    label: { type: String, required: true, trim: true },
    href: { type: String, required: true, trim: true },
    openInNewTab: { type: Boolean, default: false },
    order: { type: Number, default: 0 },
    isEnabled: { type: Boolean, default: true },
  },
  { _id: true }
);

const NavigationItemSchema = new mongoose.Schema(
  {
    label: { type: String, required: true, trim: true },
    href: { type: String, required: true, trim: true },
    type: {
      type: String,
      enum: ['link', 'dropdown'],
      default: 'link',
    },
    openInNewTab: { type: Boolean, default: false },
    order: { type: Number, default: 0 },
    isEnabled: { type: Boolean, default: true },
    children: [SubMenuSchema],
  },
  { timestamps: true, collection: 'navigationItems' }
);

NavigationItemSchema.index({ order: 1, isEnabled: 1 });

export default mongoose.models.NavigationItem ||
  mongoose.model('NavigationItem', NavigationItemSchema);
