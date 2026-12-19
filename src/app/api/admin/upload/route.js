import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { uploadBufferToCloudinary } from '@/lib/cloudinary';
import { recordAuditLog } from '@/lib/audit';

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

    const result = await uploadBufferToCloudinary(buffer, {
      folder: String(folder).replace(/[^a-zA-Z0-9/_-]/g, ''),
      resourceType: isImage ? 'image' : 'raw',
      filename: file.name,
    });

    await recordAuditLog({
      admin,
      action: 'UPLOAD',
      module: 'media',
      targetId: result.publicId,
      details: `Uploaded file ${file.name} (${file.type})`,
      request,
    });

    return NextResponse.json({
      url: result.url,
      publicId: result.publicId,
      format: result.format,
      bytes: result.bytes,
      resourceType: result.resourceType,
    });
  } catch (err) {
    console.error('Upload error:', err);
    return NextResponse.json(
      { error: err.message || 'File upload failed. Verify Cloudinary configuration.' },
      { status: 500 }
    );
  }
}
