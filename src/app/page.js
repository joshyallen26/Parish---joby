import Link from 'next/link';
import { Calendar, Clock, MapPin, ArrowRight, BookOpen, Phone, Mail } from 'lucide-react';
import { getHomePageData, getPageBySlug } from '@/lib/publicData';
import { formatDate } from '@/lib/utils';
import PublicLayout from '@/components/public/PublicLayout';
import FlashAnnouncementTicker from '@/components/public/FlashAnnouncementTicker';
import HeroSlideshow from '@/components/public/HeroSlideshow';
import SectionHeading from '@/components/public/SectionHeading';
import NewsletterForm from '@/components/public/NewsletterForm';
import PageSectionsRenderer from '@/components/public/PageSectionsRenderer';

export const dynamic = 'force-dynamic';

const FALLBACK_WELCOME_IMG =
  'https://images.unsplash.com/photo-1519817650390-64a93db51149?auto=format&fit=crop&w=1200&q=80';
const FALLBACK_ABOUT_IMG =
  'https://images.unsplash.com/photo-1438232992991-995b7058bbb3?auto=format&fit=crop&w=1200&q=80';

const DEFAULT_HOME_ORDER = [
  { sectionId: 'ticker', order: 1, isEnabled: true },
  { sectionId: 'hero', order: 2, isEnabled: true },
  { sectionId: 'welcome', order: 3, isEnabled: true },
  { sectionId: 'worship-schedules', order: 4, isEnabled: true },
  { sectionId: 'about', order: 5, isEnabled: true },
  { sectionId: 'ministries', order: 6, isEnabled: true },
  { sectionId: 'vicar-message', order: 7, isEnabled: true },
  { sectionId: 'events-announcements', order: 8, isEnabled: true },
  { sectionId: 'word-of-god', order: 9, isEnabled: true },
  { sectionId: 'gallery', order: 10, isEnabled: true },
  { sectionId: 'newsletter', order: 11, isEnabled: true },
  { sectionId: 'contact', order: 12, isEnabled: true },
];

