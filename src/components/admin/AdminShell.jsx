'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  Home,
  Clock,
  FileText,
  Users,
  HeartHandshake,
  CalendarDays,
  Megaphone,
  BookOpen,
  MessageSquareQuote,
  Image as ImageIcon,
  ShieldCheck,
  Newspaper,
  FileDown,
  Calendar,
  Radio,
  Mail,
  Settings,
  UserCog,
  ClipboardList,
  LogOut,
  Menu,
  X,
  ExternalLink,
  Navigation,
  FolderOpen,
} from 'lucide-react';

const NAV_GROUPS = [
  {
    title: 'Website Management',
    items: [
      { href: '/admin', label: 'Dashboard', icon: LayoutDashboard },
      { href: '/admin/pages', label: 'Page Content', icon: FileText },
      { href: '/admin/navigation', label: 'Navigation Menus', icon: Navigation },
      { href: '/admin/media', label: 'Media Library', icon: FolderOpen },
      { href: '/admin/homepage', label: 'Homepage Management', icon: Home },
      { href: '/admin/announcements', label: 'Announcements & Ticker', icon: Megaphone },
    ],
  },
  {
    title: 'Parish Management',
    items: [
      { href: '/admin/homepage?tab=schedules', label: 'Worship Schedules', icon: Clock },
      { href: '/admin/events', label: 'Events', icon: CalendarDays },
      { href: '/admin/ministries', label: 'Ministries', icon: HeartHandshake },
      { href: '/admin/leadership', label: 'Leadership & Office Bearers', icon: Users },
      { href: '/admin/word-of-god', label: 'Word of God', icon: BookOpen },
      { href: '/admin/messages', label: 'Messages', icon: MessageSquareQuote },
      { href: '/admin/gallery', label: 'Gallery', icon: ImageIcon },
      { href: '/admin/watch-live', label: 'Watch Live', icon: Radio },
    ],
  },
  {
    title: 'Member Zone Management',
    items: [
      { href: '/admin/newsletters', label: 'Parish Newsletters', icon: Newspaper },
      { href: '/admin/parish-forms', label: 'Parish Forms', icon: FileDown },
      { href: '/admin/calendar', label: 'Church Calendar', icon: Calendar },
      { href: '/admin/members', label: 'Member Directory', icon: ShieldCheck },
    ],
  },
  {
    title: 'Website Settings',
    items: [
      { href: '/admin/enquiries', label: 'Contact Enquiries', icon: Mail },
      { href: '/admin/settings', label: 'Contact, Maps & Settings', icon: Settings },
      { href: '/admin/users', label: 'Admin Users', icon: UserCog, superAdminOnly: true },
      { href: '/admin/audit-logs', label: 'Audit Logs', icon: ClipboardList },
    ],
  },
];

export default function AdminShell({ admin, children }) {
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  async function handleLogout() {
    await fetch('/api/admin/auth/logout', { method: 'POST' });
    router.push('/admin/login');
    router.refresh();
  }

  const visibleGroups = NAV_GROUPS.map((group) => ({
    ...group,
    items: group.items.filter(
      (item) => !item.superAdminOnly || admin?.role === 'super_admin'
    ),
  })).filter((g) => g.items.length > 0);

  return (
    <div className="min-h-screen bg-[#FAFAF8] text-[#263746] flex">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-[#263746] text-white flex flex-col transition-transform duration-200 lg:static lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="px-5 py-5 border-b border-white/10 flex items-center justify-between">
          <div>
            <p className="text-sm font-semibold tracking-wide text-white">
              Bahrain Mar Thoma
            </p>
            <p className="text-[11px] uppercase tracking-widest text-[#C5A46D]">
              Parish Admin
            </p>
          </div>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden text-white/70 hover:text-white"
            aria-label="Close menu"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
          {visibleGroups.map((group) => (
            <div key={group.title} className="space-y-1">
              <p className="px-3 text-[10px] font-semibold uppercase tracking-widest text-[#C5A46D]/80">
                {group.title}
              </p>
              {group.items.map((item) => {
                const Icon = item.icon;
                const cleanHref = item.href.split('?')[0];
                const active =
                  item.href === '/admin'
                    ? pathname === '/admin'
                    : pathname === cleanHref && !item.href.includes('?');

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setSidebarOpen(false)}
                    className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors ${
                      active
                        ? 'bg-[#C5A46D] text-[#263746] font-semibold'
                        : 'text-white/80 hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </Link>
                );
              })}
            </div>
          ))}
        </nav>

        <div className="p-4 border-t border-white/10 space-y-3">
          <Link
            href="/"
            target="_blank"
            className="flex items-center justify-center gap-2 w-full py-2 px-3 rounded-lg border border-white/20 text-xs text-white/90 hover:bg-white/10 transition"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            View Public Website
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="flex items-center justify-center gap-2 w-full py-2 px-3 rounded-lg bg-white/10 hover:bg-red-500/80 text-xs text-white transition"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="bg-white border-b border-gray-200 px-4 sm:px-6 h-16 flex items-center justify-between sticky top-0 z-30">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-lg text-[#263746] hover:bg-[#F1F2F0]"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <h1 className="text-base sm:text-lg font-semibold text-[#263746] truncate">
              Parish Administration
            </h1>
          </div>

          <div className="flex items-center gap-3">
            <div className="text-right hidden sm:block">
              <p className="text-sm font-medium text-[#263746]">{admin?.name}</p>
              <p className="text-xs text-[#505B63] capitalize">
                {admin?.role?.replace('_', ' ')}
              </p>
            </div>
            <div className="w-9 h-9 rounded-full bg-[#263746] text-[#C5A46D] flex items-center justify-center text-sm font-semibold">
              {admin?.name?.charAt(0)?.toUpperCase() || 'A'}
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
