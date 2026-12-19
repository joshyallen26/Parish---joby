import { getMemberSession } from '@/lib/auth';
import { getWebsiteSettings } from '@/lib/publicData';
import PublicLayout from '@/components/public/PublicLayout';
import PageHero from '@/components/public/PageHero';
import MemberZoneClient from '@/components/public/MemberZoneClient';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Member Zone',
  description: 'Protected portal for Bahrain Mar Thoma Parish members.',
};

export default async function MemberZonePage() {
  const [settings, member] = await Promise.all([
    getWebsiteSettings(),
    getMemberSession(),
  ]);

  return (
    <PublicLayout settings={settings}>
      <PageHero
        eyebrow="Parish Community"
        title="Member Zone"
        subtitle="Exclusive resources, newsletters, parish forms, and directory for registered parish members."
      />

      <section className="py-16 bg-[#FAFAF8]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <MemberZoneClient initialMember={member} />
        </div>
      </section>
    </PublicLayout>
  );
}
