import { Radio, Calendar } from 'lucide-react';
import { getLiveStreamsData, getPageBySlug, getWebsiteSettings } from '@/lib/publicData';
import { extractYouTubeId, formatDate } from '@/lib/utils';
import PublicLayout from '@/components/public/PublicLayout';
import PageHero from '@/components/public/PageHero';
import SectionHeading from '@/components/public/SectionHeading';
import PageSectionsRenderer from '@/components/public/PageSectionsRenderer';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Watch Live',
  description: 'Watch live worship services and recorded sermons from Bahrain Mar Thoma Parish.',
};

export default async function WatchLivePage() {
  const [settings, streams, cmsPage] = await Promise.all([
    getWebsiteSettings(),
    getLiveStreamsData(),
    getPageBySlug('watch-live'),
  ]);

  const featured = streams.find((s) => s.isLive) || streams[0] || null;
  const featuredYtId = featured
    ? featured.youtubeId || extractYouTubeId(featured.youtubeUrl)
    : '';
  const previous = streams.filter((s) => s._id !== featured?._id);

  return (
    <PublicLayout settings={settings}>
      <PageHero
        eyebrow={cmsPage?.eyebrow || 'Live Worship'}
        title={cmsPage?.title || 'Watch Live'}
        subtitle={
          cmsPage?.subtitle ||
          'Join our Holy Communion and worship services online from anywhere.'
        }
      />

      <section className="py-16 bg-[#FAFAF8]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
          {featured ? (
            <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-sm">
              <div className="aspect-video w-full bg-black">
                {featuredYtId ? (
                  <iframe
                    src={`https://www.youtube.com/embed/${featuredYtId}`}
                    className="w-full h-full"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    title={featured.title}
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-white text-sm">
                    Stream embed unavailable.{' '}
                    <a
                      href={featured.youtubeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline ml-1 text-[#C5A46D]"
                    >
                      Open on YouTube
                    </a>
                  </div>
                )}
              </div>
              <div className="p-6 sm:p-8 space-y-2">
                <div className="flex flex-wrap items-center gap-3">
                  {featured.isLive ? (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-100 text-red-700 text-xs font-semibold">
                      <Radio className="w-3.5 h-3.5" /> LIVE NOW
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 text-xs text-[#C5A46D] font-semibold">
                      <Calendar className="w-3.5 h-3.5" /> {formatDate(featured.scheduledDate)}
                    </span>
                  )}
                </div>
                <h2 className="text-2xl font-semibold text-[#263746]">{featured.title}</h2>
                {featured.description && (
                  <p className="text-sm sm:text-base text-[#505B63]">{featured.description}</p>
                )}
              </div>
            </div>
          ) : (
            <div className="bg-white p-12 rounded-xl border border-gray-200 text-center space-y-2">
              <Radio className="w-8 h-8 text-[#C5A46D] mx-auto" />
              <h2 className="text-lg font-semibold text-[#263746]">No Active Stream</h2>
              <p className="text-sm text-[#505B63]">
                Live stream links will appear here before the next worship service.
              </p>
            </div>
          )}

          {previous.length > 0 && (
            <div className="space-y-6">
              <SectionHeading eyebrow="Archive" title="Previous Recorded Services" />
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {previous.map((s) => {
                  const ytId = s.youtubeId || extractYouTubeId(s.youtubeUrl);
                  return (
                    <a
                      key={s._id}
                      href={s.youtubeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="bg-white rounded-xl overflow-hidden border border-gray-200/80 hover:border-[#C5A46D] transition group"
                    >
                      <div className="aspect-video bg-[#F1F2F0] overflow-hidden">
                        {(s.thumbnailUrl || ytId) && (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={s.thumbnailUrl || `https://img.youtube.com/vi/${ytId}/hqdefault.jpg`}
                            alt={s.title}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                          />
                        )}
                      </div>
                      <div className="p-4 space-y-1">
                        <p className="text-xs text-[#C5A46D] font-semibold">
                          {formatDate(s.scheduledDate)}
                        </p>
                        <h3 className="text-base font-semibold text-[#263746] group-hover:text-[#C5A46D]">
                          {s.title}
                        </h3>
                      </div>
                    </a>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </section>

      <PageSectionsRenderer sections={cmsPage?.sections} />
    </PublicLayout>
  );
}
