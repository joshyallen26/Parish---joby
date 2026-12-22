import Link from 'next/link';
import { Calendar, Clock, MapPin, ArrowRight, BookOpen, Phone, Mail } from 'lucide-react';
import { getHomePageData } from '@/lib/publicData';
import { formatDate } from '@/lib/utils';
import PublicLayout from '@/components/public/PublicLayout';
import FlashAnnouncementTicker from '@/components/public/FlashAnnouncementTicker';
import HeroSlideshow from '@/components/public/HeroSlideshow';
import SectionHeading from '@/components/public/SectionHeading';
import NewsletterForm from '@/components/public/NewsletterForm';

export const dynamic = 'force-dynamic';

const FALLBACK_WELCOME_IMG =
  'https://images.unsplash.com/photo-1519817650390-64a93db51149?auto=format&fit=crop&w=1200&q=80';
const FALLBACK_ABOUT_IMG =
  'https://images.unsplash.com/photo-1438232992991-995b7058bbb3?auto=format&fit=crop&w=1200&q=80';

export default async function HomePage() {
  const {
    settings,
    banners,
    schedules,
    ministries,
    vicarMessage,
    vicarProfile,
    upcomingEvents,
    announcements,
    tickerAnnouncements,
    latestReflection,
    galleryItems,
  } = await getHomePageData();

  const hasTicker =
    settings.tickerEnabled !== false &&
    Array.isArray(tickerAnnouncements) &&
    tickerAnnouncements.length > 0;

  return (
    <PublicLayout settings={settings} hasTicker={hasTicker}>
      {/* Thin Scrolling Flash Announcement Bar */}
      <FlashAnnouncementTicker
        items={tickerAnnouncements}
        enabled={settings.tickerEnabled !== false}
      />

      {/* Hero Slideshow with Floating Worship Timings Box */}
      <HeroSlideshow banners={banners} schedules={schedules} hasTicker={hasTicker} />

      {/* A. Welcome to Our Parish */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-6">
            <SectionHeading
              eyebrow="Welcome"
              title={settings.welcomeTitle || 'Welcome to Our Parish'}
            />
            <p className="text-base text-[#505B63] leading-relaxed">
              {settings.welcomeMessage}
            </p>
            <div>
              <Link
                href="/about"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-md bg-[#263746] text-white text-sm font-medium hover:bg-[#1c2935] transition-colors"
              >
                Learn More <ArrowRight className="w-4 h-4 text-[#C5A46D]" />
              </Link>
            </div>
          </div>

          <div className="aspect-[4/3] rounded-xl overflow-hidden bg-[#F1F2F0] shadow-sm">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={settings.welcomeImageUrl || FALLBACK_WELCOME_IMG}
              alt="Bahrain Mar Thoma Parish Sanctuary"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* B. Worship & Service Schedules */}
      <section id="worship-schedules" className="py-20 bg-[#F1F2F0] scroll-mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <SectionHeading
            eyebrow="Liturgical Life"
            title="Worship & Service Schedules"
            subtitle="Join us in Holy Communion, prayer meetings, and regular parish worship."
            align="center"
          />

          {schedules.length === 0 ? (
            <p className="text-center text-sm text-[#505B63]">
              Worship schedules will be updated shortly by the parish office.
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {schedules.map((item) => (
                <div
                  key={item._id}
                  className="bg-white p-6 rounded-xl border border-gray-200/80 space-y-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-lg font-semibold text-[#263746]">
                      {item.serviceName}
                    </h3>
                    <span className="text-xs font-semibold uppercase tracking-wider px-2.5 py-1 rounded bg-[#FAFAF8] text-[#C5A46D] border border-[#C5A46D]/30">
                      {item.day}
                    </span>
                  </div>
                  <div className="space-y-1.5 text-sm text-[#505B63]">
                    <p className="flex items-center gap-2">
                      <Clock className="w-4 h-4 text-[#C5A46D]" />
                      {item.time}
                    </p>
                    <p className="flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-[#C5A46D]" />
                      {item.location}
                    </p>
                  </div>
                  {item.description && (
                    <p className="text-sm text-[#505B63] pt-1 border-t border-gray-100">
                      {item.description}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* C. About Our Parish */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div className="order-2 lg:order-1 aspect-[4/3] rounded-xl overflow-hidden bg-[#F1F2F0] shadow-sm">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={settings.aboutImageUrl || FALLBACK_ABOUT_IMG}
              alt="About Bahrain Mar Thoma Parish"
              className="w-full h-full object-cover"
            />
          </div>

          <div className="order-1 lg:order-2 space-y-5">
            <SectionHeading eyebrow="Our Heritage" title="About Our Parish" />
            <p className="text-base text-[#505B63] leading-relaxed">
              {settings.aboutSummary}
            </p>
            <p className="text-base text-[#505B63] leading-relaxed">
              {settings.historySummary}
            </p>
            <div className="pt-2">
              <Link
                href="/about"
                className="inline-flex items-center gap-2 text-sm font-semibold text-[#263746] hover:text-[#C5A46D] transition-colors"
              >
                Read More About Our History <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* D. Parish Ministries */}
      <section className="py-20 bg-[#FAFAF8]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <SectionHeading
              eyebrow="Fellowship & Service"
              title="Parish Ministries"
              subtitle="Growing together in faith across every generation."
            />
            <Link
              href="/ministries"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#263746] hover:text-[#C5A46D]"
            >
              All Ministries <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {ministries.length === 0 ? (
            <p className="text-sm text-[#505B63]">Ministries will appear here once published.</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
              {ministries.map((m) => (
                <Link
                  key={m._id}
                  href={`/ministries/${m.slug}`}
                  className="group bg-white rounded-xl overflow-hidden border border-gray-200/80 hover:border-[#C5A46D] transition-all"
                >
                  <div className="aspect-[16/10] bg-[#F1F2F0] overflow-hidden">
                    {m.imageUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={m.imageUrl}
                        alt={m.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-xs text-[#505B63]">
                        {m.name}
                      </div>
                    )}
                  </div>
                  <div className="p-6 space-y-2">
                    <h3 className="text-lg font-semibold text-[#263746] group-hover:text-[#C5A46D] transition-colors">
                      {m.name}
                    </h3>
                    <p className="text-sm text-[#505B63] line-clamp-2">{m.shortDescription}</p>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-wider text-[#C5A46D] pt-2">
                      View Details <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* E. Vicar's Message */}
      {(vicarMessage || vicarProfile) && (
        <section className="py-20 bg-[#263746] text-white">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-3 gap-10 items-center">
            <div className="aspect-[4/5] rounded-xl overflow-hidden bg-white/10">
              {(vicarMessage?.authorPhotoUrl || vicarProfile?.photoUrl) && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={vicarMessage?.authorPhotoUrl || vicarProfile?.photoUrl}
                  alt={vicarMessage?.authorName || vicarProfile?.name || 'Parish Vicar'}
                  className="w-full h-full object-cover"
                />
              )}
            </div>
            <div className="md:col-span-2 space-y-4">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#C5A46D]">
                Vicar&apos;s Message
              </p>
              <h2 className="text-2xl sm:text-3xl font-semibold text-white">
                {vicarMessage?.title || 'Pastoral Greetings'}
              </h2>
              <p className="text-sm font-medium text-[#C5A46D]">
                {vicarMessage?.authorName || vicarProfile?.name}
                {(vicarMessage?.authorRole || vicarProfile?.designation) &&
                  ` · ${vicarMessage?.authorRole || vicarProfile?.designation}`}
              </p>
              <p className="text-base text-white/80 leading-relaxed line-clamp-4">
                {vicarMessage?.excerpt || vicarMessage?.content || vicarProfile?.bio}
              </p>
              <div className="pt-2">
                <Link
                  href="/messages"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-[#C5A46D] text-[#263746] text-sm font-semibold hover:bg-[#b5935c] transition-colors"
                >
                  Read More <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* F. Upcoming Events & G. Announcements */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-3 gap-12">
          {/* Upcoming Events */}
          <div className="lg:col-span-2 space-y-8">
            <div className="flex items-end justify-between">
              <SectionHeading eyebrow="Parish Life" title="Upcoming Events" />
              <Link
                href="/events"
                className="text-sm font-semibold text-[#263746] hover:text-[#C5A46D] inline-flex items-center gap-1"
              >
                All Events <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            {upcomingEvents.length === 0 ? (
              <p className="text-sm text-[#505B63]">No upcoming events scheduled right now.</p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {upcomingEvents.map((ev) => (
                  <Link
                    key={ev._id}
                    href={`/events/${ev.slug}`}
                    className="group rounded-xl overflow-hidden border border-gray-200 hover:border-[#C5A46D] transition bg-[#FAFAF8]"
                  >
                    <div className="aspect-[16/10] bg-[#F1F2F0] overflow-hidden">
                      {ev.imageUrl && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={ev.imageUrl}
                          alt={ev.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                      )}
                    </div>
                    <div className="p-5 space-y-2">
                      <div className="flex items-center gap-3 text-xs text-[#C5A46D] font-semibold">
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5" />
                          {formatDate(ev.date)}
                        </span>
                        {ev.time && <span>· {ev.time}</span>}
                      </div>
                      <h3 className="text-base font-semibold text-[#263746] group-hover:text-[#C5A46D]">
                        {ev.title}
                      </h3>
                      {ev.venue && (
                        <p className="text-xs text-[#505B63] flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5" /> {ev.venue}
                        </p>
                      )}
                      {ev.shortDescription && (
                        <p className="text-sm text-[#505B63] line-clamp-2">
                          {ev.shortDescription}
                        </p>
                      )}
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* Announcements */}
          <div className="space-y-8">
            <SectionHeading eyebrow="Updates" title="Announcements" />
            {announcements.length === 0 ? (
              <p className="text-sm text-[#505B63]">No active announcements at this time.</p>
            ) : (
              <div className="space-y-4">
                {announcements.map((a) => (
                  <div
                    key={a._id}
                    className="p-5 rounded-xl bg-[#FAFAF8] border border-gray-200/80 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs text-[#505B63]">
                        {formatDate(a.publishDate)}
                      </span>
                      {a.priority && a.priority !== 'normal' && (
                        <span className="px-2 py-0.5 rounded text-[10px] font-semibold uppercase tracking-wider bg-[#C5A46D]/20 text-[#263746]">
                          {a.priority}
                        </span>
                      )}
                    </div>
                    <h3 className="text-base font-semibold text-[#263746]">{a.title}</h3>
                    <p className="text-sm text-[#505B63] leading-relaxed">{a.description}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* H. Word of God */}
      {latestReflection && (
        <section className="py-20 bg-[#F1F2F0]">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-6">
            <div className="w-12 h-12 rounded-full bg-white text-[#C5A46D] flex items-center justify-center mx-auto shadow-sm">
              <BookOpen className="w-5 h-5" />
            </div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#C5A46D]">
              Word of God · {formatDate(latestReflection.date)}
            </p>
            {latestReflection.title && (
              <h2 className="text-2xl font-semibold text-[#263746]">
                {latestReflection.title}
              </h2>
            )}
            <blockquote className="text-xl sm:text-2xl font-medium text-[#263746] leading-relaxed">
              &ldquo;{latestReflection.verse}&rdquo;
            </blockquote>
            <p className="text-sm font-semibold text-[#C5A46D]">
              — {latestReflection.reference}
            </p>
            <p className="text-sm sm:text-base text-[#505B63] max-w-2xl mx-auto leading-relaxed">
              {latestReflection.reflection}
            </p>
            <div>
              <Link
                href="/word-of-god"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#263746] hover:text-[#C5A46D]"
              >
                Explore Daily Reflections <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* I. Parish Gallery */}
      {galleryItems.length > 0 && (
        <section className="py-20 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <SectionHeading
                eyebrow="Moments of Grace"
                title="Parish Gallery"
                subtitle="Highlights from our worship services, feasts, and community gatherings."
              />
              <Link
                href="/gallery"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md border border-[#263746] text-sm font-medium text-[#263746] hover:bg-[#263746] hover:text-white transition-colors"
              >
                View Gallery
              </Link>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {galleryItems.map((item) => (
                <Link
                  key={item._id}
                  href="/gallery"
                  className="aspect-[4/3] rounded-xl overflow-hidden bg-[#F1F2F0] group"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={item.url}
                    alt={item.title || 'Parish Gallery'}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* J. Newsletter Subscription */}
      <section className="py-20 bg-[#FAFAF8] border-y border-gray-200/70">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-6">
          <SectionHeading
            eyebrow="Stay Connected"
            title="Subscribe to Parish Updates"
            subtitle="Receive weekly worship notices, parish newsletters, and upcoming event announcements."
            align="center"
          />
          <NewsletterForm />
        </div>
      </section>

      {/* K. Contact Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-6">
            <SectionHeading
              eyebrow="Visit or Reach Us"
              title={settings.parishName || 'Bahrain Mar Thoma Parish'}
              subtitle="We welcome your prayers, enquiries, and fellowship."
            />
            <div className="space-y-3.5 text-sm text-[#505B63]">
              <p className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-[#C5A46D] shrink-0 mt-0.5" />
                <span>{settings.address}</span>
              </p>
              <p className="flex items-center gap-3">
                <Phone className="w-5 h-5 text-[#C5A46D] shrink-0" />
                <span>{settings.phone}</span>
              </p>
              {settings.alternatePhone && (
                <p className="flex items-center gap-3">
                  <Phone className="w-5 h-5 text-[#C5A46D] shrink-0" />
                  <span>{settings.alternatePhone}</span>
                </p>
              )}
              <p className="flex items-center gap-3">
                <Mail className="w-5 h-5 text-[#C5A46D] shrink-0" />
                <span>{settings.email}</span>
              </p>
              {settings.officeHours && (
                <p className="flex items-start gap-3">
                  <Clock className="w-5 h-5 text-[#C5A46D] shrink-0 mt-0.5" />
                  <span>{settings.officeHours}</span>
                </p>
              )}
            </div>

            {(settings.facebookUrl || settings.instagramUrl || settings.youtubeUrl) && (
              <div className="flex items-center gap-3 pt-1">
                {settings.facebookUrl && (
                  <a
                    href={settings.facebookUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3 py-1.5 rounded-md border border-gray-200 text-xs font-medium text-[#263746] hover:border-[#C5A46D] hover:text-[#C5A46D] transition-colors"
                  >
                    Facebook
                  </a>
                )}
                {settings.instagramUrl && (
                  <a
                    href={settings.instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3 py-1.5 rounded-md border border-gray-200 text-xs font-medium text-[#263746] hover:border-[#C5A46D] hover:text-[#C5A46D] transition-colors"
                  >
                    Instagram
                  </a>
                )}
                {settings.youtubeUrl && (
                  <a
                    href={settings.youtubeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3 py-1.5 rounded-md border border-gray-200 text-xs font-medium text-[#263746] hover:border-[#C5A46D] hover:text-[#C5A46D] transition-colors"
                  >
                    YouTube
                  </a>
                )}
              </div>
            )}

            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                href="/contact"
                className="px-6 py-3 rounded-md bg-[#263746] text-white text-sm font-medium hover:bg-[#1c2935] transition-colors"
              >
                Send a Message
              </Link>
              {settings.googleMapsLink && (
                <a
                  href={settings.googleMapsLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-md border border-gray-300 text-sm font-medium text-[#263746] hover:border-[#C5A46D] hover:bg-[#FAFAF8] transition-colors"
                >
                  <MapPin className="w-4 h-4 text-[#C5A46D]" />
                  Get Directions
                </a>
              )}
            </div>
          </div>

          <div className="aspect-[16/10] rounded-xl overflow-hidden bg-[#F1F2F0] border border-gray-200 shadow-sm">
            {settings.googleMapsEmbedUrl ? (
              <iframe
                src={settings.googleMapsEmbedUrl}
                className="w-full h-full border-0"
                loading="lazy"
                title="Bahrain Mar Thoma Parish Location"
                referrerPolicy="no-referrer-when-downgrade"
                allowFullScreen
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center space-y-2">
                <MapPin className="w-8 h-8 text-[#C5A46D]" />
                <p className="text-sm font-medium text-[#263746]">
                  {settings.parishName || 'Bahrain Mar Thoma Parish'}
                </p>
                <p className="text-xs text-[#505B63] max-w-xs">{settings.address}</p>
                {settings.googleMapsLink && (
                  <a
                    href={settings.googleMapsLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs font-semibold text-[#C5A46D] hover:underline pt-1"
                  >
                    View on Google Maps →
                  </a>
                )}
              </div>
            )}
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
