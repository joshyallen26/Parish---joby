import Link from 'next/link';
import { Mail, Phone } from 'lucide-react';
import { getLeadershipList, getPageBySlug, getWebsiteSettings } from '@/lib/publicData';
import PublicLayout from '@/components/public/PublicLayout';
import PageHero from '@/components/public/PageHero';
import PageSectionsRenderer from '@/components/public/PageSectionsRenderer';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Parish Leadership',
  description: 'Vicar, Assistant Vicar, Bishops, Office Bearers, and Kaishthana Samithy of Bahrain Mar Thoma Parish.',
};

const CATEGORIES = [
  { key: 'all', label: 'All Leadership' },
  { key: 'vicar', label: 'Vicar' },
  { key: 'assistant_vicar', label: 'Assistant Vicar' },
  { key: 'bishops', label: 'Bishops' },
  { key: 'office_bearers', label: 'Office Bearers' },
  { key: 'kaishthana_samithy', label: 'Kaishthana Samithy' },
];

export default async function LeadershipPage({ searchParams }) {
  const params = await searchParams;
  const activeCategory = params?.category || 'all';

  const [settings, leaders, cmsPage] = await Promise.all([
    getWebsiteSettings(),
    getLeadershipList(activeCategory === 'all' ? null : activeCategory),
    getPageBySlug('leadership'),
  ]);

  return (
    <PublicLayout settings={settings}>
      <PageHero
        eyebrow={cmsPage?.eyebrow || 'Shepherding & Governance'}
        title={cmsPage?.title || 'Parish Leadership'}
        subtitle={
          cmsPage?.subtitle ||
          'Clergy, diocesan bishops, office bearers, and Kaishthana Samithy members guiding our parish.'
        }
      />

      <section className="py-14 bg-[#FAFAF8]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          {/* Category Filter */}
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((cat) => (
              <Link
                key={cat.key}
                href={cat.key === 'all' ? '/leadership' : `/leadership?category=${cat.key}`}
                className={`px-4 py-2 rounded-full text-sm font-medium transition ${
                  activeCategory === cat.key
                    ? 'bg-[#263746] text-white'
                    : 'bg-white border border-gray-200 text-[#505B63] hover:border-[#C5A46D]'
                }`}
              >
                {cat.label}
              </Link>
            ))}
          </div>

          {leaders.length === 0 ? (
            <div className="bg-white p-12 rounded-xl border border-gray-200 text-center text-sm text-[#505B63]">
              No leadership profiles found in this category.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
              {leaders.map((leader) => (
                <div
                  key={leader._id}
                  className="bg-white rounded-xl overflow-hidden border border-gray-200/80 flex flex-col"
                >
                  <div className="aspect-[4/4] bg-[#F1F2F0] overflow-hidden">
                    {leader.photoUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={leader.photoUrl}
                        alt={leader.name}
                        className="w-full h-full object-cover object-top"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-2xl font-semibold text-[#263746]/40">
                        {leader.name?.charAt(0)}
                      </div>
                    )}
                  </div>
                  <div className="p-6 space-y-3 flex-1 flex flex-col">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-[#C5A46D]">
                        {leader.designation}
                      </p>
                      <h2 className="text-xl font-semibold text-[#263746] mt-1">
                        {leader.name}
                      </h2>
                      {leader.termPeriod && (
                        <p className="text-xs text-[#505B63] mt-0.5">{leader.termPeriod}</p>
                      )}
                    </div>
                    {leader.bio && (
                      <p className="text-sm text-[#505B63] leading-relaxed flex-1">
                        {leader.bio}
                      </p>
                    )}
                    {(leader.email || leader.phone) && (
                      <div className="pt-3 border-t border-gray-100 space-y-1.5 text-xs text-[#505B63]">
                        {leader.email && (
                          <p className="flex items-center gap-2">
                            <Mail className="w-3.5 h-3.5 text-[#C5A46D]" /> {leader.email}
                          </p>
                        )}
                        {leader.phone && (
                          <p className="flex items-center gap-2">
                            <Phone className="w-3.5 h-3.5 text-[#C5A46D]" /> {leader.phone}
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      <PageSectionsRenderer sections={cmsPage?.sections} />
    </PublicLayout>
  );
}
