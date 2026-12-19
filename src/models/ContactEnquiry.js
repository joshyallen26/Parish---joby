import mongoose from 'mongoose';

const ContactEnquirySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true, lowercase: true },
    phone: { type: String, default: '', trim: true },
    subject: { type: String, required: true, trim: true },
    message: { type: String, required: true },
    status: {
      type: String,
      enum: ['new', 'read', 'replied', 'archived'],
      default: 'new',
    },
    adminNotes: { type: String, default: '' },
  },
  { timestamps: true, collection: 'contactEnquiries' }
);

ContactEnquirySchema.index({ status: 1, createdAt: -1 });

export default mongoose.models.ContactEnquiry ||
  mongoose.model('ContactEnquiry', ContactEnquirySchema);
