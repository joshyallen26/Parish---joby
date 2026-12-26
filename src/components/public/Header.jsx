'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, X, ChevronDown, Radio } from 'lucide-react';

const FALLBACK_NAV = [
  { label: 'Home', href: '/', type: 'link', children: [] },
  {
    label: 'About',
    href: '/about',
    type: 'dropdown',
    children: [
      { label: 'About Our Parish', href: '/about' },
      { label: 'Parish History', href: '/about#history' },
      { label: 'Vicar', href: '/leadership?category=vicar' },
      { label: 'Assistant Vicar', href: '/leadership?category=assistant_vicar' },
      { label: 'Bishops', href: '/leadership?category=bishops' },
      { label: 'Office Bearers', href: '/leadership?category=office_bearers' },
    ],
  },
  {
    label: 'Ministries',
    href: '/ministries',
    type: 'dropdown',
    children: [
      { label: 'Yuvajana Sakhyam', href: '/ministries/yuvajana-sakhyam' },
      { label: 'Sunday School', href: '/ministries/sunday-school' },
      { label: 'Sevika Sangham', href: '/ministries/sevika-sangham' },
      { label: 'Edavaka Mission', href: '/ministries/edavaka-mission' },
      { label: 'Choir', href: '/ministries/choir' },
      { label: 'Senior Citizens', href: '/ministries/senior-citizens' },
    ],
  },
  { label: 'Word of God', href: '/word-of-god', type: 'link', children: [] },
  { label: 'Events', href: '/events', type: 'link', children: [] },
  { label: 'Gallery', href: '/gallery', type: 'link', children: [] },
  {
    label: 'Member Zone',
    href: '/newsletters',
    type: 'dropdown',
    children: [
      { label: 'Parish Newsletters', href: '/newsletters' },
      { label: 'Parish Forms', href: '/parish-forms' },
      { label: 'Upcoming Church Calendar', href: '/church-calendar' },
      { label: 'Member Directory', href: '/member-directory' },
    ],
  },
  { label: 'Contact', href: '/contact', type: 'link', children: [] },
];

