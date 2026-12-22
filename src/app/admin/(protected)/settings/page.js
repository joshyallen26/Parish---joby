'use client';

import { useEffect, useState } from 'react';
import { Loader2, CheckCircle2, AlertCircle } from 'lucide-react';
import FileUploadField from '@/components/admin/FileUploadField';

export default function AdminSettingsPage() {
  const [form, setForm] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    fetch('/api/admin/settings')
      .then((r) => r.json())
      .then((d) => setForm(d.settings || {}))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    setToast(null);
    try {
      const res = await fetch('/api/admin/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to save settings');
      setForm(data.settings);
      setToast({ type: 'success', message: 'Website settings saved and published.' });
    } catch (err) {
      setToast({ type: 'error', message: err.message });
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return <p className="text-sm text-[#505B63]">Loading settings...</p>;
  }

  const update = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h2 className="text-2xl font-semibold text-[#263746]">Website Settings</h2>
        <p className="text-sm text-[#505B63] mt-1">
          Configure parish identity, logo, homepage welcome & about summaries, contact info, and social links.
        </p>
      </div>

      {toast && (
        <div
          className={`p-3 rounded-lg flex items-center gap-2 text-sm ${
            toast.type === 'success'
              ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
              : 'bg-red-50 text-red-700 border border-red-200'
          }`}
        >
          {toast.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4" />
          ) : (
            <AlertCircle className="w-4 h-4" />
          )}
          {toast.message}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6 bg-white p-6 rounded-xl border border-gray-200">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="block text-sm font-medium text-[#263746]">Parish Name</label>
            <input
              type="text"
              value={form.parishName || ''}
              onChange={(e) => update('parishName', e.target.value)}
              className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg"
            />
          </div>
          <div className="space-y-1">
            <label className="block text-sm font-medium text-[#263746]">Subtitle</label>
            <input
              type="text"
              value={form.subtitle || ''}
              onChange={(e) => update('subtitle', e.target.value)}
              className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg"
            />
          </div>
        </div>

        <FileUploadField
          label="Parish Logo"
          value={form.logoUrl || ''}
          onChange={(url) => update('logoUrl', url)}
          folder="bahrain-parish/branding"
        />

        <hr className="border-gray-200" />
        <h3 className="text-base font-semibold text-[#263746]">Homepage Welcome & About Sections</h3>

        <div className="space-y-1">
          <label className="block text-sm font-medium text-[#263746]">Welcome Section Title</label>
          <input
            type="text"
            value={form.welcomeTitle || ''}
            onChange={(e) => update('welcomeTitle', e.target.value)}
            className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg"
          />
        </div>
        <div className="space-y-1">
          <label className="block text-sm font-medium text-[#263746]">Welcome Message</label>
          <textarea
            rows={3}
            value={form.welcomeMessage || ''}
            onChange={(e) => update('welcomeMessage', e.target.value)}
            className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg"
          />
        </div>
        <FileUploadField
          label="Welcome Section Photograph"
          value={form.welcomeImageUrl || ''}
          onChange={(url) => update('welcomeImageUrl', url)}
          folder="bahrain-parish/homepage"
        />

        <div className="space-y-1">
          <label className="block text-sm font-medium text-[#263746]">About Summary</label>
          <textarea
            rows={3}
            value={form.aboutSummary || ''}
            onChange={(e) => update('aboutSummary', e.target.value)}
            className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg"
          />
        </div>
        <div className="space-y-1">
          <label className="block text-sm font-medium text-[#263746]">History Summary</label>
          <textarea
            rows={3}
            value={form.historySummary || ''}
            onChange={(e) => update('historySummary', e.target.value)}
            className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg"
          />
        </div>
        <FileUploadField
          label="About Section Photograph"
          value={form.aboutImageUrl || ''}
          onChange={(url) => update('aboutImageUrl', url)}
          folder="bahrain-parish/homepage"
        />

        <hr className="border-gray-200" />
        <h3 className="text-base font-semibold text-[#263746]">Contact & Social Media</h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="space-y-1">
            <label className="block text-sm font-medium text-[#263746]">Contact Number</label>
            <input
              type="text"
              value={form.phone || ''}
              onChange={(e) => update('phone', e.target.value)}
              className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg"
            />
          </div>
          <div className="space-y-1">
            <label className="block text-sm font-medium text-[#263746]">Alternative Contact Number</label>
            <input
              type="text"
              value={form.alternatePhone || ''}
              onChange={(e) => update('alternatePhone', e.target.value)}
              className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg"
            />
          </div>
          <div className="space-y-1">
            <label className="block text-sm font-medium text-[#263746]">Parish Email</label>
            <input
              type="email"
              value={form.email || ''}
              onChange={(e) => update('email', e.target.value)}
              className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="block text-sm font-medium text-[#263746]">Full Parish Address</label>
            <input
              type="text"
              value={form.address || ''}
              onChange={(e) => update('address', e.target.value)}
              className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg"
            />
          </div>
          <div className="space-y-1">
            <label className="block text-sm font-medium text-[#263746]">Office Hours</label>
            <input
              type="text"
              placeholder="e.g. Sun–Thu, 9:00 AM – 5:00 PM"
              value={form.officeHours || ''}
              onChange={(e) => update('officeHours', e.target.value)}
              className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="block text-sm font-medium text-[#263746]">Google Maps Embed URL</label>
            <input
              type="url"
              placeholder="https://www.google.com/maps/embed?pb=..."
              value={form.googleMapsEmbedUrl || ''}
              onChange={(e) => update('googleMapsEmbedUrl', e.target.value)}
              className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg"
            />
          </div>
          <div className="space-y-1">
            <label className="block text-sm font-medium text-[#263746]">Google Maps Directions URL</label>
            <input
              type="url"
              placeholder="https://maps.google.com/?q=..."
              value={form.googleMapsLink || ''}
              onChange={(e) => update('googleMapsLink', e.target.value)}
              className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg"
            />
          </div>
        </div>

        {form.googleMapsEmbedUrl && (
          <div className="space-y-2">
            <p className="text-xs font-medium text-[#505B63]">Google Map Preview</p>
            <div className="aspect-[16/7] rounded-xl overflow-hidden border border-gray-200 bg-[#F1F2F0]">
              <iframe
                src={form.googleMapsEmbedUrl}
                className="w-full h-full border-0"
                loading="lazy"
                title="Google Maps Preview"
              />
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="space-y-1">
            <label className="block text-sm font-medium text-[#263746]">Facebook URL</label>
            <input
              type="text"
              value={form.facebookUrl || ''}
              onChange={(e) => update('facebookUrl', e.target.value)}
              className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg"
            />
          </div>
          <div className="space-y-1">
            <label className="block text-sm font-medium text-[#263746]">YouTube URL</label>
            <input
              type="text"
              value={form.youtubeUrl || ''}
              onChange={(e) => update('youtubeUrl', e.target.value)}
              className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg"
            />
          </div>
          <div className="space-y-1">
            <label className="block text-sm font-medium text-[#263746]">Instagram URL</label>
            <input
              type="text"
              value={form.instagramUrl || ''}
              onChange={(e) => update('instagramUrl', e.target.value)}
              className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg"
            />
          </div>
        </div>

        <div className="space-y-1">
          <label className="block text-sm font-medium text-[#263746]">Footer Introduction</label>
          <textarea
            rows={2}
            value={form.footerIntro || ''}
            onChange={(e) => update('footerIntro', e.target.value)}
            className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg"
          />
        </div>

        <div className="space-y-1">
          <label className="block text-sm font-medium text-[#263746]">Copyright Text</label>
          <input
            type="text"
            value={form.copyrightText || ''}
            onChange={(e) => update('copyrightText', e.target.value)}
            className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg"
          />
        </div>

        <div className="pt-2">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg bg-[#263746] text-white text-sm font-medium hover:bg-[#1c2935] disabled:opacity-60"
          >
            {saving && <Loader2 className="w-4 h-4 animate-spin" />}
            Save Website Settings
          </button>
        </div>
      </form>
    </div>
  );
}
