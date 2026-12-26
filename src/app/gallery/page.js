import { getGalleryData, getPageBySlug, getWebsiteSettings } from '@/lib/publicData';
import PublicLayout from '@/components/public/PublicLayout';
import PageHero from '@/components/public/PageHero';
import GalleryClient from '@/components/public/GalleryClient';
import PageSectionsRenderer from '@/components/public/PageSectionsRenderer';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Photo & Video Gallery',
  description: 'Photographs and videos from worship services, feasts, and community gatherings at Bahrain Mar Thoma Parish.',
};

export default async function GalleryPage() {
  const [settings, { albums, items }, cmsPage] = await Promise.all([
    getWebsiteSettings(),
    getGalleryData(),
    getPageBySlug('gallery'),
  ]);

  return (
    <PublicLayout settings={settings}>
      <PageHero
        eyebrow={cmsPage?.eyebrow || 'Moments of Fellowship'}
        title={cmsPage?.title || 'Parish Gallery'}
        subtitle={
          cmsPage?.subtitle ||
          'Browse photographs and videos from parish celebrations, ministry activities, and worship.'
        }
      />

      <section className="py-16 bg-[#FAFAF8]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <GalleryClient albums={albums} items={items} />
        </div>
      </section>

      <PageSectionsRenderer sections={cmsPage?.sections} />
    </PublicLayout>
  );
}
