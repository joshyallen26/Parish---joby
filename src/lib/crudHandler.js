import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import connectDB from './db';
import { requireAdmin } from './auth';
import { recordAuditLog } from './audit';
import { slugify } from './utils';

export function createCrudHandlers({
  Model,
  moduleName,
  searchFields = ['title', 'name'],
  defaultSort = { createdAt: -1 },
  allowedRoles = ['super_admin', 'admin', 'content_editor', 'ministry_coordinator'],
  deleteRoles = ['super_admin', 'admin'],
  autoSlugFrom = null,
  populate = null,
  revalidatePaths = ['/'],
}) {
  async function GET(request) {
    const { errorResponse } = await requireAdmin(allowedRoles);
    if (errorResponse) return errorResponse;

    try {
      await connectDB();
      const { searchParams } = new URL(request.url);
      const q = searchParams.get('q')?.trim() || '';
      const page = Math.max(1, parseInt(searchParams.get('page') || '1', 10));
      const limit = Math.min(100, Math.max(1, parseInt(searchParams.get('limit') || '20', 10)));
      const status = searchParams.get('status');
      const category = searchParams.get('category');

      const query = {};
      if (q && searchFields.length > 0) {
        query.$or = searchFields.map((field) => ({
          [field]: { $regex: q, $options: 'i' },
        }));
      }
      if (status === 'published') query.isPublished = true;
      if (status === 'unpublished') query.isPublished = false;
      if (status === 'active') query.isActive = true;
      if (status === 'inactive') query.isActive = false;
      if (category && category !== 'all') query.category = category;

      let dbQuery = Model.find(query).sort(defaultSort).skip((page - 1) * limit).limit(limit);
      if (populate) {
        dbQuery = dbQuery.populate(populate);
      }

      const [items, total] = await Promise.all([dbQuery.lean(), Model.countDocuments(query)]);

      return NextResponse.json({
        items,
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit) || 1,
      });
    } catch (err) {
      console.error(`[${moduleName}] GET error:`, err);
      return NextResponse.json({ error: 'Failed to load records.' }, { status: 500 });
    }
  }

  async function POST(request) {
    const { admin, errorResponse } = await requireAdmin(allowedRoles);
    if (errorResponse) return errorResponse;

    try {
      await connectDB();
      const body = await request.json();

      if (autoSlugFrom && body[autoSlugFrom] && !body.slug) {
        body.slug = `${slugify(body[autoSlugFrom])}-${Date.now().toString(36).slice(-4)}`;
      }

      const created = await Model.create(body);

      await recordAuditLog({
        admin,
        action: 'CREATE',
        module: moduleName,
        targetId: created._id,
        details: `Created ${moduleName} record: ${created.title || created.name || created.serviceName || created._id}`,
        request,
      });

      revalidatePaths.forEach((p) => revalidatePath(p));
      return NextResponse.json({ item: created }, { status: 201 });
    } catch (err) {
      console.error(`[${moduleName}] POST error:`, err);
      if (err.code === 11000) {
        return NextResponse.json({ error: 'A record with this unique identifier already exists.' }, { status: 409 });
      }
      return NextResponse.json({ error: err.message || 'Failed to create record.' }, { status: 400 });
    }
  }

  async function PUT(request) {
    const { admin, errorResponse } = await requireAdmin(allowedRoles);
    if (errorResponse) return errorResponse;

    try {
      await connectDB();
      const body = await request.json();
      const { id, _id, ...updateData } = body;
      const targetId = id || _id;

      if (!targetId) {
        return NextResponse.json({ error: 'Record ID is required.' }, { status: 400 });
      }

      const updated = await Model.findByIdAndUpdate(targetId, updateData, {
        new: true,
        runValidators: true,
      });

      if (!updated) {
        return NextResponse.json({ error: 'Record not found.' }, { status: 404 });
      }

      await recordAuditLog({
        admin,
        action: 'UPDATE',
        module: moduleName,
        targetId: updated._id,
        details: `Updated ${moduleName} record: ${updated.title || updated.name || updated.serviceName || updated._id}`,
        request,
      });

      revalidatePaths.forEach((p) => revalidatePath(p));
      return NextResponse.json({ item: updated });
    } catch (err) {
      console.error(`[${moduleName}] PUT error:`, err);
      if (err.code === 11000) {
        return NextResponse.json({ error: 'Duplicate value violates unique constraint.' }, { status: 409 });
      }
      return NextResponse.json({ error: err.message || 'Failed to update record.' }, { status: 400 });
    }
  }

  async function DELETE(request) {
    const { admin, errorResponse } = await requireAdmin(deleteRoles);
    if (errorResponse) return errorResponse;

    try {
      await connectDB();
      const { searchParams } = new URL(request.url);
      const id = searchParams.get('id');

      if (!id) {
        return NextResponse.json({ error: 'Record ID is required.' }, { status: 400 });
      }

      const deleted = await Model.findByIdAndDelete(id);
      if (!deleted) {
        return NextResponse.json({ error: 'Record not found.' }, { status: 404 });
      }

      await recordAuditLog({
        admin,
        action: 'DELETE',
        module: moduleName,
        targetId: id,
        details: `Deleted ${moduleName} record: ${deleted.title || deleted.name || deleted.serviceName || id}`,
        request,
      });

      revalidatePaths.forEach((p) => revalidatePath(p));
      return NextResponse.json({ success: true });
    } catch (err) {
      console.error(`[${moduleName}] DELETE error:`, err);
      return NextResponse.json({ error: 'Failed to delete record.' }, { status: 500 });
    }
  }

  return { GET, POST, PUT, DELETE };
}
