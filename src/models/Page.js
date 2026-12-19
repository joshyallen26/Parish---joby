import mongoose from 'mongoose';

const PageSchema = new mongoose.Schema(
  {
    slug: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
    },
    title: { type: String, required: true, trim: true },
    subtitle: { type: String, default: '', trim: true },
    content: { type: String, default: '' },
    imageUrl: { type: String, default: '' },
    sections: [
      {
        heading: { type: String, default: '' },
        body: { type: String, default: '' },
        imageUrl: { type: String, default: '' },
      },
    ],
    isPublished: { type: Boolean, default: true },
  },
  { timestamps: true, collection: 'pages' }
);

export default mongoose.models.Page || mongoose.model('Page', PageSchema);
