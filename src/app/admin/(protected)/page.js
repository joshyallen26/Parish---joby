'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  CalendarDays,
  HeartHandshake,
  Image as ImageIcon,
  Megaphone,
  Newspaper,
  Users,
  Mail,
  Clock,
  BookOpen,
  ArrowRight,
} from 'lucide-react';

export default function AdminDashboardPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/admin/dashboard')
      .then((r) => r.json())
      .then((d) => setData(d))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const stats = data?.stats || {};
  const cards = [
    { label: 'Active Schedules', value: stats.activeSchedules ?? '—', icon: Clock, href: '/admin/homepage?tab=schedules' },
    { label: 'Flash Ticker Items', value: stats.activeTickerAnnouncements ?? '—', icon: Megaphone, href: '/admin/announcements' },
    { label: 'Upcoming Events', value: stats.upcomingEvents ?? '—', icon: CalendarDays, href: '/admin/events' },
    { label: 'Word of God', value: stats.publishedReflections ?? '—', icon: BookOpen, href: '/admin/word-of-god' },
    { label: 'Ministries', value: stats.totalMinistries ?? '—', icon: HeartHandshake, href: '/admin/ministries' },
    { label: 'Gallery Media', value: stats.totalGalleryImages ?? '—', icon: ImageIcon, href: '/admin/gallery' },
    { label: 'Announcements', value: stats.totalAnnouncements ?? '—', icon: Newspaper, href: '/admin/announcements' },
    { label: 'New Enquiries', value: stats.unreadEnquiries ?? '—', icon: Mail, href: '/admin/enquiries' },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-semibold text-[#263746]">Dashboard Overview</h2>
        <p className="text-sm text-[#505B63] mt-1">
          Manage Bahrain Mar Thoma Parish website content, schedules, events, and communications.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.label}
              href={card.href}
              className="bg-white p-5 rounded-xl border border-gray-200 hover:border-[#C5A46D] transition group"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium uppercase tracking-wider text-[#505B63]">
                  {card.label}
                </span>
                <div className="w-9 h-9 rounded-lg bg-[#F1F2F0] text-[#263746] flex items-center justify-center group-hover:bg-[#263746] group-hover:text-[#C5A46D] transition">
                  <Icon className="w-4 h-4" />
                </div>
              </div>
              <p className="text-2xl font-semibold text-[#263746] mt-3">
                {loading ? '...' : card.value}
              </p>
            </Link>
          );
        })}
      </div>

      {/* Quick Links & Recent Activities */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-xl border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-semibold text-[#263746]">Recent Admin Activities</h3>
            <Link
              href="/admin/audit-logs"
              className="text-xs font-medium text-[#263746] hover:text-[#C5A46D] inline-flex items-center gap-1"
            >
              View All <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {loading ? (
            <p className="text-sm text-[#505B63]">Loading recent activity...</p>
          ) : (data?.recentActivities || []).length === 0 ? (
            <p className="text-sm text-[#505B63]">No activity recorded yet.</p>
          ) : (
            <div className="divide-y divide-gray-100">
              {data.recentActivities.map((log) => (
                <div key={log._id} className="py-3 flex items-start justify-between gap-4 text-sm">
                  <div>
                    <p className="font-medium text-[#263746]">
                      <span className="inline-block px-2 py-0.5 rounded bg-[#F1F2F0] text-[11px] font-semibold mr-2">
                        {log.action}
                      </span>
                      {log.details || `${log.action} on ${log.module}`}
                    </p>
                    <p className="text-xs text-[#505B63] mt-0.5">
                      By {log.adminName} · Module: {log.module}
                    </p>
                  </div>
                  <span className="text-xs text-gray-400 whitespace-nowrap">
                    {new Date(log.createdAt).toLocaleDateString()}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-6 space-y-4">
          <h3 className="text-base font-semibold text-[#263746]">Quick Actions</h3>
          <div className="space-y-2 text-sm">
            {[
              { href: '/admin/homepage', label: 'Edit Hero Slideshow & Schedules' },
              { href: '/admin/announcements', label: 'Publish Parish Announcement' },
              { href: '/admin/events', label: 'Add Upcoming Event' },
              { href: '/admin/word-of-god', label: 'Post Daily Bible Reflection' },
              { href: '/admin/watch-live', label: 'Update Live Stream Link' },
              { href: '/admin/settings', label: 'Update Parish Contact & Socials' },
            ].map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="flex items-center justify-between p-3 rounded-lg bg-[#FAFAF8] hover:bg-[#F1F2F0] text-[#263746] transition"
              >
                <span>{item.label}</span>
                <ArrowRight className="w-4 h-4 text-[#C5A46D]" />
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
