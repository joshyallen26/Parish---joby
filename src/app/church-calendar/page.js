import { getCalendarEventsList, getPageBySlug, getWebsiteSettings } from '@/lib/publicData';
import PublicLayout from '@/components/public/PublicLayout';
import PageHero from '@/components/public/PageHero';
import ChurchCalendarClient from '@/components/public/ChurchCalendarClient';
import PageSectionsRenderer from '@/components/public/PageSectionsRenderer';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Upcoming Church Calendar',
  description: 'Annual liturgical calendar, worship dates, and parish activities for Bahrain Mar Thoma Parish.',
};

export default async function ChurchCalendarPage() {
  const [settings, events, cmsPage] = await Promise.all([
    getWebsiteSettings(),
    getCalendarEventsList(),
    getPageBySlug('church-calendar'),
  ]);

  return (
    <PublicLayout settings={settings}>
      <PageHero
        eyebrow={cmsPage?.eyebrow || 'Liturgical & Parish Schedule'}
        title={cmsPage?.title || 'Upcoming Church Calendar'}
        subtitle={
          cmsPage?.subtitle ||
          'Key worship dates, parish meetings, feasts, and ministry gatherings.'
        }
      />

      <section className="py-16 bg-[#FAFAF8]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <ChurchCalendarClient events={events} />
        </div>
      </section>

      <PageSectionsRenderer sections={cmsPage?.sections} />
    </PublicLayout>
  );
}
