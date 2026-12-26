import { BookOpen } from 'lucide-react';
import { getPageBySlug, getReflectionsList, getWebsiteSettings } from '@/lib/publicData';
import { formatDate } from '@/lib/utils';
import PublicLayout from '@/components/public/PublicLayout';
import PageHero from '@/components/public/PageHero';
import PageSectionsRenderer from '@/components/public/PageSectionsRenderer';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Word of God',
  description: 'Daily Bible verses, spiritual reflections, and sermon meditations from Bahrain Mar Thoma Parish.',
};

export default async function WordOfGodPage() {
  const [settings, reflections, cmsPage] = await Promise.all([
    getWebsiteSettings(),
    getReflectionsList(),
    getPageBySlug('word-of-god'),
  ]);

  return (
    <PublicLayout settings={settings}>
      <PageHero
        eyebrow={cmsPage?.eyebrow || 'Scripture & Meditation'}
        title={cmsPage?.title || 'Word of God'}
        subtitle={
          cmsPage?.subtitle ||
          'Daily Bible verses, spiritual reflections, and sermon meditations to nourish your walk with Christ.'
        }
      />

      <section className="py-16 bg-[#FAFAF8]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          {reflections.length === 0 ? (
            <p className="text-center text-sm text-[#505B63]">No reflections published yet.</p>
          ) : (
            reflections.map((item) => (
              <article
                key={item._id}
                className="bg-white rounded-xl border border-gray-200/80 overflow-hidden"
              >
                {item.imageUrl && (
                  <div className="aspect-[21/9] bg-[#F1F2F0] overflow-hidden">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={item.imageUrl}
                      alt={item.title || item.reference}
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}
                <div className="p-8 space-y-4">
                  <div className="flex items-center justify-between gap-2 text-xs text-[#505B63]">
                    <div className="flex items-center gap-2">
                      <span className="inline-flex items-center gap-1.5 font-semibold uppercase tracking-wider text-[#C5A46D]">
                        <BookOpen className="w-4 h-4" />
                        {item.category?.replace('_', ' ')}
                      </span>
                      {item.isFeatured && (
                        <span className="px-2 py-0.5 rounded bg-[#FAFAF8] border border-[#C5A46D]/40 text-[10px] font-semibold uppercase tracking-wider text-[#263746]">
                          Featured
                        </span>
                      )}
                    </div>
                    <span>{formatDate(item.date)}</span>
                  </div>
                  {item.title && (
                    <h2 className="text-xl font-semibold text-[#263746]">{item.title}</h2>
                  )}
                  <blockquote className="pl-4 border-l-2 border-[#C5A46D] text-lg font-medium text-[#263746] italic">
                    &ldquo;{item.verse}&rdquo;
                    <footer className="text-sm not-italic font-semibold text-[#C5A46D] mt-1">
                      — {item.reference}
                    </footer>
                  </blockquote>
                  <p className="text-base text-[#505B63] leading-relaxed whitespace-pre-line">
                    {item.reflection}
                  </p>
                  {item.author && (
                    <p className="text-xs text-[#505B63] pt-2 border-t border-gray-100">
                      Reflection by {item.author}
                    </p>
                  )}
                </div>
              </article>
            ))
          )}
        </div>
      </section>

      <PageSectionsRenderer sections={cmsPage?.sections} />
    </PublicLayout>
  );
}
