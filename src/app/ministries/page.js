import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { getMinistriesList, getPageBySlug, getWebsiteSettings } from '@/lib/publicData';
import PublicLayout from '@/components/public/PublicLayout';
import PageHero from '@/components/public/PageHero';
import PageSectionsRenderer from '@/components/public/PageSectionsRenderer';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Parish Ministries',
  description: 'Explore Yuvajana Sakhyam, Sunday School, Sevika Sangham, Edavaka Mission, Choir, and Senior Citizens.',
};

export default async function MinistriesPage() {
  const [settings, ministries, cmsPage] = await Promise.all([
    getWebsiteSettings(),
    getMinistriesList(),
    getPageBySlug('ministries'),
  ]);

  return (
    <PublicLayout settings={settings}>
      <PageHero
        eyebrow={cmsPage?.eyebrow || 'Fellowship & Outreach'}
        title={cmsPage?.title || 'Parish Ministries'}
        subtitle={
          cmsPage?.subtitle ||
          'Serving God and community across every age group through worship, study, music, and mission.'
        }
      />

      <section className="py-16 bg-[#FAFAF8]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {ministries.length === 0 ? (
            <p className="text-center text-sm text-[#505B63]">No ministries published yet.</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {ministries.map((m) => (
                <Link
                  key={m._id}
                  href={`/ministries/${m.slug}`}
                  className="group bg-white rounded-xl overflow-hidden border border-gray-200/80 hover:border-[#C5A46D] transition-all flex flex-col"
                >
                  <div className="aspect-[16/10] bg-[#F1F2F0] overflow-hidden">
                    {m.imageUrl && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={m.imageUrl}
                        alt={m.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    )}
                  </div>
                  <div className="p-6 space-y-3 flex-1 flex flex-col">
                    <h2 className="text-xl font-semibold text-[#263746] group-hover:text-[#C5A46D]">
                      {m.name}
                    </h2>
                    <p className="text-sm text-[#505B63] flex-1">{m.shortDescription}</p>
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#C5A46D]">
                      Explore Ministry <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      <PageSectionsRenderer sections={cmsPage?.sections} />
    </PublicLayout>
  );
}
