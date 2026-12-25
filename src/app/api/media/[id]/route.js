import { NextResponse } from 'next/server';
import mongoose from 'mongoose';
import connectDB from '@/lib/db';
import { Media } from '@/models';

export async function GET(_request, context) {
  try {
    const { id } = await context.params;
    if (!id || !mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ error: 'Invalid media ID.' }, { status: 400 });
    }

    await connectDB();
    const media = await Media.findById(id).lean();
    if (!media || !media.data) {
      return NextResponse.json({ error: 'Media not found.' }, { status: 404 });
    }

    const body = Buffer.isBuffer(media.data)
      ? media.data
      : Buffer.from(media.data.buffer || media.data);

    return new NextResponse(body, {
      status: 200,
      headers: {
        'Content-Type': media.mimeType || 'application/octet-stream',
        'Content-Length': String(body.length),
        'Content-Disposition': `inline; filename="${encodeURIComponent(media.filename || 'file')}"`,
        'Cache-Control': 'public, max-age=31536000, immutable',
      },
    });
  } catch (err) {
    console.error('Media serve error:', err);
    return NextResponse.json({ error: 'Failed to load media.' }, { status: 500 });
  }
}
