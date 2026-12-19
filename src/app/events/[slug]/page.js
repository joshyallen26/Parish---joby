import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, Calendar, Clock, MapPin, ExternalLink } from 'lucide-react';
import { getEventBySlug, getWebsiteSettings } from '@/lib/publicData';
import { formatDate } from '@/lib/utils';
import PublicLayout from '@/components/public/PublicLayout';
import PageHero from '@/components/public/PageHero';

export const dynamic = 'force-dynamic';

export default async function EventDetailPage({ params }) {
  const { slug } = await params;
  const [settings, event] = await Promise.all([
    getWebsiteSettings(),
    getEventBySlug(slug),
  ]);

  if (!event) notFound();

  return (
    <PublicLayout settings={settings}>
      <PageHero
        eyebrow={event.category || 'Parish Event'}
        title={event.title}
        subtitle={event.shortDescription}
      />

      <section className="py-16 bg-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <Link
            href="/events"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#263746] hover:text-[#C5A46D]"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Events
          </Link>

          {event.imageUrl && (
            <div className="aspect-[16/9] rounded-xl overflow-hidden bg-[#F1F2F0]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={event.imageUrl}
                alt={event.title}
                className="w-full h-full object-cover"
              />
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-6 rounded-xl bg-[#FAFAF8] border border-gray-200 text-sm">
            <div className="flex items-center gap-2.5 text-[#263746]">
              <Calendar className="w-4 h-4 text-[#C5A46D]" />
              <span>{formatDate(event.date)}</span>
            </div>
            {event.time && (
              <div className="flex items-center gap-2.5 text-[#263746]">
                <Clock className="w-4 h-4 text-[#C5A46D]" />
                <span>{event.time}</span>
              </div>
            )}
            {event.venue && (
              <div className="flex items-center gap-2.5 text-[#263746]">
                <MapPin className="w-4 h-4 text-[#C5A46D]" />
                <span>{event.venue}</span>
              </div>
            )}
          </div>

          {event.description && (
            <div className="text-base text-[#505B63] leading-relaxed whitespace-pre-line">
              {event.description}
            </div>
          )}

          {(event.registrationInfo || event.registrationUrl) && (
            <div className="p-6 rounded-xl bg-[#F1F2F0] space-y-3">
              <h3 className="text-base font-semibold text-[#263746]">Registration Information</h3>
              {event.registrationInfo && (
                <p className="text-sm text-[#505B63]">{event.registrationInfo}</p>
              )}
              {event.registrationUrl && (
                <a
                  href={event.registrationUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-[#263746] text-white text-sm font-medium hover:bg-[#1c2935]"
                >
                  Register Now <ExternalLink className="w-4 h-4" />
                </a>
              )}
            </div>
          )}
        </div>
      </section>
    </PublicLayout>
  );
}
