'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, X, ChevronDown, Radio } from 'lucide-react';

const NAV_LINKS = [
  { href: '/', label: 'Home' },
  { href: '/about', label: 'About' },
  {
    label: 'Parish Leadership',
    href: '/leadership',
    children: [
      { href: '/leadership?category=vicar', label: 'Vicar' },
      { href: '/leadership?category=assistant_vicar', label: 'Assistant Vicar' },
      { href: '/leadership?category=bishops', label: 'Bishops' },
      { href: '/leadership?category=office_bearers', label: 'Office Bearers' },
      { href: '/leadership?category=kaishthana_samithy', label: 'Kaishthana Samithy' },
    ],
  },
  {
    label: 'Ministries',
    href: '/ministries',
    children: [
      { href: '/ministries/yuvajana-sakhyam', label: 'Yuvajana Sakhyam' },
      { href: '/ministries/sunday-school', label: 'Sunday School' },
      { href: '/ministries/sevika-sangham', label: 'Sevika Sangham' },
      { href: '/ministries/edavaka-mission', label: 'Edavaka Mission' },
      { href: '/ministries/choir', label: 'Choir' },
      { href: '/ministries/senior-citizens', label: 'Senior Citizens' },
    ],
  },
  { href: '/events', label: 'Events' },
  { href: '/gallery', label: 'Gallery' },
  {
    label: 'Member Zone',
    href: '/member-zone',
    children: [
      { href: '/member-zone', label: 'Member Portal' },
      { href: '/newsletters', label: 'Newsletters' },
      { href: '/parish-forms', label: 'Parish Forms' },
      { href: '/church-calendar', label: 'Church Calendar' },
      { href: '/messages', label: 'Parish Messages' },
      { href: '/word-of-god', label: 'Word of God' },
    ],
  },
  { href: '/contact', label: 'Contact' },
];

export default function Header({ settings }) {
  const pathname = usePathname();
  const isHome = pathname === '/';
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openMobileDropdown, setOpenMobileDropdown] = useState(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const isTransparent = isHome && !scrolled && !mobileOpen;

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${
        isTransparent
          ? 'bg-gradient-to-b from-black/55 to-transparent text-white'
          : 'bg-white/95 backdrop-blur-md text-[#263746] shadow-sm border-b border-gray-200/70'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-[4.5rem] flex items-center justify-between gap-4">
        {/* Left: Logo & Parish Name */}
        <Link href="/" className="flex items-center gap-3 shrink-0 group">
          {settings?.logoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={settings.logoUrl}
              alt={settings.parishName || 'Bahrain Mar Thoma Parish'}
              className="w-10 h-10 object-contain rounded-full bg-white/90 p-0.5"
            />
          ) : (
            <div
              className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold border transition-colors ${
                isTransparent
                  ? 'border-[#C5A46D] bg-[#263746]/80 text-[#C5A46D]'
                  : 'border-[#C5A46D] bg-[#263746] text-[#C5A46D]'
              }`}
            >
              BM
            </div>
          )}
          <div className="leading-tight">
            <span
              className={`block text-sm sm:text-base font-semibold tracking-tight ${
                isTransparent ? 'text-white' : 'text-[#263746]'
              }`}
            >
              {settings?.parishName || 'Bahrain Mar Thoma Parish'}
            </span>
            <span
              className={`block text-[11px] tracking-wider uppercase ${
                isTransparent ? 'text-[#C5A46D]' : 'text-[#505B63]'
              }`}
            >
              {settings?.subtitle || 'Kingdom of Bahrain'}
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden xl:flex items-center gap-1">
          {NAV_LINKS.map((item) => {
            if (item.children) {
              return (
                <div key={item.label} className="relative group">
                  <Link
                    href={item.href}
                    className={`inline-flex items-center gap-1 px-3 py-2 text-[13px] font-medium rounded-md transition-colors ${
                      isTransparent
                        ? 'text-white/90 hover:text-[#C5A46D]'
                        : 'text-[#263746] hover:text-[#C5A46D]'
                    }`}
                  >
                    {item.label}
                    <ChevronDown className="w-3.5 h-3.5 opacity-75" />
                  </Link>
                  <div className="absolute left-0 top-full pt-2 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-150">
                    <div className="w-56 bg-white rounded-xl shadow-lg border border-gray-100 py-2">
                      {item.children.map((sub) => (
                        <Link
                          key={sub.href}
                          href={sub.href}
                          className="block px-4 py-2 text-sm text-[#263746] hover:bg-[#FAFAF8] hover:text-[#C5A46D] transition-colors"
                        >
                          {sub.label}
                        </Link>
                      ))}
                    </div>
                  </div>
                </div>
              );
            }

            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`px-3 py-2 text-[13px] font-medium rounded-md transition-colors ${
                  active
                    ? 'text-[#C5A46D]'
                    : isTransparent
                    ? 'text-white/90 hover:text-[#C5A46D]'
                    : 'text-[#263746] hover:text-[#C5A46D]'
                }`}
              >
                {item.label}
              </Link>
            );
          })}

          <Link
            href="/watch-live"
            className="ml-2 inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#C5A46D] text-[#263746] text-[13px] font-semibold hover:bg-[#b5935c] transition-colors"
          >
            <Radio className="w-3.5 h-3.5" />
            Watch Live
          </Link>
        </nav>

        {/* Mobile Hamburger */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className={`xl:hidden p-2 rounded-lg transition-colors ${
            isTransparent ? 'text-white hover:bg-white/10' : 'text-[#263746] hover:bg-[#F1F2F0]'
          }`}
          aria-label="Toggle navigation menu"
        >
          {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="xl:hidden bg-white border-t border-gray-200 max-h-[calc(100vh-4.5rem)] overflow-y-auto px-4 py-4 space-y-1 shadow-lg">
          {NAV_LINKS.map((item) => {
            if (item.children) {
              const isOpen = openMobileDropdown === item.label;
              return (
                <div key={item.label} className="border-b border-gray-100 pb-1">
                  <button
                    type="button"
                    onClick={() => setOpenMobileDropdown(isOpen ? null : item.label)}
                    className="w-full flex items-center justify-between py-2.5 px-2 text-sm font-medium text-[#263746]"
                  >
                    <span>{item.label}</span>
                    <ChevronDown
                      className={`w-4 h-4 transition-transform ${isOpen ? 'rotate-180' : ''}`}
                    />
                  </button>
                  {isOpen && (
                    <div className="pl-4 pb-2 space-y-1">
                      {item.children.map((sub) => (
                        <Link
                          key={sub.href}
                          href={sub.href}
                          onClick={() => setMobileOpen(false)}
                          className="block py-2 px-2 text-sm text-[#505B63] hover:text-[#263746]"
                        >
                          {sub.label}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              );
            }
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="block py-2.5 px-2 text-sm font-medium text-[#263746] border-b border-gray-100"
              >
                {item.label}
              </Link>
            );
          })}
          <div className="pt-3">
            <Link
              href="/watch-live"
              onClick={() => setMobileOpen(false)}
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-lg bg-[#C5A46D] text-[#263746] text-sm font-semibold"
            >
              <Radio className="w-4 h-4" />
              Watch Live
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
