import { NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import { requireAdmin } from '@/lib/auth';
import { AuditLog } from '@/models';

export async function GET(request) {
  const { errorResponse } = await requireAdmin(['super_admin', 'admin']);
  if (errorResponse) return errorResponse;

  try {
    await connectDB();
    const { searchParams } = new URL(request.url);
    const page = Math.max(1, parseInt(searchParams.get('page') || '1', 10));
    const limit = Math.min(100, Math.max(1, parseInt(searchParams.get('limit') || '30', 10)));
    const moduleFilter = searchParams.get('module');

    const query = {};
    if (moduleFilter && moduleFilter !== 'all') query.module = moduleFilter;

    const [items, total] = await Promise.all([
      AuditLog.find(query).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
      AuditLog.countDocuments(query),
    ]);

    return NextResponse.json({
      items,
      total,
      page,
      totalPages: Math.ceil(total / limit) || 1,
    });
  } catch (err) {
    console.error('Audit logs GET error:', err);
    return NextResponse.json({ error: 'Failed to load audit logs.' }, { status: 500 });
  }
}
