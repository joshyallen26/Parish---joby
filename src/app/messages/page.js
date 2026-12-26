import { getMessagesList, getPageBySlug, getWebsiteSettings } from '@/lib/publicData';
import { formatDate } from '@/lib/utils';
import PublicLayout from '@/components/public/PublicLayout';
import PageHero from '@/components/public/PageHero';
import PageSectionsRenderer from '@/components/public/PageSectionsRenderer';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Parish & Spiritual Messages',
  description: 'Pastoral letters, Vicar messages, and spiritual reflections from Bahrain Mar Thoma Parish.',
};

export default async function MessagesPage() {
  const [settings, messages, cmsPage] = await Promise.all([
    getWebsiteSettings(),
    getMessagesList(),
    getPageBySlug('messages'),
  ]);

  return (
    <PublicLayout settings={settings}>
      <PageHero
        eyebrow={cmsPage?.eyebrow || 'Pastoral Desk'}
        title={cmsPage?.title || 'Parish & Spiritual Messages'}
        subtitle={
          cmsPage?.subtitle ||
          'Pastoral letters, spiritual guidance, and important parish communications.'
        }
      />

      <section className="py-16 bg-[#FAFAF8]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          {messages.length === 0 ? (
            <p className="text-center text-sm text-[#505B63]">No messages published yet.</p>
          ) : (
            messages.map((msg) => (
              <article
                key={msg._id}
                className="bg-white rounded-xl border border-gray-200/80 p-8 space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#C5A46D] font-semibold uppercase tracking-wider">
                  <span>{msg.category?.replace('_', ' ')}</span>
                  <span className="text-[#505B63] font-normal">{formatDate(msg.date)}</span>
                </div>
                <h2 className="text-2xl font-semibold text-[#263746]">{msg.title}</h2>
                <p className="text-sm font-medium text-[#505B63]">
                  By {msg.authorName} {msg.authorRole ? `· ${msg.authorRole}` : ''}
                </p>
                <p className="text-base text-[#505B63] leading-relaxed whitespace-pre-line pt-2">
                  {msg.content}
                </p>
              </article>
            ))
          )}
        </div>
      </section>

      <PageSectionsRenderer sections={cmsPage?.sections} />
    </PublicLayout>
  );
}
