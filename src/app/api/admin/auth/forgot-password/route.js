import crypto from 'crypto';
import { NextResponse } from 'next/server';
import { z } from 'zod';
import connectDB from '@/lib/db';
import { Admin } from '@/models';
import { sendEmail } from '@/lib/mailer';
import { checkRateLimit, getClientIp } from '@/lib/rateLimit';
import { recordAuditLog } from '@/lib/audit';

const forgotSchema = z.object({
  email: z.string().email('Valid email is required'),
});

export async function POST(request) {
  try {
    const ip = getClientIp(request);
    const rate = checkRateLimit(`forgot-pw:${ip}`, 5, 15 * 60 * 1000);
    if (!rate.allowed) {
      return NextResponse.json(
        { error: `Too many requests. Try again in ${rate.retryAfterSeconds} seconds.` },
        { status: 429 }
      );
    }

    const body = await request.json();
    const parsed = forgotSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Valid email is required.' }, { status: 400 });
    }

    await connectDB();
    const admin = await Admin.findOne({ email: parsed.data.email.toLowerCase().trim(), isActive: true });

    if (!admin) {
      return NextResponse.json({
        message: 'If an active administrator account matches this email, a reset link has been sent.',
      });
    }

    const rawToken = crypto.randomBytes(32).toString('hex');
    const hashedToken = crypto.createHash('sha256').update(rawToken).digest('hex');

    admin.resetToken = hashedToken;
    admin.resetTokenExpiry = new Date(Date.now() + 60 * 60 * 1000); // 1 hour
    await admin.save();

    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
    const resetUrl = `${siteUrl}/admin/reset-password?token=${rawToken}`;

    try {
      await sendEmail({
        to: admin.email,
        subject: 'Password Reset - Bahrain Mar Thoma Parish Admin',
        text: `Hello ${admin.name},\n\nYou requested a password reset. Open this link within 1 hour:\n${resetUrl}\n\nIf you did not request this, please ignore this email.`,
        html: `
          <div style="font-family: sans-serif; max-width: 560px; margin: 0 auto; color: #263746;">
            <h2>Bahrain Mar Thoma Parish - Admin Password Reset</h2>
            <p>Hello ${admin.name},</p>
            <p>You requested a password reset for your administrator account. Click the button below within 1 hour:</p>
            <p style="margin: 24px 0;">
              <a href="${resetUrl}" style="background:#263746;color:#ffffff;padding:12px 24px;text-decoration:none;border-radius:6px;display:inline-block;">Reset Password</a>
            </p>
            <p style="font-size:13px;color:#505B63;">If you did not request this, you may safely ignore this email.</p>
          </div>
        `,
      });
    } catch (emailErr) {
      console.error('Reset email error:', emailErr);
      return NextResponse.json(
        { error: 'Unable to send reset email. Please verify SMTP configuration.' },
        { status: 502 }
      );
    }

    await recordAuditLog({
      admin: { id: admin._id, name: admin.name, email: admin.email },
      action: 'PASSWORD_RESET_REQUEST',
      module: 'auth',
      details: 'Password reset email sent',
      request,
    });

    return NextResponse.json({
      message: 'If an active administrator account matches this email, a reset link has been sent.',
    });
  } catch (err) {
    console.error('Forgot password error:', err);
    return NextResponse.json({ error: 'Unable to process password reset request.' }, { status: 500 });
  }
}
