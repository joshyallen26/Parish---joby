import { MapPin, Phone, Mail, Clock, ExternalLink } from 'lucide-react';
import { getPageBySlug, getWebsiteSettings } from '@/lib/publicData';
import PublicLayout from '@/components/public/PublicLayout';
import PageHero from '@/components/public/PageHero';
import ContactForm from '@/components/public/ContactForm';
import PageSectionsRenderer from '@/components/public/PageSectionsRenderer';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Contact Us',
  description: 'Contact Bahrain Mar Thoma Parish, Kingdom of Bahrain.',
};

export default async function ContactPage() {
  const [settings, cmsPage] = await Promise.all([
    getWebsiteSettings(),
    getPageBySlug('contact'),
  ]);

  return (
    <PublicLayout settings={settings}>
      <PageHero
        eyebrow={cmsPage?.eyebrow || 'Get in Touch'}
        title={cmsPage?.title || 'Contact Us'}
        subtitle={
          cmsPage?.subtitle ||
          'We welcome your prayers, enquiries, and visits to Bahrain Mar Thoma Parish.'
        }
      />

      <section className="py-16 bg-[#FAFAF8]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-3 gap-10">
          <div className="space-y-6">
            <div className="bg-white p-6 rounded-2xl border border-gray-200 space-y-5">
              <h2 className="text-lg font-semibold text-[#263746]">
                {settings.parishName || 'Parish Office'}
              </h2>
              <div className="space-y-4 text-sm text-[#505B63]">
                <p className="flex items-start gap-3">
                  <MapPin className="w-5 h-5 text-[#C5A46D] shrink-0 mt-0.5" />
                  <span>{settings.address}</span>
                </p>
                <p className="flex items-center gap-3">
                  <Phone className="w-5 h-5 text-[#C5A46D] shrink-0" />
                  <span>{settings.phone}</span>
                </p>
                {settings.alternatePhone && (
                  <p className="flex items-center gap-3">
                    <Phone className="w-5 h-5 text-[#C5A46D] shrink-0" />
                    <span>{settings.alternatePhone}</span>
                  </p>
                )}
                <p className="flex items-center gap-3">
                  <Mail className="w-5 h-5 text-[#C5A46D] shrink-0" />
                  <span>{settings.email}</span>
                </p>
                {settings.officeHours && (
                  <p className="flex items-start gap-3">
                    <Clock className="w-5 h-5 text-[#C5A46D] shrink-0 mt-0.5" />
                    <span>{settings.officeHours}</span>
                  </p>
                )}
              </div>

              {(settings.facebookUrl || settings.instagramUrl || settings.youtubeUrl) && (
                <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-gray-100">
                  {settings.facebookUrl && (
                    <a
                      href={settings.facebookUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3 py-1 rounded-md border border-gray-200 text-xs font-medium text-[#263746] hover:border-[#C5A46D]"
                    >
                      Facebook
                    </a>
                  )}
                  {settings.instagramUrl && (
                    <a
                      href={settings.instagramUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3 py-1 rounded-md border border-gray-200 text-xs font-medium text-[#263746] hover:border-[#C5A46D]"
                    >
                      Instagram
                    </a>
                  )}
                  {settings.youtubeUrl && (
                    <a
                      href={settings.youtubeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3 py-1 rounded-md border border-gray-200 text-xs font-medium text-[#263746] hover:border-[#C5A46D]"
                    >
                      YouTube
                    </a>
                  )}
                </div>
              )}

              {settings.googleMapsLink && (
                <a
                  href={settings.googleMapsLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#263746] text-white text-sm font-medium hover:bg-[#1c2935] transition-colors"
                >
                  <ExternalLink className="w-4 h-4 text-[#C5A46D]" />
                  Get Directions
                </a>
              )}
            </div>

            {settings.googleMapsEmbedUrl && (
              <div className="aspect-[4/3] rounded-2xl overflow-hidden border border-gray-200 bg-white">
                <iframe
                  src={settings.googleMapsEmbedUrl}
                  className="w-full h-full border-0"
                  loading="lazy"
                  title="Parish Location Map"
                  referrerPolicy="no-referrer-when-downgrade"
                  allowFullScreen
                />
              </div>
            )}
          </div>

          <div className="lg:col-span-2">
            <ContactForm />
          </div>
        </div>
      </section>

      <PageSectionsRenderer sections={cmsPage?.sections} />
    </PublicLayout>
  );
}
