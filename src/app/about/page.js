import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { getPageBySlug, getWebsiteSettings } from '@/lib/publicData';
import PublicLayout from '@/components/public/PublicLayout';
import PageHero from '@/components/public/PageHero';
import SectionHeading from '@/components/public/SectionHeading';
import PageSectionsRenderer from '@/components/public/PageSectionsRenderer';

export const dynamic = 'force-dynamic';

export async function generateMetadata() {
  const aboutPage = await getPageBySlug('about');
  return {
    title: aboutPage?.metaTitle || 'About Our Parish',
    description:
      aboutPage?.metaDescription ||
      'Learn about the heritage, history, vision, and mission of Bahrain Mar Thoma Parish.',
  };
}

export default async function AboutPage() {
  const [settings, aboutPage, historyPage, visionPage] = await Promise.all([
    getWebsiteSettings(),
    getPageBySlug('about'),
    getPageBySlug('history'),
    getPageBySlug('vision-mission'),
  ]);

  const fallbackSections = [
    {
      sectionId: 'who-we-are',
      sectionType: 'split',
      eyebrow: 'Who We Are',
      heading: 'Our Parish & Community',
      description: aboutPage?.content ? '' : settings.aboutSummary,
      body: aboutPage?.content || '',
      imageUrl: aboutPage?.imageUrl || settings.aboutImageUrl || '',
      imageAlt: aboutPage?.imageAlt || 'Bahrain Mar Thoma Parish',
      imageCaption: aboutPage?.imageCaption || '',
      imagePosition: 'right',
      backgroundStyle: 'white',
      order: 1,
      isEnabled: true,
    },
    {
      sectionId: 'heritage',
      sectionType: 'card',
      eyebrow: historyPage?.eyebrow || 'Heritage',
      heading: historyPage?.title || 'Parish History',
      description: historyPage?.content ? '' : settings.historySummary,
      body: historyPage?.content || '',
      order: 2,
      isEnabled: true,
    },
    {
      sectionId: 'purpose',
      sectionType: 'card',
      eyebrow: visionPage?.eyebrow || 'Purpose',
      heading: visionPage?.title || 'Vision & Mission',
      description:
        visionPage?.content
          ? ''
          : 'To nurture a Christ-centred community in Bahrain through faithful liturgy, scriptural teaching, ecumenical fellowship, and compassionate outreach.',
      body: visionPage?.content || '',
      order: 3,
      isEnabled: true,
    },
  ];

  const rawSections =
    aboutPage?.sections && aboutPage.sections.length > 0
      ? aboutPage.sections
      : fallbackSections;

  const activeSections = rawSections
    .filter((s) => s.isEnabled !== false)
    .sort((a, b) => (a.order || 0) - (b.order || 0));

  // Group adjacent 'card' sections (heritage + purpose) into the 2-column grid
  const renderBlocks = [];
  let i = 0;
  while (i < activeSections.length) {
    const curr = activeSections[i];
    const next = activeSections[i + 1];
    if (curr.sectionType === 'card' && next && next.sectionType === 'card') {
      renderBlocks.push({ type: 'card-pair', items: [curr, next], key: `pair-${i}` });
      i += 2;
    } else if (curr.sectionType === 'card') {
      renderBlocks.push({ type: 'card-single', items: [curr], key: `single-${i}` });
      i += 1;
    } else {
      renderBlocks.push({ type: 'standard', item: curr, key: `std-${curr._id || curr.sectionId || i}` });
      i += 1;
    }
  }

  return (
    <PublicLayout settings={settings}>
      <PageHero
        eyebrow={aboutPage?.eyebrow || 'Our Heritage'}
        title={aboutPage?.title || 'About Bahrain Mar Thoma Parish'}
        subtitle={
          aboutPage?.subtitle ||
          'Rooted in the apostolic heritage of the Mar Thoma Syrian Church, serving families across the Kingdom of Bahrain.'
        }
      />

      {renderBlocks.map((block) => {
        if (block.type === 'card-pair' || block.type === 'card-single') {
          return (
            <section key={block.key} id="history" className="py-16 bg-[#FAFAF8] scroll-mt-20">
              <div
                className={`max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 ${
                  block.type === 'card-pair' ? 'md:grid-cols-2' : ''
                } gap-10`}
              >
                {block.items.map((card, cIdx) => (
                  <div
                    key={card._id || card.sectionId || cIdx}
                    className="bg-white p-8 rounded-xl border border-gray-200/80 space-y-4"
                  >
                    <SectionHeading
                      eyebrow={card.eyebrow || card.subtitle}
                      title={card.heading || ''}
                      subtitle={card.eyebrow ? card.subtitle : ''}
                    />
                    {card.description && (
                      <p className="text-sm sm:text-base text-[#505B63] leading-relaxed whitespace-pre-line">
                        {card.description}
                      </p>
                    )}
                    {card.body && (
                      <div
                        className="text-sm sm:text-base text-[#505B63] leading-relaxed space-y-2 [&_ul]:list-disc [&_ul]:pl-5 [&_a]:underline"
                        dangerouslySetInnerHTML={{ __html: card.body }}
                      />
                    )}
                    {card.imageUrl && (
                      <figure className="pt-2 space-y-1.5">
                        <div className="aspect-[16/9] rounded-lg overflow-hidden bg-[#F1F2F0]">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={card.imageUrl}
                            alt={card.imageAlt || card.heading || 'Parish image'}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        {card.imageCaption && (
                          <figcaption className="text-xs text-[#505B63]">{card.imageCaption}</figcaption>
                        )}
                      </figure>
                    )}
                    {card.buttonLabel && card.buttonLink && (
                      <div className="pt-1">
                        <Link
                          href={card.buttonLink}
                          className="inline-flex items-center gap-2 text-sm font-semibold text-[#263746] hover:text-[#C5A46D]"
                        >
                          {card.buttonLabel} <ArrowRight className="w-4 h-4" />
                        </Link>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </section>
          );
        }

        return <PageSectionsRenderer key={block.key} sections={[block.item]} />;
      })}
    </PublicLayout>
  );
}
