import { FileDown, FileText } from 'lucide-react';
import { getParishFormsList, getWebsiteSettings } from '@/lib/publicData';
import PublicLayout from '@/components/public/PublicLayout';
import PageHero from '@/components/public/PageHero';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Parish Forms',
  description: 'Downloadable membership, sacrament, and general forms for Bahrain Mar Thoma Parish.',
};

export default async function ParishFormsPage() {
  const [settings, forms] = await Promise.all([
    getWebsiteSettings(),
    getParishFormsList(),
  ]);

  return (
    <PublicLayout settings={settings}>
      <PageHero
        eyebrow="Administration"
        title="Parish Forms"
        subtitle="Download official parish membership, sacrament, and administrative forms."
      />

      <section className="py-16 bg-[#FAFAF8]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          {forms.length === 0 ? (
            <p className="text-center text-sm text-[#505B63]">No parish forms available yet.</p>
          ) : (
            <div className="space-y-4">
              {forms.map((form) => (
                <div
                  key={form._id}
                  className="bg-white p-6 rounded-xl border border-gray-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="flex items-start gap-4">
                    <div className="w-10 h-10 rounded-lg bg-[#F1F2F0] text-[#263746] flex items-center justify-center shrink-0">
                      <FileText className="w-5 h-5 text-[#C5A46D]" />
                    </div>
                    <div>
                      <span className="text-xs font-semibold uppercase tracking-wider text-[#C5A46D]">
                        {form.category} · {form.fileType}
                      </span>
                      <h2 className="text-lg font-semibold text-[#263746]">{form.title}</h2>
                      {form.description && (
                        <p className="text-sm text-[#505B63] mt-1">{form.description}</p>
                      )}
                    </div>
                  </div>

                  <a
                    href={form.fileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-[#263746] text-white text-sm font-medium hover:bg-[#1c2935] transition shrink-0"
                  >
                    <FileDown className="w-4 h-4 text-[#C5A46D]" />
                    Download
                  </a>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </PublicLayout>
  );
}
