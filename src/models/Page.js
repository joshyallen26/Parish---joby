import mongoose from 'mongoose';

const PageSectionSchema = new mongoose.Schema(
  {
    sectionId: { type: String, default: '', trim: true },
    sectionType: {
      type: String,
      enum: ['split', 'card', 'banner', 'richtext'],
      default: 'split',
    },
    eyebrow: { type: String, default: '', trim: true },
    heading: { type: String, default: '', trim: true },
    subtitle: { type: String, default: '', trim: true },
    description: { type: String, default: '' },
    body: { type: String, default: '' },
    imageUrl: { type: String, default: '', trim: true },
    imageAlt: { type: String, default: '', trim: true },
    imageCaption: { type: String, default: '', trim: true },
    imagePosition: {
      type: String,
      enum: ['right', 'left', 'top', 'none'],
      default: 'right',
    },
    buttonLabel: { type: String, default: '', trim: true },
    buttonLink: { type: String, default: '', trim: true },
    backgroundStyle: {
      type: String,
      enum: ['white', 'offwhite', 'grey', 'slate'],
      default: 'white',
    },
    order: { type: Number, default: 0 },
    isEnabled: { type: Boolean, default: true },
  },
  { _id: true }
);

const PageSchema = new mongoose.Schema(
  {
    slug: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
    },
    eyebrow: { type: String, default: '', trim: true },
    title: { type: String, required: true, trim: true },
    subtitle: { type: String, default: '', trim: true },
    metaTitle: { type: String, default: '', trim: true },
    metaDescription: { type: String, default: '', trim: true },
    content: { type: String, default: '' },
    imageUrl: { type: String, default: '' },
    imageAlt: { type: String, default: '', trim: true },
    imageCaption: { type: String, default: '', trim: true },
    sections: [PageSectionSchema],
    isPublished: { type: Boolean, default: true },
    hasUnpublishedChanges: { type: Boolean, default: false },
    draftData: { type: mongoose.Schema.Types.Mixed, default: null },
  },
  { timestamps: true, collection: 'pages' }
);

export default mongoose.models.Page || mongoose.model('Page', PageSchema);
