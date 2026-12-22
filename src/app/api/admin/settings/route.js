import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import connectDB from '@/lib/db';
import { requireAdmin } from '@/lib/auth';
import { WebsiteSettings } from '@/models';
import { recordAuditLog } from '@/lib/audit';

export async function GET() {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  try {
    await connectDB();
    let settings = await WebsiteSettings.findOne({ key: 'main' }).lean();
    if (!settings) {
      settings = await WebsiteSettings.create({ key: 'main' });
    }
    return NextResponse.json({ settings });
  } catch (err) {
    console.error('Settings GET error:', err);
    return NextResponse.json({ error: 'Failed to load website settings.' }, { status: 500 });
  }
}

function isValidHttpUrl(value) {
  if (!value) return true;
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export async function PUT(request) {
  const { admin, errorResponse } = await requireAdmin(['super_admin', 'admin']);
  if (errorResponse) return errorResponse;

  try {
    await connectDB();
    const body = await request.json();
    delete body._id;
    delete body.key;

    if (!isValidHttpUrl(body.googleMapsEmbedUrl)) {
      return NextResponse.json(
        { error: 'Google Maps Embed URL must be a valid http(s) URL.' },
        { status: 400 }
      );
    }
    if (!isValidHttpUrl(body.googleMapsLink)) {
      return NextResponse.json(
        { error: 'Google Maps Directions URL must be a valid http(s) URL.' },
        { status: 400 }
      );
    }

    const updated = await WebsiteSettings.findOneAndUpdate(
      { key: 'main' },
      { $set: body },
      { new: true, upsert: true, runValidators: true }
    );

    await recordAuditLog({
      admin,
      action: 'UPDATE',
      module: 'websiteSettings',
      targetId: updated._id,
      details: 'Updated website settings',
      request,
    });

    revalidatePath('/');
    revalidatePath('/about');
    revalidatePath('/contact');
    return NextResponse.json({ settings: updated });
  } catch (err) {
    console.error('Settings PUT error:', err);
    return NextResponse.json({ error: 'Failed to update website settings.' }, { status: 400 });
  }
}
