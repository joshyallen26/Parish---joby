import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import connectDB from '@/lib/db';
import { Admin } from '@/models';
import { ADMIN_COOKIE_NAME, getCookieOptions, signToken } from '@/lib/auth';
import { checkRateLimit, getClientIp } from '@/lib/rateLimit';
import { recordAuditLog } from '@/lib/audit';

const loginSchema = z.object({
  identifier: z.string().min(2, 'Username or email is required'),
  password: z.string().min(6, 'Password is required'),
});

export async function POST(request) {
  try {
    const ip = getClientIp(request);
    const rate = checkRateLimit(`admin-login:${ip}`, 10, 15 * 60 * 1000);
    if (!rate.allowed) {
      return NextResponse.json(
        { error: `Too many login attempts. Please try again in ${rate.retryAfterSeconds} seconds.` },
        { status: 429 }
      );
    }

    const body = await request.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.errors[0]?.message || 'Invalid input' }, { status: 400 });
    }

    const { identifier, password } = parsed.data;
    const normalized = identifier.trim().toLowerCase();

    await connectDB();
    const admin = await Admin.findOne({
      $or: [{ email: normalized }, { username: normalized }],
    });

    if (!admin || !admin.isActive) {
      return NextResponse.json({ error: 'Invalid credentials or account inactive.' }, { status: 401 });
    }

    const isMatch = await bcrypt.compare(password, admin.passwordHash);
    if (!isMatch) {
      return NextResponse.json({ error: 'Invalid credentials.' }, { status: 401 });
    }

    admin.lastLoginAt = new Date();
    await admin.save();

    const token = await signToken({
      id: admin._id.toString(),
      role: admin.role,
      type: 'admin',
    });

    await recordAuditLog({
      admin: { id: admin._id, name: admin.name, email: admin.email },
      action: 'LOGIN',
      module: 'auth',
      details: 'Administrator signed in',
      request,
    });

    const response = NextResponse.json({
      admin: {
        id: admin._id.toString(),
        username: admin.username,
        email: admin.email,
        name: admin.name,
        role: admin.role,
      },
    });

    response.cookies.set(ADMIN_COOKIE_NAME, token, getCookieOptions());
    return response;
  } catch (err) {
    console.error('Admin login error:', err);
    const message = err?.message || '';
    let clientError = 'Authentication failed. Check server configuration.';

    if (message.includes('MONGODB_URI')) {
      clientError = 'Server configuration error: MONGODB_URI is not set.';
    } else if (message.includes('JWT_SECRET')) {
      clientError = 'Server configuration error: JWT_SECRET is not set.';
    } else if (
      err?.name === 'MongooseServerSelectionError' ||
      err?.name === 'MongoServerSelectionError' ||
      message.includes('timed out') ||
      message.includes('ENOTFOUND') ||
      message.includes('ECONNREFUSED')
    ) {
      clientError = 'Database connection failed. Check MONGODB_URI and MongoDB Atlas Network Access (0.0.0.0/0).';
    } else if (err?.code === 8000 || message.includes('bad auth')) {
      clientError = 'Database authentication failed. Check the username and password in MONGODB_URI.';
    }

    return NextResponse.json({ error: clientError }, { status: 500 });
  }
}
