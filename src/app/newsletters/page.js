import { FileDown, Newspaper } from 'lucide-react';
import { getNewslettersList, getWebsiteSettings } from '@/lib/publicData';
import { formatDate } from '@/lib/utils';
import PublicLayout from '@/components/public/PublicLayout';
import PageHero from '@/components/public/PageHero';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Parish Newsletters',
  description: 'Read and download monthly parish newsletters from Bahrain Mar Thoma Parish.',
};

export default async function NewslettersPage() {
  const [settings, newsletters] = await Promise.all([
    getWebsiteSettings(),
    getNewslettersList(),
  ]);

  return (
    <PublicLayout settings={settings}>
      <PageHero
        eyebrow="Publications"
        title="Parish Newsletters"
        subtitle="Monthly updates, parish reflections, and community news."
      />

      <section className="py-16 bg-[#FAFAF8]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {newsletters.length === 0 ? (
            <p className="text-center text-sm text-[#505B63]">No newsletters published yet.</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {newsletters.map((n) => (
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
                      <span className="text-[#505B63] font-normal">{formatDate(n.publishDate)}</span>
                    </div>
                    <h2 className="text-lg font-semibold text-[#263746]">{n.title}</h2>
                    {n.description && (
                      <p className="text-sm text-[#505B63] flex-1">{n.description}</p>
                    )}
                    <a
                      href={n.pdfUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#263746] text-white text-sm font-medium hover:bg-[#1c2935] transition mt-2"
                    >
                      <FileDown className="w-4 h-4 text-[#C5A46D]" />
                      Download PDF
                    </a>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </PublicLayout>
  );
}
