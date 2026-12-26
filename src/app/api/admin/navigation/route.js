import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import connectDB from '@/lib/db';
import { requireAdmin } from '@/lib/auth';
import { NavigationItem } from '@/models';
import { DEFAULT_NAV_ITEMS } from '@/lib/publicData';
import { recordAuditLog } from '@/lib/audit';

function isValidMenuHref(href) {
  if (!href || typeof href !== 'string') return false;
  const trimmed = href.trim();
  if (trimmed.startsWith('/') || trimmed.startsWith('#')) return true;
  try {
    const u = new URL(trimmed);
    return u.protocol === 'https:' || u.protocol === 'http:';
  } catch {
    return false;
  }
}

export async function GET() {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  try {
    await connectDB();
    let items = await NavigationItem.find().sort({ order: 1, createdAt: 1 }).lean();
    if (items.length === 0) {
      await NavigationItem.insertMany(DEFAULT_NAV_ITEMS);
      items = await NavigationItem.find().sort({ order: 1, createdAt: 1 }).lean();
    }
    return NextResponse.json({ items });
  } catch (err) {
    console.error('Navigation GET error:', err);
    return NextResponse.json({ error: 'Failed to load navigation items.' }, { status: 500 });
  }
}

export async function POST(request) {
  const { admin, errorResponse } = await requireAdmin(['super_admin', 'admin']);
  if (errorResponse) return errorResponse;

  try {
    await connectDB();
    const body = await request.json();

    if (body.action === 'seed_defaults') {
      const count = await NavigationItem.countDocuments();
      if (count === 0) {
        await NavigationItem.insertMany(DEFAULT_NAV_ITEMS);
      }
      const items = await NavigationItem.find().sort({ order: 1, createdAt: 1 }).lean();
      revalidatePath('/', 'layout');
      return NextResponse.json({ items });
    }

    const label = body.label?.trim();
    const href = body.href?.trim();
    if (!label || !href) {
      return NextResponse.json({ error: 'Menu label and link are required.' }, { status: 400 });
    }
    if (!isValidMenuHref(href)) {
      return NextResponse.json(
        { error: 'Link must start with /, #, http://, or https://.' },
        { status: 400 }
      );
    }

    const duplicate = await NavigationItem.findOne({
      label: { $regex: `^${label.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, $options: 'i' },
    }).lean();
    if (duplicate) {
      return NextResponse.json({ error: `A menu named "${label}" already exists.` }, { status: 409 });
    }

    const children = Array.isArray(body.children)
      ? body.children
          .filter((c) => c.label?.trim() && isValidMenuHref(c.href))
          .map((c, idx) => ({
            label: c.label.trim(),
            href: c.href.trim(),
            openInNewTab: Boolean(c.openInNewTab),
            order: Number(c.order ?? idx + 1),
            isEnabled: c.isEnabled !== false,
          }))
      : [];

    const created = await NavigationItem.create({
      label,
      href,
      type: body.type === 'dropdown' ? 'dropdown' : 'link',
      openInNewTab: Boolean(body.openInNewTab),
      order: Number(body.order || 0),
      isEnabled: body.isEnabled !== false,
      children,
    });

    await recordAuditLog({
      admin,
      action: 'CREATE',
      module: 'navigation',
      targetId: created._id,
      details: `Created navigation item "${created.label}"`,
      request,
    });

    revalidatePath('/', 'layout');
    return NextResponse.json({ item: created }, { status: 201 });
  } catch (err) {
    console.error('Navigation POST error:', err);
    return NextResponse.json({ error: err.message || 'Failed to create menu item.' }, { status: 400 });
  }
}

export async function PUT(request) {
  const { admin, errorResponse } = await requireAdmin(['super_admin', 'admin']);
  if (errorResponse) return errorResponse;

  try {
    await connectDB();
    const body = await request.json();

    // Bulk reorder
    if (Array.isArray(body.reorder)) {
      await Promise.all(
        body.reorder.map((entry, idx) =>
          NavigationItem.findByIdAndUpdate(entry.id, { $set: { order: entry.order ?? idx + 1 } })
        )
      );
      revalidatePath('/', 'layout');
      return NextResponse.json({ ok: true });
    }

    const id = body.id || body._id;
    if (!id) {
      return NextResponse.json({ error: 'Menu item ID is required.' }, { status: 400 });
    }

    const label = body.label?.trim();
    const href = body.href?.trim();
    if (!label || !href) {
      return NextResponse.json({ error: 'Menu label and link are required.' }, { status: 400 });
    }
    if (!isValidMenuHref(href)) {
      return NextResponse.json(
        { error: 'Link must start with /, #, http://, or https://.' },
        { status: 400 }
      );
    }

    const children = Array.isArray(body.children)
      ? body.children
          .filter((c) => c.label?.trim() && isValidMenuHref(c.href))
          .map((c, idx) => ({
            label: c.label.trim(),
            href: c.href.trim(),
            openInNewTab: Boolean(c.openInNewTab),
            order: Number(c.order ?? idx + 1),
            isEnabled: c.isEnabled !== false,
          }))
      : [];

    const updated = await NavigationItem.findByIdAndUpdate(
      id,
      {
        $set: {
          label,
          href,
          type: body.type === 'dropdown' ? 'dropdown' : 'link',
          openInNewTab: Boolean(body.openInNewTab),
          order: Number(body.order || 0),
          isEnabled: body.isEnabled !== false,
          children,
        },
      },
      { new: true, runValidators: true }
    );

    if (!updated) {
      return NextResponse.json({ error: 'Menu item not found.' }, { status: 404 });
    }

    await recordAuditLog({
      admin,
      action: 'UPDATE',
      module: 'navigation',
      targetId: updated._id,
      details: `Updated navigation item "${updated.label}"`,
      request,
    });

    revalidatePath('/', 'layout');
    return NextResponse.json({ item: updated });
  } catch (err) {
    console.error('Navigation PUT error:', err);
    return NextResponse.json({ error: err.message || 'Failed to update menu item.' }, { status: 400 });
  }
}

export async function DELETE(request) {
  const { admin, errorResponse } = await requireAdmin(['super_admin', 'admin']);
  if (errorResponse) return errorResponse;

  try {
    await connectDB();
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    if (!id) {
      return NextResponse.json({ error: 'Menu item ID is required.' }, { status: 400 });
    }

    const deleted = await NavigationItem.findByIdAndDelete(id);
    if (!deleted) {
      return NextResponse.json({ error: 'Menu item not found.' }, { status: 404 });
    }

    await recordAuditLog({
      admin,
      action: 'DELETE',
      module: 'navigation',
      targetId: id,
      details: `Deleted navigation item "${deleted.label}"`,
      request,
    });

    revalidatePath('/', 'layout');
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('Navigation DELETE error:', err);
    return NextResponse.json({ error: 'Failed to delete menu item.' }, { status: 500 });
  }
}