export default async function HomePage() {
  const [
    {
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
    },
    homeCmsPage,
  ] = await Promise.all([getHomePageData(), getPageBySlug('home')]);

  const rawSections =
    homeCmsPage?.sections && homeCmsPage.sections.length > 0
      ? homeCmsPage.sections
      : DEFAULT_HOME_ORDER;

  const activeSections = rawSections
    .filter((s) => s.isEnabled !== false)
    .sort((a, b) => (a.order || 0) - (b.order || 0));

  const tickerSectionEnabled = activeSections.some((s) => s.sectionId === 'ticker');
  const hasTicker =
    tickerSectionEnabled &&
    settings.tickerEnabled !== false &&
    Array.isArray(tickerAnnouncements) &&
    tickerAnnouncements.length > 0;

  const renderSection = (sec, idx) => {
    const key = sec._id || `${sec.sectionId}-${idx}`;

    switch (sec.sectionId) {
      case 'ticker':
        return (
          <FlashAnnouncementTicker
            key={key}
            items={tickerAnnouncements}
            enabled={settings.tickerEnabled !== false}
          />
        );

      case 'hero':
        return (
          <HeroSlideshow
            key={key}
            banners={banners}
            schedules={schedules}
            hasTicker={hasTicker}
          />
        );

      case 'welcome': {
        const imgLeft = sec.imagePosition === 'left';
        return (
          <section key={key} className="py-20 bg-white">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
              <div className={`space-y-6 ${imgLeft ? 'lg:order-2' : ''}`}>
                <SectionHeading
                  eyebrow={sec.eyebrow || 'Welcome'}
                  title={sec.heading || settings.welcomeTitle || 'Welcome to Our Parish'}
                  subtitle={sec.subtitle || ''}
                />
                {sec.description ? (
                  <p className="text-base text-[#505B63] leading-relaxed whitespace-pre-line">
                    {sec.description}
                  </p>
                ) : (
                  <p className="text-base text-[#505B63] leading-relaxed">
                    {settings.welcomeMessage}
                  </p>
                )}
                {sec.body && (
                  <div
                    className="text-base text-[#505B63] leading-relaxed space-y-2 [&_ul]:list-disc [&_ul]:pl-5 [&_a]:underline"
                    dangerouslySetInnerHTML={{ __html: sec.body }}
                  />
                )}
                <div>
                  <Link
                    href={sec.buttonLink || '/about'}
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-md bg-[#263746] text-white text-sm font-medium hover:bg-[#1c2935] transition-colors"
                  >
                    {sec.buttonLabel || 'Learn More'} <ArrowRight className="w-4 h-4 text-[#C5A46D]" />
                  </Link>
                </div>
              </div>

              <figure className={`space-y-2 ${imgLeft ? 'lg:order-1' : ''}`}>
                <div className="aspect-[4/3] rounded-xl overflow-hidden bg-[#F1F2F0] shadow-sm">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={sec.imageUrl || settings.welcomeImageUrl || FALLBACK_WELCOME_IMG}
                    alt={sec.imageAlt || 'Bahrain Mar Thoma Parish Sanctuary'}
                    className="w-full h-full object-cover"
                  />
                </div>
                {sec.imageCaption && (
                  <figcaption className="text-xs text-[#505B63]">{sec.imageCaption}</figcaption>
                )}
              </figure>
            </div>
          </section>
        );
      }

      case 'worship-schedules':
        return (
          <section key={key} id="worship-schedules" className="py-20 bg-[#F1F2F0] scroll-mt-20">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
              <SectionHeading
                eyebrow={sec.eyebrow || 'Liturgical Life'}
                title={sec.heading || 'Worship & Service Schedules'}
                subtitle={
                  sec.subtitle ||
                  'Join us in Holy Communion, prayer meetings, and regular parish worship.'
                }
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
                        {(item.venue || item.location) && (
                          <p className="flex items-center gap-2">
                            <MapPin className="w-4 h-4 text-[#C5A46D]" />
                            {item.venue || item.location}
                          </p>
                        )}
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
        );

      case 'about': {
        const imgRight = sec.imagePosition === 'right';
        return (
          <section key={key} className="py-20 bg-white">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
              <figure className={`space-y-2 ${imgRight ? 'order-2 lg:order-2' : 'order-2 lg:order-1'}`}>
                <div className="aspect-[4/3] rounded-xl overflow-hidden bg-[#F1F2F0] shadow-sm">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={sec.imageUrl || settings.aboutImageUrl || FALLBACK_ABOUT_IMG}
                    alt={sec.imageAlt || 'About Bahrain Mar Thoma Parish'}
                    className="w-full h-full object-cover"
                  />
                </div>
                {sec.imageCaption && (
                  <figcaption className="text-xs text-[#505B63]">{sec.imageCaption}</figcaption>
                )}
              </figure>

              <div className={`space-y-5 ${imgRight ? 'order-1 lg:order-1' : 'order-1 lg:order-2'}`}>
                <SectionHeading
                  eyebrow={sec.eyebrow || 'Our Heritage'}
                  title={sec.heading || 'About Our Parish'}
                  subtitle={sec.subtitle || ''}
                />
                <p className="text-base text-[#505B63] leading-relaxed whitespace-pre-line">
                  {sec.description || settings.aboutSummary}
                </p>
                {sec.body ? (
                  <div
                    className="text-base text-[#505B63] leading-relaxed space-y-2 [&_ul]:list-disc [&_ul]:pl-5 [&_a]:underline"
                    dangerouslySetInnerHTML={{ __html: sec.body }}
                  />
                ) : (
                  <p className="text-base text-[#505B63] leading-relaxed">
                    {settings.historySummary}
                  </p>
                )}
                <div className="pt-2">
                  <Link
                    href={sec.buttonLink || '/about'}
                    className="inline-flex items-center gap-2 text-sm font-semibold text-[#263746] hover:text-[#C5A46D] transition-colors"
                  >
                    {sec.buttonLabel || 'Read More About Our History'} <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            </div>
          </section>
        );
      }

      case 'ministries':
        return (
          <section key={key} className="py-20 bg-[#FAFAF8]">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <SectionHeading
                  eyebrow={sec.eyebrow || 'Fellowship & Service'}
                  title={sec.heading || 'Parish Ministries'}
                  subtitle={sec.subtitle || 'Growing together in faith across every generation.'}
                />
                <Link
                  href={sec.buttonLink || '/ministries'}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#263746] hover:text-[#C5A46D]"
                >
                  {sec.buttonLabel || 'All Ministries'} <ArrowRight className="w-4 h-4" />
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
        );

      case 'vicar-message':
        if (!vicarMessage && !vicarProfile) return null;
        return (
          <section key={key} className="py-20 bg-[#263746] text-white">
            <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-3 gap-10 items-center">
              <div className="aspect-[4/5] rounded-xl overflow-hidden bg-white/10">
                {(sec.imageUrl || vicarMessage?.authorPhotoUrl || vicarProfile?.photoUrl) && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={sec.imageUrl || vicarMessage?.authorPhotoUrl || vicarProfile?.photoUrl}
                    alt={sec.imageAlt || vicarMessage?.authorName || vicarProfile?.name || 'Parish Vicar'}
                    className="w-full h-full object-cover"
                  />
                )}
              </div>
              <div className="md:col-span-2 space-y-4">
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#C5A46D]">
                  {sec.eyebrow || "Vicar's Message"}
                </p>
                <h2 className="text-2xl sm:text-3xl font-semibold text-white">
                  {vicarMessage?.title || sec.heading || 'Pastoral Greetings'}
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
                    href={sec.buttonLink || '/messages'}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-[#C5A46D] text-[#263746] text-sm font-semibold hover:bg-[#b5935c] transition-colors"
                  >
                    {sec.buttonLabel || 'Read More'} <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            </div>
          </section>
        );

      case 'events-announcements':
        return (
          <section key={key} className="py-20 bg-white">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-3 gap-12">
              {/* Upcoming Events */}
              <div className="lg:col-span-2 space-y-8">
                <div className="flex items-end justify-between">
                  <SectionHeading
                    eyebrow={sec.eyebrow || 'Parish Life'}
                    title={sec.heading || 'Upcoming Events'}
                  />
                  <Link
                    href={sec.buttonLink || '/events'}
                    className="text-sm font-semibold text-[#263746] hover:text-[#C5A46D] inline-flex items-center gap-1"
                  >
                    {sec.buttonLabel || 'All Events'} <ArrowRight className="w-4 h-4" />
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
                <SectionHeading
                  eyebrow={sec.subtitle || 'Updates'}
                  title={sec.description && sec.description !== 'Announcements' ? sec.description : 'Announcements'}
                />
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
        );

      case 'word-of-god':
        if (!latestReflection) return null;
        return (
          <section key={key} className="py-20 bg-[#F1F2F0]">
            <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-6">
              <div className="w-12 h-12 rounded-full bg-white text-[#C5A46D] flex items-center justify-center mx-auto shadow-sm">
                <BookOpen className="w-5 h-5" />
              </div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#C5A46D]">
                {sec.eyebrow || 'Word of God'} · {formatDate(latestReflection.date)}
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
                  href={sec.buttonLink || '/word-of-god'}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#263746] hover:text-[#C5A46D]"
                >
                  {sec.buttonLabel || 'Explore Daily Reflections'} <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </section>
        );

      case 'gallery':
        if (galleryItems.length === 0) return null;
        return (
          <section key={key} className="py-20 bg-white">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <SectionHeading
                  eyebrow={sec.eyebrow || 'Moments of Grace'}
                  title={sec.heading || 'Parish Gallery'}
                  subtitle={
                    sec.subtitle ||
                    'Highlights from our worship services, feasts, and community gatherings.'
                  }
                />
                <Link
                  href={sec.buttonLink || '/gallery'}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md border border-[#263746] text-sm font-medium text-[#263746] hover:bg-[#263746] hover:text-white transition-colors"
                >
                  {sec.buttonLabel || 'View Gallery'}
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
        );

      case 'newsletter':
        return (
          <section key={key} className="py-20 bg-[#FAFAF8] border-y border-gray-200/70">
            <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-6">
              <SectionHeading
                eyebrow={sec.eyebrow || 'Stay Connected'}
                title={sec.heading || 'Subscribe to Parish Updates'}
                subtitle={
                  sec.subtitle ||
                  'Receive weekly worship notices, parish newsletters, and upcoming event announcements.'
                }
                align="center"
              />
              <NewsletterForm />
            </div>
          </section>
        );

      case 'contact':
        return (
          <section key={key} className="py-20 bg-white">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
              <div className="space-y-6">
                <SectionHeading
                  eyebrow={sec.eyebrow || 'Visit or Reach Us'}
                  title={sec.heading || settings.parishName || 'Bahrain Mar Thoma Parish'}
                  subtitle={sec.subtitle || 'We welcome your prayers, enquiries, and fellowship.'}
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
                    href={sec.buttonLink || '/contact'}
                    className="px-6 py-3 rounded-md bg-[#263746] text-white text-sm font-medium hover:bg-[#1c2935] transition-colors"
                  >
                    {sec.buttonLabel || 'Send a Message'}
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
        );

      default:
        return <PageSectionsRenderer key={key} sections={[sec]} />;
    }
  };

  return (
    <PublicLayout settings={settings} hasTicker={hasTicker}>
      {activeSections.map((sec, idx) => renderSection(sec, idx))}
    </PublicLayout>
  );
}
