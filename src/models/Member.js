import mongoose from 'mongoose';

const MemberSchema = new mongoose.Schema(
  {
    fullName: { type: String, required: true, trim: true },
    email: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
    },
    phone: { type: String, default: '', trim: true },
    familyName: { type: String, default: '', trim: true },
    area: { type: String, default: '', trim: true },
    membershipId: { type: String, default: '', trim: true },
    passwordHash: { type: String, default: '' },
    isActive: { type: Boolean, default: true },
    isDirectoryVisible: { type: Boolean, default: false },
    showPhonePublic: { type: Boolean, default: false },
    showEmailPublic: { type: Boolean, default: false },
  },
  { timestamps: true, collection: 'members' }
);

MemberSchema.index({ email: 1 });

export default mongoose.models.Member || mongoose.model('Member', MemberSchema);
