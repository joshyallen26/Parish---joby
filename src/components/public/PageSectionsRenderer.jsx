import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import SectionHeading from './SectionHeading';

const BG_CLASSES = {
  white: 'bg-white text-[#505B63]',
  offwhite: 'bg-[#FAFAF8] text-[#505B63]',
  grey: 'bg-[#F1F2F0] text-[#505B63]',
  slate: 'bg-[#263746] text-white/85',
};

export default function PageSectionsRenderer({ sections = [] }) {
  const active = (sections || [])
    .filter((s) => s.isEnabled !== false)
    .sort((a, b) => (a.order || 0) - (b.order || 0));

  if (active.length === 0) return null;

  return (
    <>
      {active.map((sec, idx) => {
        const bgClass = BG_CLASSES[sec.backgroundStyle] || BG_CLASSES.white;
        const isDark = sec.backgroundStyle === 'slate';
        const hasImage = Boolean(sec.imageUrl) && sec.imagePosition !== 'none';

        return (
          <section key={sec._id || sec.sectionId || idx} className={`py-14 ${bgClass}`}>
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div
                className={
                  hasImage && sec.imagePosition !== 'top'
                    ? 'grid grid-cols-1 lg:grid-cols-2 gap-10 items-center'
                    : 'space-y-6'
                }
              >
                {hasImage && sec.imagePosition === 'top' && (
                  <figure className="space-y-2">
                    <div className="aspect-[21/9] rounded-xl overflow-hidden bg-[#F1F2F0]">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={sec.imageUrl}
                        alt={sec.imageAlt || sec.heading || 'Parish section image'}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    {sec.imageCaption && (
                      <figcaption className="text-xs text-center opacity-75">
                        {sec.imageCaption}
                      </figcaption>
                    )}
                  </figure>
                )}

                {hasImage && sec.imagePosition === 'left' && (
                  <figure className="space-y-2">
                    <div className="aspect-[4/3] rounded-xl overflow-hidden bg-[#F1F2F0]">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={sec.imageUrl}
                        alt={sec.imageAlt || sec.heading || 'Parish section image'}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    {sec.imageCaption && (
                      <figcaption className="text-xs opacity-75">{sec.imageCaption}</figcaption>
                    )}
                  </figure>
                )}

                <div className="space-y-4">
                  {(sec.eyebrow || sec.heading || sec.subtitle) && (
                    <div className={isDark ? '[&_h2]:text-white [&_p]:text-white/75' : ''}>
                      <SectionHeading
                        eyebrow={sec.eyebrow || sec.subtitle}
                        title={sec.heading || ''}
                        subtitle={sec.eyebrow ? sec.subtitle : ''}
                      />
                    </div>
                  )}

                  {sec.description && (
                    <p
                      className={`text-sm sm:text-base leading-relaxed whitespace-pre-line ${
                        isDark ? 'text-white/85' : 'text-[#505B63]'
                      }`}
                    >
                      {sec.description}
                    </p>
                  )}

                  {sec.body && (
                    <div
                      className={`text-sm sm:text-base leading-relaxed space-y-3 ${
                        isDark ? 'text-white/85 [&_a]:text-[#C5A46D]' : 'text-[#505B63] [&_a]:text-[#263746]'
                      } [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5 [&_h2]:text-xl [&_h2]:font-semibold [&_h3]:text-lg [&_h3]:font-semibold [&_a]:underline`}
                      dangerouslySetInnerHTML={{ __html: sec.body }}
                    />
                  )}

                  {sec.buttonLabel && sec.buttonLink && (
                    <div className="pt-2">
                      <Link
                        href={sec.buttonLink}
                        className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-md text-sm font-semibold transition-colors ${
                          isDark
                            ? 'bg-[#C5A46D] text-[#263746] hover:bg-[#b5935c]'
                            : 'bg-[#263746] text-white hover:bg-[#1c2935]'
                        }`}
                      >
                        {sec.buttonLabel}
                        <ArrowRight className="w-4 h-4 text-[#C5A46D]" />
                      </Link>
                    </div>
                  )}
                </div>

                {hasImage && sec.imagePosition !== 'left' && sec.imagePosition !== 'top' && (
                  <figure className="space-y-2">
                    <div className="aspect-[4/3] rounded-xl overflow-hidden bg-[#F1F2F0]">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={sec.imageUrl}
                        alt={sec.imageAlt || sec.heading || 'Parish section image'}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    {sec.imageCaption && (
                      <figcaption className="text-xs opacity-75">{sec.imageCaption}</figcaption>
                    )}
                  </figure>
                )}
              </div>
            </div>
          </section>
        );
      })}
    </>
  );
}
