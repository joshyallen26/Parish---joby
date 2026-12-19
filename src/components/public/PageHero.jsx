export default function PageHero({ eyebrow, title, subtitle }) {
  return (
    <section className="bg-[#263746] text-white pt-32 pb-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-3">
        {eyebrow && (
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#C5A46D]">
            {eyebrow}
          </p>
        )}
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight text-white">
          {title}
        </h1>
        {subtitle && (
          <p className="text-base text-white/75 max-w-2xl leading-relaxed">{subtitle}</p>
        )}
      </div>
    </section>
  );
}
