import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import connectDB from '@/lib/db';
import { requireAdmin } from '@/lib/auth';
import { Admin } from '@/models';
import { recordAuditLog } from '@/lib/audit';

export async function GET(request) {
  const { errorResponse } = await requireAdmin(['super_admin']);
  if (errorResponse) return errorResponse;

  try {
    await connectDB();
    const { searchParams } = new URL(request.url);
    const q = searchParams.get('q')?.trim() || '';
    const query = q
      ? {
          $or: [
            { name: { $regex: q, $options: 'i' } },
            { email: { $regex: q, $options: 'i' } },
            { username: { $regex: q, $options: 'i' } },
          ],
        }
      : {};

    const items = await Admin.find(query)
      .select('-passwordHash -resetToken -resetTokenExpiry')
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json({ items, total: items.length, page: 1, totalPages: 1 });
  } catch (err) {
    console.error('Admin users GET error:', err);
    return NextResponse.json({ error: 'Failed to load admin users.' }, { status: 500 });
  }
}

export async function POST(request) {
  const { admin, errorResponse } = await requireAdmin(['super_admin']);
  if (errorResponse) return errorResponse;

  try {
    await connectDB();
    const { username, email, name, password, role, isActive } = await request.json();

    if (!username || !email || !name || !password || password.length < 8) {
      return NextResponse.json(
        { error: 'Username, email, name, and password (min 8 chars) are required.' },
        { status: 400 }
      );
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const created = await Admin.create({
      username: username.toLowerCase().trim(),
      email: email.toLowerCase().trim(),
      name: name.trim(),
      passwordHash,
      role: role || 'content_editor',
      isActive: isActive !== undefined ? Boolean(isActive) : true,
    });

    await recordAuditLog({
      admin,
      action: 'CREATE',
      module: 'adminUsers',
      targetId: created._id,
      details: `Created admin user ${created.email} (${created.role})`,
      request,
    });

    const sanitized = created.toObject();
    delete sanitized.passwordHash;
    return NextResponse.json({ item: sanitized }, { status: 201 });
  } catch (err) {
    if (err.code === 11000) {
      return NextResponse.json({ error: 'Username or email already exists.' }, { status: 409 });
    }
    return NextResponse.json({ error: err.message || 'Failed to create admin user.' }, { status: 400 });
  }
}

export async function PUT(request) {
  const { admin, errorResponse } = await requireAdmin(['super_admin']);
  if (errorResponse) return errorResponse;

  try {
    await connectDB();
    const { id, _id, name, email, username, role, isActive, password } = await request.json();
    const targetId = id || _id;
    if (!targetId) return NextResponse.json({ error: 'Admin ID is required.' }, { status: 400 });

    const updateData = {};
    if (name !== undefined) updateData.name = name.trim();
    if (email !== undefined) updateData.email = email.toLowerCase().trim();
    if (username !== undefined) updateData.username = username.toLowerCase().trim();
    if (role !== undefined) updateData.role = role;
    if (isActive !== undefined) updateData.isActive = Boolean(isActive);
    if (password && password.length >= 8) {
      updateData.passwordHash = await bcrypt.hash(password, 12);
    }

    const updated = await Admin.findByIdAndUpdate(targetId, updateData, {
      new: true,
      runValidators: true,
    }).select('-passwordHash -resetToken -resetTokenExpiry');

    if (!updated) return NextResponse.json({ error: 'Admin user not found.' }, { status: 404 });

    await recordAuditLog({
      admin,
      action: 'UPDATE',
      module: 'adminUsers',
      targetId: updated._id,
      details: `Updated admin user ${updated.email}`,
      request,
    });

    return NextResponse.json({ item: updated });
  } catch (err) {
    return NextResponse.json({ error: err.message || 'Failed to update admin user.' }, { status: 400 });
  }
}

export async function DELETE(request) {
  const { admin, errorResponse } = await requireAdmin(['super_admin']);
  if (errorResponse) return errorResponse;

  try {
    await connectDB();
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    if (!id) return NextResponse.json({ error: 'Admin ID is required.' }, { status: 400 });
    if (id === admin.id) {
      return NextResponse.json({ error: 'You cannot delete your own account.' }, { status: 400 });
    }

    const deleted = await Admin.findByIdAndDelete(id);
    if (!deleted) return NextResponse.json({ error: 'Admin user not found.' }, { status: 404 });

    await recordAuditLog({
      admin,
      action: 'DELETE',
      module: 'adminUsers',
      targetId: id,
      details: `Deleted admin user ${deleted.email}`,
      request,
    });

    return NextResponse.json({ success: true });
  } catch (err) {
    return NextResponse.json({ error: 'Failed to delete admin user.' }, { status: 500 });
  }
}
