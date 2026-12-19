import { NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import { getAdminSession, getMemberSession } from '@/lib/auth';
import { Newsletter, ParishForm, CalendarEvent, Member } from '@/models';

export async function GET() {
  const [member, admin] = await Promise.all([getMemberSession(), getAdminSession()]);
  if (!member && !admin) {
    return NextResponse.json({ error: 'Authentication required for Member Zone.' }, { status: 401 });
  }

  try {
    await connectDB();
    const [newsletters, forms, calendarEvents, directory] = await Promise.all([
      Newsletter.find({ isPublished: true }).sort({ publishDate: -1 }).limit(12).lean(),
      ParishForm.find({ isPublished: true }).sort({ createdAt: -1 }).limit(20).lean(),
      CalendarEvent.find({ isPublished: true, date: { $gte: new Date(Date.now() - 86400000) } })
        .sort({ date: 1 })
        .limit(20)
        .lean(),
      Member.find({ isActive: true, isDirectoryVisible: true })
        .select('fullName familyName area phone email membershipId')
        .sort({ fullName: 1 })
        .lean(),
    ]);

    return NextResponse.json({
      newsletters,
      forms,
      calendarEvents,
      directory,
    });
  } catch (err) {
    console.error('Member zone GET error:', err);
    return NextResponse.json({ error: 'Failed to load Member Zone resources.' }, { status: 500 });
  }
}
