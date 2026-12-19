import { Calendar, Clock, MapPin } from 'lucide-react';
import { getCalendarEventsList, getWebsiteSettings } from '@/lib/publicData';
import PublicLayout from '@/components/public/PublicLayout';
import PageHero from '@/components/public/PageHero';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Church Calendar',
  description: 'Annual liturgical calendar, worship dates, and parish activities for Bahrain Mar Thoma Parish.',
};

export default async function ChurchCalendarPage() {
  const [settings, events] = await Promise.all([
    getWebsiteSettings(),
    getCalendarEventsList(),
  ]);

  // Group by Month-Year
  const grouped = events.reduce((acc, ev) => {
    const d = new Date(ev.date);
    const label = d.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
    if (!acc[label]) acc[label] = [];
    acc[label].push(ev);
    return acc;
  }, {});

  return (
    <PublicLayout settings={settings}>
      <PageHero
        eyebrow="Liturgical & Parish Schedule"
        title="Church Calendar"
        subtitle="Key worship dates, parish meetings, feasts, and ministry gatherings."
      />

      <section className="py-16 bg-[#FAFAF8]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          {Object.keys(grouped).length === 0 ? (
            <p className="text-center text-sm text-[#505B63]">No calendar events published yet.</p>
          ) : (
            Object.entries(grouped).map(([monthLabel, list]) => (
              <div key={monthLabel} className="space-y-4">
                <h2 className="text-xl font-semibold text-[#263746] border-b border-[#C5A46D]/40 pb-2">
                  {monthLabel}
                </h2>
                <div className="space-y-3">
                  {list.map((ev) => {
                    const d = new Date(ev.date);
                    return (
                      <div
                        key={ev._id}
                        className="bg-white p-5 rounded-xl border border-gray-200/80 flex flex-col sm:flex-row sm:items-center gap-4"
                      >
                        <div className="w-16 h-16 rounded-lg bg-[#263746] text-white flex flex-col items-center justify-center shrink-0">
                          <span className="text-[11px] uppercase tracking-wider text-[#C5A46D]">
                            {d.toLocaleDateString('en-US', { month: 'short' })}
                          </span>
                          <span className="text-xl font-bold leading-none mt-0.5">
                            {d.getDate()}
                          </span>
                        </div>
                        <div className="flex-1 space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="text-base font-semibold text-[#263746]">{ev.title}</h3>
                            <span className="px-2 py-0.5 rounded bg-[#F1F2F0] text-[11px] font-medium uppercase text-[#505B63]">
                              {ev.category}
                            </span>
                          </div>
                          {ev.description && (
                            <p className="text-sm text-[#505B63]">{ev.description}</p>
                          )}
                          <div className="flex flex-wrap gap-4 text-xs text-[#505B63] pt-1">
                            {(ev.startTime || ev.endTime) && (
                              <span className="flex items-center gap-1">
                                <Clock className="w-3.5 h-3.5 text-[#C5A46D]" />
                                {ev.startTime}
                                {ev.endTime ? ` – ${ev.endTime}` : ''}
                              </span>
                            )}
                            {ev.location && (
                              <span className="flex items-center gap-1">
                                <MapPin className="w-3.5 h-3.5 text-[#C5A46D]" /> {ev.location}
                              </span>
                            )}
                            <span className="flex items-center gap-1">
                              <Calendar className="w-3.5 h-3.5 text-[#C5A46D]" />
                              {d.toLocaleDateString('en-US', { weekday: 'long' })}
                            </span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))
          )}
        </div>
      </section>
    </PublicLayout>
  );
}
