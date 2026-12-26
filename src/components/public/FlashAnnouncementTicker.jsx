'use client';

import Link from 'next/link';

const CATEGORY_LABELS = {
  parish_theme: 'PARISH THEME',
  upcoming_event: 'UPCOMING EVENT',
  worship: 'WORSHIP',
  important_announcement: 'ANNOUNCEMENT',
  general_news: 'PARISH NEWS',
};

export default function FlashAnnouncementTicker({ items = [], enabled = true }) {
  if (!enabled || !Array.isArray(items) || items.length === 0) {
    return null;
  }

  const renderItem = (item, idx, suffix) => {
    const label = CATEGORY_LABELS[item.category] || 'ANNOUNCEMENT';
    const text = item.description ? `${item.title}: ${item.description}` : item.title;

    const content = (
      <span className="inline-flex items-center gap-2 whitespace-nowrap">
        <span className="text-[#C5A46D] font-semibold tracking-wider uppercase">
          {label}:
        </span>
        <span className="text-white/95 font-normal">{text}</span>
      </span>
    );

    return (
      <span key={`${item._id || 'item'}-${idx}-${suffix}`} className="inline-flex items-center">
        {item.link ? (
          item.link.startsWith('http') ? (
            <a
              href={item.link}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:underline focus:outline-none"
            >
              {content}
            </a>
          ) : (
            <Link href={item.link} className="hover:underline focus:outline-none">
              {content}
            </Link>
          )
        ) : (
          content
        )}
        <span className="mx-5 text-[#C5A46D]/70 select-none" aria-hidden="true">
          •
        </span>
      </span>
    );
  };

  // Ensure enough copies so even 1-2 short announcements fill wide screens seamlessly
  const baseList =
    items.length === 1
      ? [...items, ...items, ...items, ...items]
      : items.length === 2
      ? [...items, ...items]
      : items;

  return (
    <div
      className="relative z-30 mt-[4.5rem] w-full bg-[#263746] text-white border-b border-white/10 h-[30px] sm:h-[34px] flex items-center overflow-hidden ticker-wrapper"
      role="region"
      aria-label="Parish Flash Announcements"
    >
      <div className="animate-ticker items-center text-[11px] sm:text-xs tracking-wide px-2">
        <div className="flex items-center">
          {baseList.map((item, idx) => renderItem(item, idx, 'a'))}
        </div>
        <div className="flex items-center" aria-hidden="true">
          {baseList.map((item, idx) => renderItem(item, idx, 'b'))}
        </div>
      </div>
    </div>
  );
}
