import { NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import { requireAdmin } from '@/lib/auth';
import { recordAuditLog } from '@/lib/audit';
import {
  Media,
  Page,
  Banner,
  Event,
  Ministry,
  Leadership,
  BibleReflection,
  Announcement,
  Newsletter,
  ParishForm,
  WebsiteSettings,
} from '@/models';

export async function GET(request) {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  try {
    await connectDB();
    const { searchParams } = new URL(request.url);
    const q = searchParams.get('q')?.trim() || '';
    const folder = searchParams.get('folder')?.trim() || '';
    const resourceType = searchParams.get('resourceType')?.trim() || '';

    const query = {};
    if (q) {
      query.$or = [
        { filename: { $regex: q, $options: 'i' } },
        { title: { $regex: q, $options: 'i' } },
        { altText: { $regex: q, $options: 'i' } },
        { caption: { $regex: q, $options: 'i' } },
      ];
    }
    if (folder && folder !== 'all') query.folder = folder;
    if (resourceType && resourceType !== 'all') query.resourceType = resourceType;

    const [items, folders] = await Promise.all([
      Media.find(query).select('-data').sort({ createdAt: -1 }).limit(120).lean(),
      Media.distinct('folder'),
    ]);

    return NextResponse.json({
      items: items.map((m) => ({
        ...m,
        url: `/api/media/${m._id}`,
      })),
      folders: folders.filter(Boolean).sort(),
    });
  } catch (err) {
    console.error('Media GET error:', err);
    return NextResponse.json({ error: 'Failed to load media library.' }, { status: 500 });
  }
}

export async function PUT(request) {
  const { admin, errorResponse } = await requireAdmin([
    'super_admin',
    'admin',
    'content_editor',
    'ministry_coordinator',
  ]);
  if (errorResponse) return errorResponse;

  try {
    await connectDB();
    const body = await request.json();
    const id = body.id || body._id;
    if (!id) {
      return NextResponse.json({ error: 'Media ID is required.' }, { status: 400 });
    }

    const updated = await Media.findByIdAndUpdate(
      id,
      {
        $set: {
          title: body.title ?? '',
          altText: body.altText ?? '',
          caption: body.caption ?? '',
          folder: body.folder || 'bahrain-parish',
          ...(body.filename ? { filename: body.filename.trim() } : {}),
        },
      },
      { new: true }
    )
      .select('-data')
      .lean();

    if (!updated) {
      return NextResponse.json({ error: 'Media item not found.' }, { status: 404 });
    }

    await recordAuditLog({
      admin,
      action: 'UPDATE',
      module: 'media',
      targetId: id,
      details: `Updated media metadata "${updated.title || updated.filename}"`,
      request,
    });

    return NextResponse.json({ item: { ...updated, url: `/api/media/${updated._id}` } });
  } catch (err) {
    console.error('Media PUT error:', err);
    return NextResponse.json({ error: 'Failed to update media metadata.' }, { status: 400 });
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
      return NextResponse.json({ error: 'Media ID is required.' }, { status: 400 });
    }

    const mediaUrl = `/api/media/${id}`;
    const urlRegex = new RegExp(mediaUrl.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));

    const [inPages, inBanners, inEvents, inMinistries, inLeaders, inReflections, inAnnouncements, inNewsletters, inForms, inSettings] =
      await Promise.all([
        Page.exists({ $or: [{ imageUrl: urlRegex }, { 'sections.imageUrl': urlRegex }, { content: urlRegex }, { 'sections.body': urlRegex }] }),
        Banner.exists({ imageUrl: urlRegex }),
        Event.exists({ imageUrl: urlRegex }),
        Ministry.exists({ imageUrl: urlRegex }),
        Leadership.exists({ photoUrl: urlRegex }),
        BibleReflection.exists({ imageUrl: urlRegex }),
        Announcement.exists({ imageUrl: urlRegex }),
        Newsletter.exists({ $or: [{ coverImageUrl: urlRegex }, { pdfUrl: urlRegex }] }),
        ParishForm.exists({ fileUrl: urlRegex }),
        WebsiteSettings.exists({
          $or: [{ logoUrl: urlRegex }, { welcomeImageUrl: urlRegex }, { aboutImageUrl: urlRegex }],
        }),
      ]);

    const usedIn = [];
    if (inPages) usedIn.push('Pages');
    if (inBanners) usedIn.push('Hero Banners');
    if (inEvents) usedIn.push('Events');
    if (inMinistries) usedIn.push('Ministries');
    if (inLeaders) usedIn.push('Leadership');
    if (inReflections) usedIn.push('Word of God');
    if (inAnnouncements) usedIn.push('Announcements');
    if (inNewsletters) usedIn.push('Newsletters');
    if (inForms) usedIn.push('Parish Forms');
    if (inSettings) usedIn.push('Website Settings');

    if (usedIn.length > 0) {
      return NextResponse.json(
        { error: `Cannot delete: this file is currently used in ${usedIn.join(', ')}.` },
        { status: 409 }
      );
    }

    const deleted = await Media.findByIdAndDelete(id);
    if (!deleted) {
      return NextResponse.json({ error: 'Media item not found.' }, { status: 404 });
    }

    await recordAuditLog({
      admin,
      action: 'DELETE',
      module: 'media',
      targetId: id,
      details: `Deleted media "${deleted.filename}"`,
      request,
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('Media DELETE error:', err);
    return NextResponse.json({ error: 'Failed to delete media.' }, { status: 500 });
  }
}
