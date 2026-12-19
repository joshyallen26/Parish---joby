export default function SectionHeading({ eyebrow, title, subtitle, align = 'left' }) {
  const centered = align === 'center';
  return (
    <div className={centered ? 'text-center max-w-2xl mx-auto space-y-3' : 'space-y-3'}>
      {eyebrow && (
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#C5A46D]">
          {eyebrow}
        </p>
      )}
      <h2 className="text-2xl sm:text-3xl font-semibold text-[#263746] tracking-tight">
        {title}
      </h2>
      <div className={`h-0.5 w-12 bg-[#C5A46D] ${centered ? 'mx-auto' : ''}`} />
      {subtitle && (
        <p className="text-sm sm:text-base text-[#505B63] leading-relaxed">{subtitle}</p>
      )}
    </div>
  );
}
