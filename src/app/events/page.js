import Link from 'next/link';
import { Calendar, Clock, MapPin } from 'lucide-react';
import { getEventsList, getPageBySlug, getWebsiteSettings } from '@/lib/publicData';
import { formatDate } from '@/lib/utils';
import PublicLayout from '@/components/public/PublicLayout';
import PageHero from '@/components/public/PageHero';
import SectionHeading from '@/components/public/SectionHeading';
import PageSectionsRenderer from '@/components/public/PageSectionsRenderer';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Parish Events',
  description: 'Upcoming and past events at Bahrain Mar Thoma Parish.',
};

export default async function EventsPage() {
  const [settings, events, cmsPage] = await Promise.all([
    getWebsiteSettings(),
    getEventsList(),
    getPageBySlug('events'),
  ]);

  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);

  const upcoming = events
    .filter((e) => new Date(e.date) >= startOfToday)
    .sort((a, b) => new Date(a.date) - new Date(b.date));
  const past = events.filter((e) => new Date(e.date) < startOfToday);

  const renderGrid = (list) => (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
      {list.map((ev) => (
        <Link
          key={ev._id}
          href={`/events/${ev.slug}`}
          className="group bg-white rounded-xl overflow-hidden border border-gray-200/80 hover:border-[#C5A46D] transition flex flex-col"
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
          <div className="p-6 space-y-2.5 flex-1 flex flex-col">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#C5A46D]">
              {ev.category || 'Parish Event'}
            </p>
            <h3 className="text-lg font-semibold text-[#263746] group-hover:text-[#C5A46D]">
              {ev.title}
            </h3>
            <div className="space-y-1 text-xs text-[#505B63]">
              <p className="flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-[#C5A46D]" /> {formatDate(ev.date)}
              </p>
              {ev.time && (
                <p className="flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-[#C5A46D]" /> {ev.time}
                </p>
              )}
              {ev.venue && (
                <p className="flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-[#C5A46D]" /> {ev.venue}
                </p>
              )}
            </div>
            {ev.shortDescription && (
              <p className="text-sm text-[#505B63] line-clamp-2 pt-1">{ev.shortDescription}</p>
            )}
          </div>
        </Link>
      ))}
    </div>
  );

  return (
    <PublicLayout settings={settings}>
      <PageHero
        eyebrow={cmsPage?.eyebrow || 'Gatherings & Celebrations'}
        title={cmsPage?.title || 'Parish Events'}
        subtitle={
          cmsPage?.subtitle ||
          'Upcoming worship services, conventions, ministry programmes, and past parish highlights.'
        }
      />

      <section className="py-16 bg-[#FAFAF8]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
          <div className="space-y-8">
            <SectionHeading eyebrow="Calendar" title="Upcoming Events" />
            {upcoming.length === 0 ? (
              <p className="text-sm text-[#505B63]">No upcoming events scheduled right now.</p>
            ) : (
              renderGrid(upcoming)
            )}
          </div>

          {past.length > 0 && (
            <div className="space-y-8 pt-6 border-t border-gray-200">
              <SectionHeading eyebrow="Archive" title="Past Events" />
              {renderGrid(past)}
            </div>
          )}
        </div>
      </section>

      <PageSectionsRenderer sections={cmsPage?.sections} />
    </PublicLayout>
  );
}
