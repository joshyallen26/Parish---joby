import mongoose from 'mongoose';

const LeadershipSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    designation: { type: String, required: true, trim: true },
    category: {
      type: String,
      enum: ['vicar', 'assistant_vicar', 'bishops', 'office_bearers', 'kaishthana_samithy'],
      required: true,
    },
    bio: { type: String, default: '' },
    photoUrl: { type: String, default: '' },
    email: { type: String, default: '', trim: true },
    phone: { type: String, default: '', trim: true },
    termPeriod: { type: String, default: '', trim: true },
    ministry: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Ministry',
      default: null,
    },
    order: { type: Number, default: 0 },
    isPublished: { type: Boolean, default: true },
  },
  { timestamps: true, collection: 'leadership' }
);

LeadershipSchema.index({ category: 1, order: 1 });

export default mongoose.models.Leadership || mongoose.model('Leadership', LeadershipSchema);
