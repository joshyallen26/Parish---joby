import { NextResponse } from 'next/server';
import { ADMIN_COOKIE_NAME, getAdminSession } from '@/lib/auth';
import { recordAuditLog } from '@/lib/audit';

export async function POST(request) {
  const admin = await getAdminSession();
  if (admin) {
    await recordAuditLog({
      admin,
      action: 'LOGOUT',
      module: 'auth',
      details: 'Administrator signed out',
      request,
    });
  }

  const response = NextResponse.json({ success: true });
  response.cookies.set(ADMIN_COOKIE_NAME, '', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 0,
  });
  return response;
}
