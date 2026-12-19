import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import { NextResponse } from 'next/server';
import { z } from 'zod';
import connectDB from '@/lib/db';
import { Admin } from '@/models';
import { recordAuditLog } from '@/lib/audit';

const resetSchema = z.object({
  token: z.string().min(10, 'Reset token is required'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
});

export async function POST(request) {
  try {
    const body = await request.json();
    const parsed = resetSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.errors[0]?.message || 'Invalid input' }, { status: 400 });
    }

    const hashedToken = crypto.createHash('sha256').update(parsed.data.token).digest('hex');

    await connectDB();
    const admin = await Admin.findOne({
      resetToken: hashedToken,
      resetTokenExpiry: { $gt: new Date() },
      isActive: true,
    });

    if (!admin) {
      return NextResponse.json({ error: 'Invalid or expired reset token.' }, { status: 400 });
    }

    admin.passwordHash = await bcrypt.hash(parsed.data.password, 12);
    admin.resetToken = null;
    admin.resetTokenExpiry = null;
    await admin.save();

    await recordAuditLog({
      admin: { id: admin._id, name: admin.name, email: admin.email },
      action: 'PASSWORD_RESET_COMPLETE',
      module: 'auth',
      details: 'Administrator password was reset',
      request,
    });

    return NextResponse.json({ message: 'Password reset successful. You may now sign in.' });
  } catch (err) {
    console.error('Reset password error:', err);
    return NextResponse.json({ error: 'Failed to reset password.' }, { status: 500 });
  }
}
