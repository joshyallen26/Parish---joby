import Link from 'next/link';
import { MapPin, Phone, Mail } from 'lucide-react';

export default function Footer({ settings }) {
  const year = new Date().getFullYear();

  return (
    <footer className="bg-[#263746] text-white/85">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              {settings?.logoUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={settings.logoUrl}
                  alt={settings.parishName}
                  className="w-10 h-10 object-contain rounded-full bg-white p-0.5"
                />
              ) : (
                <div className="w-10 h-10 rounded-full border border-[#C5A46D] flex items-center justify-center text-sm font-bold text-[#C5A46D]">
                  BM
                </div>
              )}
              <div>
                <p className="text-base font-semibold text-white">
                  {settings?.parishName || 'Bahrain Mar Thoma Parish'}
                </p>
                <p className="text-xs uppercase tracking-wider text-[#C5A46D]">
                  {settings?.subtitle || 'Kingdom of Bahrain'}
                </p>
              </div>
            </div>
            <p className="text-sm leading-relaxed text-white/70">
              {settings?.footerIntro ||
                'A vibrant Christian community in the Kingdom of Bahrain rooted in the faith, worship, and witness of the Mar Thoma Syrian Church.'}
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-[#C5A46D] mb-4">
              Quick Links
            </h3>
            <ul className="space-y-2.5 text-sm">
              {[
                { href: '/about', label: 'About Our Parish' },
                { href: '/leadership', label: 'Parish Leadership' },
                { href: '/events', label: 'Events' },
                { href: '/gallery', label: 'Photo & Video Gallery' },
                { href: '/newsletters', label: 'Newsletters' },
                { href: '/church-calendar', label: 'Church Calendar' },
                { href: '/watch-live', label: 'Watch Live' },
              ].map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="hover:text-[#C5A46D] transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Ministries */}
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-[#C5A46D] mb-4">
              Ministries
            </h3>
            <ul className="space-y-2.5 text-sm">
              {[
                { href: '/ministries/yuvajana-sakhyam', label: 'Yuvajana Sakhyam' },
                { href: '/ministries/sunday-school', label: 'Sunday School' },
                { href: '/ministries/sevika-sangham', label: 'Sevika Sangham' },
                { href: '/ministries/edavaka-mission', label: 'Edavaka Mission' },
                { href: '/ministries/choir', label: 'Parish Choir' },
                { href: '/ministries/senior-citizens', label: 'Senior Citizens' },
              ].map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="hover:text-[#C5A46D] transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div className="space-y-4">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-[#C5A46D]">
              Contact Us
            </h3>
            <ul className="space-y-3 text-sm text-white/75">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#C5A46D] shrink-0 mt-0.5" />
                <span>{settings?.address || 'Manama, Kingdom of Bahrain'}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-[#C5A46D] shrink-0" />
                <span>{settings?.phone || '+973 1700 0000'}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-[#C5A46D] shrink-0" />
                <span>{settings?.email || 'parish@bahrainmarthomaparish.org'}</span>
              </li>
            </ul>

            <div className="flex items-center gap-3 pt-2">
              {settings?.facebookUrl && (
                <a
                  href={settings.facebookUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Facebook"
                  className="w-9 h-9 rounded-full bg-white/10 flex items-center justify-center hover:bg-[#C5A46D] hover:text-[#263746] transition"
                >
                  <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z" />
                  </svg>
                </a>
              )}
              {settings?.youtubeUrl && (
                <a
                  href={settings.youtubeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="YouTube"
                  className="w-9 h-9 rounded-full bg-white/10 flex items-center justify-center hover:bg-[#C5A46D] hover:text-[#263746] transition"
                >
                  <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
                  </svg>
                </a>
              )}
              {settings?.instagramUrl && (
                <a
                  href={settings.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Instagram"
                  className="w-9 h-9 rounded-full bg-white/10 flex items-center justify-center hover:bg-[#C5A46D] hover:text-[#263746] transition"
                >
                  <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
                  </svg>
                </a>
              )}
            </div>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-white/60">
          <p>
            © {year} {settings?.copyrightText || 'Bahrain Mar Thoma Parish. All rights reserved.'}
          </p>
          <div className="flex items-center gap-4">
            <Link href="/member-zone" className="hover:text-[#C5A46D]">
              Member Zone
            </Link>
            <Link href="/admin/login" className="hover:text-[#C5A46D]">
              Admin Portal
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