export default function Header({ settings, hasTicker = false }) {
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

  const isTransparent = isHome && !hasTicker && !scrolled && !mobileOpen;
  const isLiveActive = Boolean(settings?.isLiveActive);
  const navLinks =
    Array.isArray(settings?.navItems) && settings.navItems.length > 0
      ? settings.navItems
      : FALLBACK_NAV;

  const renderLink = (href, label, className, openInNewTab = false, onClick = undefined) => {
    const isExternal = openInNewTab || href.startsWith('http');
    if (isExternal) {
      return (
        <a
          href={href}
          target={openInNewTab ? '_blank' : undefined}
          rel={openInNewTab ? 'noopener noreferrer' : undefined}
          onClick={onClick}
          className={className}
        >
          {label}
        </a>
      );
    }
    return (
      <Link href={href} onClick={onClick} className={className}>
        {label}
      </Link>
    );
  };

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${
        isTransparent
          ? 'bg-gradient-to-b from-black/55 to-transparent text-white'
          : 'bg-white/95 backdrop-blur-md text-[#263746] shadow-sm border-b border-gray-200/70'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-[4.5rem] flex items-center justify-between gap-3">
        {/* Left: Logo & Parish Name */}
        <Link href="/" className="flex items-center gap-2.5 shrink-0 group">
          {settings?.logoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={settings.logoUrl}
              alt={settings.parishName || 'Bahrain Mar Thoma Parish'}
              className="w-9 h-9 object-contain rounded-full bg-white/90 p-0.5 shrink-0"
            />
          ) : (
            <div className="w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold border border-[#C5A46D] bg-[#263746] text-[#C5A46D] shrink-0">
              BM
            </div>
          )}
          <div className="leading-tight">
            <span
              className={`block text-[13px] 2xl:text-sm font-semibold tracking-tight whitespace-nowrap ${
                isTransparent ? 'text-white' : 'text-[#263746]'
              }`}
            >
              {settings?.parishName || 'Bahrain Mar Thoma Parish'}
            </span>
            <span
              className={`block text-[10px] tracking-wider uppercase whitespace-nowrap ${
                isTransparent ? 'text-[#C5A46D]' : 'text-[#505B63]'
              }`}
            >
              {settings?.subtitle || 'Kingdom of Bahrain'}
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden lg:flex items-center justify-end min-w-0 flex-1 gap-1">
          <div className="flex items-center justify-center min-w-0 gap-0.5 xl:gap-1">
            {navLinks.map((item) => {
              const hasChildren =
                item.type === 'dropdown' && Array.isArray(item.children) && item.children.length > 0;
              const active =
                item.href === '/' ? pathname === '/' : pathname.startsWith(item.href.split('#')[0].split('?')[0]);

              if (hasChildren) {
                return (
                  <div key={item._id || item.label} className="relative group shrink-0">
                    <Link
                      href={item.href}
                      className={`inline-flex items-center gap-0.5 px-2 xl:px-2.5 py-1.5 text-[12.5px] xl:text-[13px] font-medium rounded-md whitespace-nowrap transition-colors ${
                        active
                          ? 'text-[#C5A46D]'
                          : isTransparent
                          ? 'text-white/90 hover:text-[#C5A46D]'
                          : 'text-[#263746] hover:text-[#C5A46D]'
                      }`}
                    >
                      {item.label}
                      <ChevronDown className="w-3.5 h-3.5 opacity-75 shrink-0" />
                    </Link>
                    <div className="absolute left-0 top-full pt-2 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-150">
                      <div className="w-56 bg-white rounded-xl shadow-lg border border-gray-100 py-2">
                        {item.children.map((sub) => (
                          <div key={sub._id || `${sub.label}-${sub.href}`}>
                            {renderLink(
                              sub.href,
                              sub.label,
                              'block px-4 py-2 text-sm text-[#263746] hover:bg-[#FAFAF8] hover:text-[#C5A46D] transition-colors',
                              sub.openInNewTab
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                );
              }

              return (
                <div key={item._id || item.label} className="shrink-0">
                  {renderLink(
                    item.href,
                    item.label,
                    `px-2 xl:px-2.5 py-1.5 text-[12.5px] xl:text-[13px] font-medium rounded-md whitespace-nowrap transition-colors ${
                      active
                        ? 'text-[#C5A46D]'
                        : isTransparent
                        ? 'text-white/90 hover:text-[#C5A46D]'
                        : 'text-[#263746] hover:text-[#C5A46D]'
                    }`,
                    item.openInNewTab
                  )}
                </div>
              );
            })}
          </div>

          {/* Right: Watch Live */}
          <div
            className={`ml-2 pl-2.5 flex items-center shrink-0 border-l ${
              isTransparent ? 'border-white/20' : 'border-gray-200'
            }`}
          >
            <Link
              href="/watch-live"
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-[12.5px] xl:text-[13px] font-medium rounded-full border whitespace-nowrap transition-colors ${
                pathname === '/watch-live'
                  ? 'border-[#C5A46D] bg-[#C5A46D] text-[#263746]'
                  : isTransparent
                  ? 'border-[#C5A46D]/70 text-white hover:bg-[#C5A46D] hover:text-[#263746]'
                  : 'border-[#263746]/20 text-[#263746] hover:border-[#C5A46D] hover:text-[#C5A46D]'
              }`}
            >
              <Radio className="w-3.5 h-3.5 text-[#C5A46D] shrink-0" />
              <span>Watch Live</span>
              {isLiveActive && (
                <span
                  className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse"
                  title="Live stream active"
                />
              )}
            </Link>
          </div>
        </nav>

        {/* Mobile / Tablet Hamburger */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className={`lg:hidden p-2 rounded-lg transition-colors ${
            isTransparent ? 'text-white hover:bg-white/10' : 'text-[#263746] hover:bg-[#F1F2F0]'
          }`}
          aria-label="Toggle navigation menu"
        >
          {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden bg-white border-t border-gray-200 max-h-[calc(100vh-4.5rem)] overflow-y-auto px-4 py-4 space-y-1 shadow-lg">
          {navLinks.map((item) => {
            const hasChildren =
              item.type === 'dropdown' && Array.isArray(item.children) && item.children.length > 0;
            if (hasChildren) {
              const isOpen = openMobileDropdown === item.label;
              return (
                <div key={item._id || item.label} className="border-b border-gray-100 pb-1">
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
                        <div key={sub._id || `${sub.label}-${sub.href}`}>
                          {renderLink(
                            sub.href,
                            sub.label,
                            'block py-1.5 px-2 text-sm text-[#505B63] hover:text-[#263746]',
                            sub.openInNewTab,
                            () => setMobileOpen(false)
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            }
            return (
              <div key={item._id || item.label} className="border-b border-gray-100">
                {renderLink(
                  item.href,
                  item.label,
                  'block py-2.5 px-2 text-sm font-medium text-[#263746]',
                  item.openInNewTab,
                  () => setMobileOpen(false)
                )}
              </div>
            );
          })}

          <div className="pt-3 mt-2 border-t border-gray-200">
            <Link
              href="/watch-live"
              onClick={() => setMobileOpen(false)}
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-lg bg-[#263746] text-white text-sm font-medium"
            >
              <Radio className="w-4 h-4 text-[#C5A46D]" />
              Watch Live
              {isLiveActive && (
                <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
              )}
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
