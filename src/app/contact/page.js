import { MapPin, Phone, Mail } from 'lucide-react';
import { getWebsiteSettings } from '@/lib/publicData';
import PublicLayout from '@/components/public/PublicLayout';
import PageHero from '@/components/public/PageHero';
import ContactForm from '@/components/public/ContactForm';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Contact Us',
  description: 'Contact Bahrain Mar Thoma Parish, Kingdom of Bahrain.',
};

export default async function ContactPage() {
  const settings = await getWebsiteSettings();

  return (
    <PublicLayout settings={settings}>
      <PageHero
        eyebrow="Get in Touch"
        title="Contact Us"
        subtitle="We welcome your prayers, enquiries, and visits to Bahrain Mar Thoma Parish."
      />

      <section className="py-16 bg-[#FAFAF8]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-3 gap-10">
          <div className="space-y-6">
            <div className="bg-white p-6 rounded-2xl border border-gray-200 space-y-5">
              <h2 className="text-lg font-semibold text-[#263746]">Parish Office</h2>
              <div className="space-y-4 text-sm text-[#505B63]">
                <p className="flex items-start gap-3">
                  <MapPin className="w-5 h-5 text-[#C5A46D] shrink-0" />
                  <span>{settings.address}</span>
                </p>
                <p className="flex items-center gap-3">
                  <Phone className="w-5 h-5 text-[#C5A46D] shrink-0" />
                  <span>{settings.phone}</span>
                </p>
                <p className="flex items-center gap-3">
                  <Mail className="w-5 h-5 text-[#C5A46D] shrink-0" />
                  <span>{settings.email}</span>
                </p>
              </div>
            </div>

            {settings.googleMapsEmbedUrl && (
              <div className="aspect-[4/3] rounded-2xl overflow-hidden border border-gray-200 bg-white">
                <iframe
                  src={settings.googleMapsEmbedUrl}
                  className="w-full h-full border-0"
                  loading="lazy"
                  title="Parish Location Map"
                />
              </div>
            )}
          </div>

          <div className="lg:col-span-2">
            <ContactForm />
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
