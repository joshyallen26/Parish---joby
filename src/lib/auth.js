import { SignJWT, jwtVerify } from 'jose';
import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import connectDB from './db';
import { Admin, Member } from '@/models';

export const ADMIN_COOKIE_NAME = 'bmtp_admin_token';
export const MEMBER_COOKIE_NAME = 'bmtp_member_token';

function getSecretKey() {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    if (process.env.NODE_ENV === 'production') {
      throw new Error('JWT_SECRET environment variable is required in production.');
    }
    return new TextEncoder().encode('dev-only-insecure-secret-change-me');
  }
  return new TextEncoder().encode(secret);
}

export async function signToken(payload, expiresIn = '7d') {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime(expiresIn)
    .sign(getSecretKey());
}

export async function verifyToken(token) {
  try {
    const { payload } = await jwtVerify(token, getSecretKey());
    return payload;
  } catch {
    return null;
  }
}

export function getCookieOptions(maxAgeSeconds = 60 * 60 * 24 * 7) {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: maxAgeSeconds,
  };
}

export async function getAdminSession() {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
    if (!token) return null;

    const payload = await verifyToken(token);
    if (!payload || !payload.id || payload.type !== 'admin') return null;

    await connectDB();
    const admin = await Admin.findById(payload.id).select('-passwordHash -resetToken -resetTokenExpiry').lean();
    if (!admin || !admin.isActive) return null;

    return {
      id: admin._id.toString(),
      username: admin.username,
      email: admin.email,
      name: admin.name,
      role: admin.role,
    };
  } catch {
    return null;
  }
}

export async function requireAdmin(allowedRoles = []) {
  const admin = await getAdminSession();
  if (!admin) {
    return {
      admin: null,
      errorResponse: NextResponse.json({ error: 'Unauthorized. Please sign in.' }, { status: 401 }),
    };
  }

  if (allowedRoles.length > 0 && !allowedRoles.includes(admin.role)) {
    return {
      admin: null,
      errorResponse: NextResponse.json(
        { error: 'Forbidden. You do not have permission for this action.' },
        { status: 403 }
      ),
    };
  }

  return { admin, errorResponse: null };
}

export async function getMemberSession() {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(MEMBER_COOKIE_NAME)?.value;
    if (!token) return null;

    const payload = await verifyToken(token);
    if (!payload || !payload.id || payload.type !== 'member') return null;

    await connectDB();
    const member = await Member.findById(payload.id).select('-passwordHash').lean();
    if (!member || !member.isActive) return null;

    return {
      id: member._id.toString(),
      fullName: member.fullName,
      email: member.email,
      membershipId: member.membershipId,
      familyName: member.familyName,
      area: member.area,
    };
  } catch {
    return null;
  }
}
