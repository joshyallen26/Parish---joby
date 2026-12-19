import { getPageBySlug, getWebsiteSettings } from '@/lib/publicData';
import PublicLayout from '@/components/public/PublicLayout';
import PageHero from '@/components/public/PageHero';
import SectionHeading from '@/components/public/SectionHeading';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'About Our Parish',
  description: 'Learn about the heritage, history, vision, and mission of Bahrain Mar Thoma Parish.',
};

export default async function AboutPage() {
  const [settings, aboutPage, historyPage, visionPage] = await Promise.all([
    getWebsiteSettings(),
    getPageBySlug('about'),
    getPageBySlug('history'),
    getPageBySlug('vision-mission'),
  ]);

  return (
    <PublicLayout settings={settings}>
      <PageHero
        eyebrow="Our Heritage"
        title={aboutPage?.title || 'About Bahrain Mar Thoma Parish'}
        subtitle={
          aboutPage?.subtitle ||
          'Rooted in the apostolic heritage of the Mar Thoma Syrian Church, serving families across the Kingdom of Bahrain.'
        }
      />

      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-5">
            <SectionHeading eyebrow="Who We Are" title="Our Parish & Community" />
            <p className="text-base text-[#505B63] leading-relaxed whitespace-pre-line">
              {aboutPage?.content || settings.aboutSummary}
            </p>
          </div>
          <div className="aspect-[4/3] rounded-xl overflow-hidden bg-[#F1F2F0]">
            {(aboutPage?.imageUrl || settings.aboutImageUrl) && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={aboutPage?.imageUrl || settings.aboutImageUrl}
                alt="Bahrain Mar Thoma Parish"
                className="w-full h-full object-cover"
              />
            )}
          </div>
        </div>
      </section>

      <section className="py-16 bg-[#FAFAF8]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-2 gap-10">
          <div className="bg-white p-8 rounded-xl border border-gray-200/80 space-y-4">
            <SectionHeading eyebrow="Heritage" title={historyPage?.title || 'Parish History'} />
            <p className="text-sm sm:text-base text-[#505B63] leading-relaxed whitespace-pre-line">
              {historyPage?.content || settings.historySummary}
            </p>
          </div>

          <div className="bg-white p-8 rounded-xl border border-gray-200/80 space-y-4">
            <SectionHeading eyebrow="Purpose" title={visionPage?.title || 'Vision & Mission'} />
            <p className="text-sm sm:text-base text-[#505B63] leading-relaxed whitespace-pre-line">
              {visionPage?.content ||
                'To nurture a Christ-centred community in Bahrain through faithful liturgy, scriptural teaching, ecumenical fellowship, and compassionate outreach.'}
            </p>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
