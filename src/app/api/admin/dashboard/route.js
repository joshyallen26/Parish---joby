import { NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import { requireAdmin } from '@/lib/auth';
import {
  Event,
  Ministry,
  GalleryItem,
  Announcement,
  Newsletter,
  Member,
  ContactEnquiry,
  WorshipSchedule,
  BibleReflection,
  AuditLog,
} from '@/models';

export async function GET() {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  try {
    await connectDB();
    const now = new Date();

    const [
      totalEvents,
      upcomingEvents,
      totalMinistries,
      totalGalleryImages,
      totalAnnouncements,
      activeTickerAnnouncements,
      activeSchedules,
      publishedReflections,
      totalNewsletters,
      totalMembers,
      unreadEnquiries,
      recentActivities,
    ] = await Promise.all([
      Event.countDocuments(),
      Event.countDocuments({ date: { $gte: now }, isPublished: true }),
      Ministry.countDocuments({ isPublished: true }),
      GalleryItem.countDocuments(),
      Announcement.countDocuments({ isPublished: true }),
      Announcement.countDocuments({
        isPublished: true,
        showInTicker: true,
        $or: [{ expiryDate: null }, { expiryDate: { $gte: now } }],
      }),
      WorshipSchedule.countDocuments({ isPublished: true }),
      BibleReflection.countDocuments({ isPublished: true }),
      Newsletter.countDocuments({ isPublished: true }),
      Member.countDocuments({ isActive: true }),
      ContactEnquiry.countDocuments({ status: 'new' }),
      AuditLog.find().sort({ createdAt: -1 }).limit(12).lean(),
    ]);

    return NextResponse.json({
      stats: {
        totalEvents,
        upcomingEvents,
        totalMinistries,
        totalGalleryImages,
        totalAnnouncements,
        activeTickerAnnouncements,
        activeSchedules,
        publishedReflections,
        totalNewsletters,
        totalMembers,
        unreadEnquiries,
      },
      recentActivities,
    });
  } catch (err) {
    console.error('Dashboard stats error:', err);
    return NextResponse.json({ error: 'Failed to load dashboard statistics.' }, { status: 500 });
  }
}
