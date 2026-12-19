import { AuditLog } from '@/models';
import { getClientIp } from './rateLimit';

export async function recordAuditLog({ admin, action, module, targetId = '', details = '', request = null }) {
  try {
    await AuditLog.create({
      adminId: admin?.id || null,
      adminName: admin?.name || 'System',
      adminEmail: admin?.email || '',
      action,
      module,
      targetId: targetId ? String(targetId) : '',
      details,
      ipAddress: request ? getClientIp(request) : '',
    });
  } catch (err) {
    console.error('Audit log error:', err.message);
  }
}
