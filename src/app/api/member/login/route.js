import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import connectDB from '@/lib/db';
import { Member } from '@/models';
import { MEMBER_COOKIE_NAME, getCookieOptions, signToken } from '@/lib/auth';
import { checkRateLimit, getClientIp } from '@/lib/rateLimit';

const memberLoginSchema = z.object({
  email: z.string().email('Valid email is required'),
  password: z.string().min(4, 'Password is required'),
});

export async function POST(request) {
  try {
    const ip = getClientIp(request);
    const rate = checkRateLimit(`member-login:${ip}`, 10, 15 * 60 * 1000);
    if (!rate.allowed) {
      return NextResponse.json(
        { error: `Too many attempts. Try again in ${rate.retryAfterSeconds} seconds.` },
        { status: 429 }
      );
    }

    const body = await request.json();
    const parsed = memberLoginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.errors[0]?.message || 'Invalid credentials' }, { status: 400 });
    }

    await connectDB();
    const member = await Member.findOne({
      email: parsed.data.email.toLowerCase().trim(),
      isActive: true,
    });

    if (!member || !member.passwordHash) {
      return NextResponse.json({ error: 'Invalid email or password.' }, { status: 401 });
    }

    const valid = await bcrypt.compare(parsed.data.password, member.passwordHash);
    if (!valid) {
      return NextResponse.json({ error: 'Invalid email or password.' }, { status: 401 });
    }

    const token = await signToken({
      id: member._id.toString(),
      type: 'member',
    });

    const response = NextResponse.json({
      member: {
        id: member._id.toString(),
        fullName: member.fullName,
        email: member.email,
        membershipId: member.membershipId,
        familyName: member.familyName,
        area: member.area,
      },
    });
    response.cookies.set(MEMBER_COOKIE_NAME, token, getCookieOptions());
    return response;
  } catch (err) {
    console.error('Member login error:', err);
    return NextResponse.json({ error: 'Sign in failed.' }, { status: 500 });
  }
}
