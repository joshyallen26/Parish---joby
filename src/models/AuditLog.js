import mongoose from 'mongoose';

const AuditLogSchema = new mongoose.Schema(
  {
    adminId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Admin',
      default: null,
    },
    adminName: { type: String, default: 'System' },
    adminEmail: { type: String, default: '' },
    action: { type: String, required: true },
    module: { type: String, required: true },
    targetId: { type: String, default: '' },
    details: { type: String, default: '' },
    ipAddress: { type: String, default: '' },
  },
  { timestamps: true, collection: 'auditLogs' }
);

AuditLogSchema.index({ createdAt: -1, module: 1 });

export default mongoose.models.AuditLog || mongoose.model('AuditLog', AuditLogSchema);
