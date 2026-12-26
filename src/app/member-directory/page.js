import { getPageBySlug, getPublicDirectoryMembers, getWebsiteSettings } from '@/lib/publicData';
import PublicLayout from '@/components/public/PublicLayout';
import PageHero from '@/components/public/PageHero';
import MemberDirectoryClient from '@/components/public/MemberDirectoryClient';
import PageSectionsRenderer from '@/components/public/PageSectionsRenderer';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Member Directory',
  description: 'Public parish member directory for Bahrain Mar Thoma Parish.',
};

export default async function MemberDirectoryPage() {
  const [settings, members, cmsPage] = await Promise.all([
    getWebsiteSettings(),
    getPublicDirectoryMembers(),
    getPageBySlug('member-directory'),
  ]);

  return (
    <PublicLayout settings={settings}>
      <PageHero
        eyebrow={cmsPage?.eyebrow || 'Parish Community'}
        title={cmsPage?.title || 'Member Directory'}
        subtitle={
          cmsPage?.subtitle ||
          'Connect with registered parish families who have opted into public directory visibility.'
        }
      />

      <section className="py-16 bg-[#FAFAF8]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <MemberDirectoryClient members={members} />
        </div>
      </section>

      <PageSectionsRenderer sections={cmsPage?.sections} />
    </PublicLayout>
  );
}
