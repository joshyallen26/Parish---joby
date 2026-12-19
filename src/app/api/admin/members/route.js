import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import connectDB from '@/lib/db';
import { requireAdmin } from '@/lib/auth';
import { Member } from '@/models';
import { recordAuditLog } from '@/lib/audit';

export async function GET(request) {
  const { errorResponse } = await requireAdmin(['super_admin', 'admin']);
  if (errorResponse) return errorResponse;

  try {
    await connectDB();
    const { searchParams } = new URL(request.url);
    const q = searchParams.get('q')?.trim() || '';
    const page = Math.max(1, parseInt(searchParams.get('page') || '1', 10));
    const limit = Math.min(100, Math.max(1, parseInt(searchParams.get('limit') || '20', 10)));

    const query = q
      ? {
          $or: [
            { fullName: { $regex: q, $options: 'i' } },
            { email: { $regex: q, $options: 'i' } },
            { membershipId: { $regex: q, $options: 'i' } },
            { familyName: { $regex: q, $options: 'i' } },
          ],
        }
      : {};

    const [items, total] = await Promise.all([
      Member.find(query).select('-passwordHash').sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
      Member.countDocuments(query),
    ]);

    return NextResponse.json({ items, total, page, totalPages: Math.ceil(total / limit) || 1 });
  } catch (err) {
    return NextResponse.json({ error: 'Failed to load members.' }, { status: 500 });
  }
}

export async function POST(request) {
  const { admin, errorResponse } = await requireAdmin(['super_admin', 'admin']);
  if (errorResponse) return errorResponse;

  try {
    await connectDB();
    const body = await request.json();
    const { password, ...rest } = body;
    if (password && password.length >= 6) {
      rest.passwordHash = await bcrypt.hash(password, 12);
    }

    const created = await Member.create(rest);
    await recordAuditLog({
      admin,
      action: 'CREATE',
      module: 'members',
      targetId: created._id,
      details: `Added member ${created.fullName}`,
      request,
    });

    const sanitized = created.toObject();
    delete sanitized.passwordHash;
    return NextResponse.json({ item: sanitized }, { status: 201 });
  } catch (err) {
    if (err.code === 11000) {
      return NextResponse.json({ error: 'A member with this email already exists.' }, { status: 409 });
    }
    return NextResponse.json({ error: err.message || 'Failed to add member.' }, { status: 400 });
  }
}

export async function PUT(request) {
  const { admin, errorResponse } = await requireAdmin(['super_admin', 'admin']);
  if (errorResponse) return errorResponse;

  try {
    await connectDB();
    const { id, _id, password, ...rest } = await request.json();
    const targetId = id || _id;
    if (!targetId) return NextResponse.json({ error: 'Member ID is required.' }, { status: 400 });

    if (password && password.length >= 6) {
      rest.passwordHash = await bcrypt.hash(password, 12);
    }

    const updated = await Member.findByIdAndUpdate(targetId, rest, { new: true, runValidators: true }).select(
      '-passwordHash'
    );
    if (!updated) return NextResponse.json({ error: 'Member not found.' }, { status: 404 });

    await recordAuditLog({
      admin,
      action: 'UPDATE',
      module: 'members',
      targetId: updated._id,
      details: `Updated member ${updated.fullName}`,
      request,
    });

    return NextResponse.json({ item: updated });
  } catch (err) {
    return NextResponse.json({ error: err.message || 'Failed to update member.' }, { status: 400 });
  }
}

export async function DELETE(request) {
  const { admin, errorResponse } = await requireAdmin(['super_admin', 'admin']);
  if (errorResponse) return errorResponse;

  try {
    await connectDB();
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    if (!id) return NextResponse.json({ error: 'Member ID is required.' }, { status: 400 });

    const deleted = await Member.findByIdAndDelete(id);
    if (!deleted) return NextResponse.json({ error: 'Member not found.' }, { status: 404 });

    await recordAuditLog({
      admin,
      action: 'DELETE',
      module: 'members',
      targetId: id,
      details: `Deleted member ${deleted.fullName}`,
      request,
    });

    return NextResponse.json({ success: true });
  } catch (err) {
    return NextResponse.json({ error: 'Failed to delete member.' }, { status: 500 });
  }
}
