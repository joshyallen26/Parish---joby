import { NextResponse } from 'next/server';
import { z } from 'zod';
import connectDB from '@/lib/db';
import { WebsiteSettings } from '@/models';
import { checkRateLimit, getClientIp } from '@/lib/rateLimit';

const subSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
});

export async function POST(request) {
  try {
    const ip = getClientIp(request);
    const rate = checkRateLimit(`newsletter-sub:${ip}`, 10, 15 * 60 * 1000);
    if (!rate.allowed) {
      return NextResponse.json({ error: 'Too many requests. Please try again later.' }, { status: 429 });
    }

    const body = await request.json();
    const parsed = subSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.errors[0]?.message || 'Invalid email' }, { status: 400 });
    }

    const email = parsed.data.email.toLowerCase().trim();
    await connectDB();

    await WebsiteSettings.findOneAndUpdate(
      { key: 'main' },
      { $addToSet: { newsletterSubscribers: email } },
      { upsert: true }
    );

    return NextResponse.json({
      success: true,
      message: 'You have been subscribed to Bahrain Mar Thoma Parish updates.',
    });
  } catch (err) {
    console.error('Newsletter subscribe error:', err);
    return NextResponse.json({ error: 'Subscription failed. Please try again.' }, { status: 500 });
  }
}
