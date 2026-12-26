'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, Radio } from 'lucide-react';

const FALLBACK_SLIDES = [
  {
    _id: 'default-1',
    smallHeading: 'BAHRAIN MAR THOMA PARISH',
    mainHeading: 'United in Faith. Growing in Grace.',
    description: 'A community of worship, fellowship and service.',
    imageUrl:
      'https://images.unsplash.com/photo-1548625149-fc4a29cf7092?auto=format&fit=crop&w=1920&q=85',
    primaryButtonLabel: 'Discover Our Parish',
    primaryButtonLink: '/about',
    secondaryButtonLabel: 'Watch Live',
    secondaryButtonLink: '/watch-live',
  },
];

export default function HeroSlideshow({ banners = [], schedules = [], hasTicker = false }) {
  const slides = banners.length > 0 ? banners : FALLBACK_SLIDES;
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (slides.length <= 1) return;
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % slides.length);
    }, 6500);
    return () => clearInterval(timer);
  }, [slides.length]);

  const current = slides[index] || slides[0];

  const prev = () => setIndex((i) => (i - 1 + slides.length) % slides.length);
  const next = () => setIndex((i) => (i + 1) % slides.length);

  const homepageSchedules = (schedules || []).filter((s) => s.showOnHomepage !== false);
  const visibleSchedules = homepageSchedules.slice(0, 3);
  const hasMoreSchedules = (schedules || []).length > visibleSchedules.length;

  return (
    <section
      className={`relative w-full overflow-hidden bg-[#263746] ${
        hasTicker
          ? 'min-h-[540px] md:h-[85vh] md:max-h-[860px]'
          : 'min-h-[580px] md:h-[92vh] md:max-h-[920px]'
      }`}
    >
      <AnimatePresence mode="wait">
        <motion.div
          key={current._id || index}
          initial={{ opacity: 0, scale: 1.03 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.9, ease: 'easeOut' }}
          className="absolute inset-0"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={current.imageUrl}
            alt={current.mainHeading}
            className="w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/55 via-black/40 to-[#263746]/80" />
        </motion.div>
      </AnimatePresence>

      {/* Content */}
      <div
        className={`relative z-10 h-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col justify-center items-start ${
          hasTicker ? 'py-16 md:py-0' : 'pt-24 pb-12 md:py-0'
        }`}
      >
        <motion.div
          key={`text-${current._id || index}`}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
          className="max-w-2xl space-y-5 md:pt-8"
        >
          {current.smallHeading && (
            <p className="text-xs sm:text-sm font-semibold tracking-[0.22em] uppercase text-[#C5A46D]">
              {current.smallHeading}
            </p>
          )}
          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-semibold text-white leading-[1.15] tracking-tight">
            {current.mainHeading}
          </h1>
          {current.description && (
            <p className="text-base sm:text-lg text-white/85 font-light max-w-xl leading-relaxed">
              {current.description}
            </p>
          )}

          <div className="flex flex-wrap items-center gap-3 pt-2">
            {current.primaryButtonLabel && (
              <Link
                href={current.primaryButtonLink || '/about'}
                className="px-6 py-3 rounded-md bg-[#C5A46D] text-[#263746] text-sm font-semibold hover:bg-[#b5935c] transition-colors"
              >
                {current.primaryButtonLabel}
              </Link>
            )}
            {current.secondaryButtonLabel && (
              <Link
                href={current.secondaryButtonLink || '/watch-live'}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-md border border-white/60 text-white text-sm font-medium hover:bg-white/10 transition-colors"
              >
                <Radio className="w-4 h-4 text-[#C5A46D]" />
                {current.secondaryButtonLabel}
              </Link>
            )}
          </div>
        </motion.div>

        {/* Mobile Floating Worship Timings Box (below hero content, never covering text) */}
        {visibleSchedules.length > 0 && (
          <div className="mt-8 w-full max-w-sm md:hidden">
            <WorshipBox
              schedules={visibleSchedules}
              hasMore={hasMoreSchedules}
            />
          </div>
        )}
      </div>

      {/* Desktop & Tablet Floating Worship Timings Box (bottom-right) */}
      {visibleSchedules.length > 0 && (
        <div className="hidden md:block absolute bottom-6 right-6 lg:bottom-8 lg:right-10 z-20 w-[275px] lg:w-[330px]">
          <WorshipBox
            schedules={visibleSchedules}
            hasMore={hasMoreSchedules}
          />
        </div>
      )}

      {/* Controls */}
      {slides.length > 1 && (
        <>
          <button
            type="button"
            onClick={prev}
            aria-label="Previous slide"
            className="hidden sm:flex absolute left-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-black/30 hover:bg-black/55 text-white items-center justify-center transition"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={next}
            aria-label="Next slide"
            className="hidden sm:flex absolute right-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-black/30 hover:bg-black/55 text-white items-center justify-center transition"
          >
            <ChevronRight className="w-5 h-5" />
          </button>

          <div className="hidden md:flex absolute bottom-8 left-1/2 -translate-x-1/2 z-20 items-center gap-2">
            {slides.map((s, i) => (
              <button
                key={s._id || i}
                type="button"
                onClick={() => setIndex(i)}
                aria-label={`Go to slide ${i + 1}`}
                className={`h-2 rounded-full transition-all ${
                  i === index ? 'w-8 bg-[#C5A46D]' : 'w-2 bg-white/50 hover:bg-white'
                }`}
              />
            ))}
          </div>
        </>
      )}
    </section>
  );
}

function WorshipBox({ schedules, hasMore }) {
  return (
    <div className="bg-[#263746]/75 backdrop-blur-md border border-white/20 rounded-lg shadow-lg px-4 py-3 text-white">
      <div className="flex items-center justify-between pb-2 border-b border-white/10">
        <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#C5A46D]">
          Worship Timings
        </span>
        {hasMore && (
          <Link
            href="/#worship-schedules"
            className="text-[11px] font-medium text-white/75 hover:text-[#C5A46D] transition-colors"
          >
            View All →
          </Link>
        )}
      </div>

      <div className="divide-y divide-white/10">
        {schedules.map((item) => {
          const venue = (item.venue || item.location || '').trim();
          return (
            <div key={item._id} className="py-2 first:pt-2 last:pb-0.5 flex items-start gap-3">
              <span className="w-[68px] shrink-0 text-xs font-semibold text-[#C5A46D] tabular-nums leading-snug pt-0.5">
                {item.time}
              </span>
              <div className="border-l border-white/15 pl-3 min-w-0">
                <p className="text-xs font-medium text-white leading-snug truncate">
                  {item.serviceName}
                </p>
                <p className="text-[11px] text-white/75 leading-tight mt-0.5 truncate">
                  {item.day}
                  {venue ? ` · ${venue}` : ''}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
