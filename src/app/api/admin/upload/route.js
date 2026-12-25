import { NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import { requireAdmin } from '@/lib/auth';
import { recordAuditLog } from '@/lib/audit';
import { Media } from '@/models';

const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
const ALLOWED_DOC_TYPES = [
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
];
const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

export async function POST(request) {
  const { admin, errorResponse } = await requireAdmin([
    'super_admin',
    'admin',
    'content_editor',
    'ministry_coordinator',
  ]);
  if (errorResponse) return errorResponse;

  try {
    const formData = await request.formData();
    const file = formData.get('file');
    const folder = formData.get('folder') || 'bahrain-parish';

    if (!file || typeof file === 'string') {
      return NextResponse.json({ error: 'No file provided.' }, { status: 400 });
    }

    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json({ error: 'File size exceeds 10MB limit.' }, { status: 400 });
    }

    const isImage = ALLOWED_IMAGE_TYPES.includes(file.type);
    const isDoc = ALLOWED_DOC_TYPES.includes(file.type);

    if (!isImage && !isDoc) {
      return NextResponse.json(
        { error: 'Unsupported file type. Allowed: JPG, PNG, WEBP, GIF, PDF, DOC, DOCX.' },
        { status: 400 }
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const safeFolder = String(folder).replace(/[^a-zA-Z0-9/_-]/g, '');
    const resourceType = isImage ? 'image' : 'raw';

    await connectDB();
    const media = await Media.create({
      filename: file.name || 'upload',
      mimeType: file.type,
      size: file.size,
      folder: safeFolder,
      resourceType,
      data: buffer,
      uploadedBy: admin._id,
    });

    const id = media._id.toString();
    const url = `/api/media/${id}`;
    const ext = file.name?.includes('.') ? file.name.split('.').pop().toLowerCase() : '';

    await recordAuditLog({
      admin,
      action: 'UPLOAD',
      module: 'media',
      targetId: id,
      details: `Uploaded file ${file.name} (${file.type})`,
      request,
    });

    return NextResponse.json({
      url,
      publicId: id,
      format: ext,
      bytes: file.size,
      resourceType,
    });
  } catch (err) {
    console.error('Upload error:', err);
    return NextResponse.json(
      { error: err.message || 'File upload failed.' },
      { status: 500 }
    );
  }
}
