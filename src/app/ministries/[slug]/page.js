import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, Calendar, CheckCircle2, Clock, User } from 'lucide-react';
import { getMinistryBySlug, getWebsiteSettings } from '@/lib/publicData';
import { formatDate } from '@/lib/utils';
import PublicLayout from '@/components/public/PublicLayout';
import PageHero from '@/components/public/PageHero';

export const dynamic = 'force-dynamic';

export default async function MinistryDetailPage({ params }) {
  const { slug } = await params;
  const [settings, data] = await Promise.all([
    getWebsiteSettings(),
    getMinistryBySlug(slug),
  ]);

  if (!data) notFound();
  const { ministry, leaders, events } = data;

  return (
    <PublicLayout settings={settings}>
      <PageHero
        eyebrow="Parish Ministry"
        title={ministry.name}
        subtitle={ministry.shortDescription}
      />

      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <Link
            href="/ministries"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#263746] hover:text-[#C5A46D]"
          >
            <ArrowLeft className="w-4 h-4" /> Back to All Ministries
          </Link>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
            <div className="lg:col-span-2 space-y-8">
              {ministry.imageUrl && (
                <div className="aspect-[16/9] rounded-xl overflow-hidden bg-[#F1F2F0]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={ministry.imageUrl}
                    alt={ministry.name}
                    className="w-full h-full object-cover"
                  />
                </div>
              )}

              {ministry.introduction && (
                <div className="space-y-3">
                  <h2 className="text-2xl font-semibold text-[#263746]">Introduction</h2>
                  <p className="text-base text-[#505B63] leading-relaxed whitespace-pre-line">
                    {ministry.introduction}
                  </p>
                </div>
              )}

              {ministry.objectives?.length > 0 && (
                <div className="space-y-3">
                  <h3 className="text-xl font-semibold text-[#263746]">Objectives</h3>
                  <ul className="space-y-2">
                    {ministry.objectives.map((obj, idx) => (
                      <li key={idx} className="flex items-start gap-2.5 text-sm sm:text-base text-[#505B63]">
                        <CheckCircle2 className="w-4 h-4 text-[#C5A46D] shrink-0 mt-1" />
                        <span>{obj}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {ministry.activities?.length > 0 && (
                <div className="space-y-3">
                  <h3 className="text-xl font-semibold text-[#263746]">Regular Activities</h3>
                  <ul className="space-y-2">
                    {ministry.activities.map((act, idx) => (
                      <li key={idx} className="flex items-start gap-2.5 text-sm sm:text-base text-[#505B63]">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#C5A46D] shrink-0 mt-2" />
                        <span>{act}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            {/* Sidebar Info */}
            <div className="space-y-6">
              <div className="bg-[#FAFAF8] p-6 rounded-xl border border-gray-200 space-y-4">
                <h3 className="text-base font-semibold text-[#263746]">Ministry Details</h3>
                {ministry.schedule && (
                  <p className="text-sm text-[#505B63] flex items-start gap-2.5">
                    <Clock className="w-4 h-4 text-[#C5A46D] shrink-0 mt-0.5" />
                    <span>{ministry.schedule}</span>
                  </p>
                )}
                {ministry.coordinatorName && (
                  <p className="text-sm text-[#505B63] flex items-start gap-2.5">
                    <User className="w-4 h-4 text-[#C5A46D] shrink-0 mt-0.5" />
                    <span>
                      {ministry.coordinatorName}
                      {ministry.coordinatorContact && ` · ${ministry.coordinatorContact}`}
                    </span>
                  </p>
                )}
              </div>

              {leaders.length > 0 && (
                <div className="bg-[#FAFAF8] p-6 rounded-xl border border-gray-200 space-y-3">
                  <h3 className="text-base font-semibold text-[#263746]">Ministry Leadership</h3>
                  <div className="space-y-3">
                    {leaders.map((l) => (
                      <div key={l._id} className="text-sm">
                        <p className="font-medium text-[#263746]">{l.name}</p>
                        <p className="text-xs text-[#C5A46D]">{l.designation}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {events.length > 0 && (
                <div className="bg-[#FAFAF8] p-6 rounded-xl border border-gray-200 space-y-3">
                  <h3 className="text-base font-semibold text-[#263746]">Related Events</h3>
                  <div className="space-y-3">
                    {events.map((ev) => (
                      <Link key={ev._id} href={`/events/${ev.slug}`} className="block group">
                        <p className="text-sm font-medium text-[#263746] group-hover:text-[#C5A46D]">
                          {ev.title}
                        </p>
                        <p className="text-xs text-[#505B63] flex items-center gap-1 mt-0.5">
                          <Calendar className="w-3 h-3 text-[#C5A46D]" /> {formatDate(ev.date)}
                        </p>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
