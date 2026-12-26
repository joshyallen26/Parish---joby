import { FileDown, Newspaper, ExternalLink } from 'lucide-react';
import { getNewslettersList, getPageBySlug, getWebsiteSettings } from '@/lib/publicData';
import { formatDate } from '@/lib/utils';
import PublicLayout from '@/components/public/PublicLayout';
import PageHero from '@/components/public/PageHero';
import PageSectionsRenderer from '@/components/public/PageSectionsRenderer';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Parish Newsletters',
  description: 'Read and download monthly parish newsletters from Bahrain Mar Thoma Parish.',
};

export default async function NewslettersPage() {
  const [settings, newsletters, cmsPage] = await Promise.all([
    getWebsiteSettings(),
    getNewslettersList(),
    getPageBySlug('newsletters'),
  ]);

  // Group newsletters by Year -> Month
  const groupedByYear = newsletters.reduce((acc, item) => {
    const d = new Date(item.publishDate || item.createdAt || Date.now());
    const year = String(d.getFullYear());
    const month = d.toLocaleDateString('en-US', { month: 'long' });
    if (!acc[year]) acc[year] = {};
    if (!acc[year][month]) acc[year][month] = [];
    acc[year][month].push(item);
    return acc;
  }, {});

  const years = Object.keys(groupedByYear).sort((a, b) => Number(b) - Number(a));

  return (
    <PublicLayout settings={settings}>
      <PageHero
        eyebrow={cmsPage?.eyebrow || 'Publications'}
        title={cmsPage?.title || 'Parish Newsletters'}
        subtitle={
          cmsPage?.subtitle || 'Monthly updates, parish reflections, and community news.'
        }
      />

      <section className="py-16 bg-[#FAFAF8]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          {newsletters.length === 0 ? (
            <p className="text-center text-sm text-[#505B63]">No newsletters published yet.</p>
          ) : (
            years.map((year) => (
              <div key={year} className="space-y-8">
                <h2 className="text-2xl font-semibold text-[#263746] border-b border-[#C5A46D]/40 pb-2">
                  {year}
                </h2>
                {Object.entries(groupedByYear[year]).map(([month, list]) => (
                  <div key={`${year}-${month}`} className="space-y-4">
                    <h3 className="text-sm font-semibold uppercase tracking-wider text-[#C5A46D]">
                      {month} {year}
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                      {list.map((n) => (
                        <div
                          key={n._id}
                          className="bg-white rounded-xl overflow-hidden border border-gray-200/80 flex flex-col"
                        >
                          <div className="aspect-[4/3] bg-[#F1F2F0] flex items-center justify-center">
                            {n.coverImageUrl ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img
                                src={n.coverImageUrl}
                                alt={n.title}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <Newspaper className="w-10 h-10 text-[#C5A46D]" />
                            )}
                          </div>
                          <div className="p-6 space-y-3 flex-1 flex flex-col">
                            <div className="flex items-center justify-between text-xs text-[#C5A46D] font-semibold">
                              <span>{n.issueNumber || 'Parish Issue'}</span>
                              <span className="text-[#505B63] font-normal">
                                {formatDate(n.publishDate)}
                              </span>
                            </div>
                            <h4 className="text-lg font-semibold text-[#263746]">{n.title}</h4>
                            {n.description && (
                              <p className="text-sm text-[#505B63] flex-1">{n.description}</p>
                            )}
                            <div className="flex items-center gap-2 pt-2">
                              <a
                                href={n.pdfUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#263746] text-white text-sm font-medium hover:bg-[#1c2935] transition"
                              >
                                <ExternalLink className="w-4 h-4 text-[#C5A46D]" />
                                View PDF
                              </a>
                              <a
                                href={n.pdfUrl}
                                download
                                className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-lg border border-gray-300 text-[#263746] text-sm font-medium hover:bg-[#FAFAF8] transition"
                                title="Download PDF"
                              >
                                <FileDown className="w-4 h-4 text-[#C5A46D]" />
                              </a>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            ))
          )}
        </div>
      </section>

      <PageSectionsRenderer sections={cmsPage?.sections} />
    </PublicLayout>
  );
}
