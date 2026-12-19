import { NextResponse } from 'next/server';
import { z } from 'zod';
import connectDB from '@/lib/db';
import { ContactEnquiry, WebsiteSettings } from '@/models';
import { sendEmail } from '@/lib/mailer';
import { checkRateLimit, getClientIp } from '@/lib/rateLimit';

const contactSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Please provide a valid email address'),
  phone: z.string().optional().default(''),
  subject: z.string().min(3, 'Subject is required'),
  message: z.string().min(10, 'Message must be at least 10 characters'),
});

export async function POST(request) {
  try {
    const ip = getClientIp(request);
    const rate = checkRateLimit(`contact:${ip}`, 8, 15 * 60 * 1000);
    if (!rate.allowed) {
      return NextResponse.json(
        { error: `Too many submissions. Please wait ${rate.retryAfterSeconds} seconds.` },
        { status: 429 }
      );
    }

    const body = await request.json();
    const parsed = contactSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.errors[0]?.message || 'Invalid form data' }, { status: 400 });
    }

    await connectDB();
    const enquiry = await ContactEnquiry.create(parsed.data);

    const settings = await WebsiteSettings.findOne({ key: 'main' }).lean();
    const recipient =
      process.env.CONTACT_RECIPIENT_EMAIL || settings?.email || process.env.SMTP_USER;

    if (!recipient) {
      return NextResponse.json(
        {
          saved: true,
          emailSent: false,
          error: 'Enquiry was saved, but parish email recipient is not configured.',
        },
        { status: 502 }
      );
    }

    try {
      await sendEmail({
        to: recipient,
        replyTo: parsed.data.email,
        subject: `[Parish Contact] ${parsed.data.subject}`,
        text: `Name: ${parsed.data.name}\nEmail: ${parsed.data.email}\nPhone: ${parsed.data.phone || 'N/A'}\n\nMessage:\n${parsed.data.message}`,
        html: `
          <div style="font-family: sans-serif; max-width: 600px; color: #263746;">
            <h2 style="border-bottom: 2px solid #C5A46D; padding-bottom: 8px;">New Parish Contact Enquiry</h2>
            <p><strong>Name:</strong> ${parsed.data.name}</p>
            <p><strong>Email:</strong> ${parsed.data.email}</p>
            <p><strong>Phone:</strong> ${parsed.data.phone || 'Not provided'}</p>
            <p><strong>Subject:</strong> ${parsed.data.subject}</p>
            <hr style="border:none;border-top:1px solid #eee;margin:16px 0;" />
            <p style="white-space: pre-wrap;">${parsed.data.message}</p>
          </div>
        `,
      });
    } catch (emailErr) {
      console.error('Contact SMTP error:', emailErr);
      return NextResponse.json(
        {
          saved: true,
          emailSent: false,
          error: 'Your enquiry was saved, but we could not send the email notification right now.',
        },
        { status: 502 }
      );
    }

    return NextResponse.json(
      {
        saved: true,
        emailSent: true,
        id: enquiry._id,
        message: 'Thank you for reaching out. Your message has been sent to the parish office.',
      },
      { status: 201 }
    );
  } catch (err) {
    console.error('Contact POST error:', err);
    return NextResponse.json({ error: 'Failed to submit contact form.' }, { status: 500 });
  }
}
