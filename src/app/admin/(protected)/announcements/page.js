'use client';

import { useEffect, useState } from 'react';
import ResourceManager from '@/components/admin/ResourceManager';

const PRIORITIES = [
  { value: 'normal', label: 'Normal' },
  { value: 'high', label: 'High' },
  { value: 'urgent', label: 'Urgent' },
];

const CATEGORIES = [
  { value: 'parish_theme', label: 'Parish Theme' },
  { value: 'upcoming_event', label: 'Upcoming Event' },
  { value: 'worship', label: 'Worship' },
  { value: 'important_announcement', label: 'Important Announcement' },
  { value: 'general_news', label: 'General News' },
];

const CATEGORY_LABELS = {
  parish_theme: 'PARISH THEME',
  upcoming_event: 'UPCOMING EVENT',
  worship: 'WORSHIP',
  important_announcement: 'ANNOUNCEMENT',
  general_news: 'PARISH NEWS',
};

export default function AdminAnnouncementsPage() {
  const [tickerEnabled, setTickerEnabled] = useState(true);
  const [savingToggle, setSavingToggle] = useState(false);
  const [tickerItems, setTickerItems] = useState([]);

  useEffect(() => {
    fetch('/api/admin/settings')
      .then((r) => r.json())
      .then((d) => {
        if (d.settings && typeof d.settings.tickerEnabled === 'boolean') {
          setTickerEnabled(d.settings.tickerEnabled);
        }
      })
      .catch(() => {});

    fetch('/api/admin/announcements?status=published&limit=20')
      .then((r) => r.json())
      .then((d) => {
        const now = new Date();
        const active = (d.items || []).filter(
          (i) => i.showInTicker && (!i.expiryDate || new Date(i.expiryDate) >= now)
        );
        setTickerItems(active);
      })
      .catch(() => {});
  }, []);

  async function handleToggleTicker() {
    const next = !tickerEnabled;
    setSavingToggle(true);
    try {
      const res = await fetch('/api/admin/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tickerEnabled: next }),
      });
      if (res.ok) setTickerEnabled(next);
    } finally {
      setSavingToggle(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Global Ticker Controls & Live Preview */}
      <div className="bg-white rounded-xl border border-gray-200 p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-semibold text-[#263746]">
              Homepage Flash Announcements Ticker
            </h3>
            <p className="text-xs text-[#505B63] mt-0.5">
              Enable or disable the thin scrolling announcement bar below the navbar on the homepage.
            </p>
          </div>
          <button
            type="button"
            onClick={handleToggleTicker}
            disabled={savingToggle}
            className={`px-4 py-2 rounded-lg text-xs font-semibold transition ${
              tickerEnabled
                ? 'bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100'
                : 'bg-gray-100 text-gray-600 border border-gray-200 hover:bg-gray-200'
            }`}
          >
            {tickerEnabled ? 'Ticker Enabled (Click to Disable)' : 'Ticker Disabled (Click to Enable)'}
          </button>
        </div>

        <div className="rounded-lg overflow-hidden border border-gray-200">
          <div className="bg-[#263746] text-white h-[34px] px-3 flex items-center overflow-x-auto text-xs whitespace-nowrap">
            {!tickerEnabled ? (
              <span className="text-white/60 italic">Ticker is currently disabled.</span>
            ) : tickerItems.length === 0 ? (
              <span className="text-white/60 italic">
                No active ticker announcements. Enable &ldquo;Show in Homepage Ticker&rdquo; on an announcement below.
              </span>
            ) : (
              tickerItems.map((item, idx) => (
                <span key={item._id} className="inline-flex items-center">
                  <span className="text-[#C5A46D] font-semibold uppercase tracking-wider mr-1.5">
                    {CATEGORY_LABELS[item.category] || 'ANNOUNCEMENT'}:
                  </span>
                  <span className="text-white/95">
                    {item.description ? `${item.title}: ${item.description}` : item.title}
                  </span>
                  {idx < tickerItems.length - 1 && (
                    <span className="mx-4 text-[#C5A46D]/70">•</span>
                  )}
                </span>
              ))
            )}
          </div>
        </div>
      </div>

      <ResourceManager
        title="Parish & Flash Announcements"
        description="Publish parish notices, set categories, priorities, start/expiry dates, and homepage ticker visibility."
        endpoint="/api/admin/announcements"
        folder="bahrain-parish/announcements"
        categoryOptions={CATEGORIES}
        columns={[
          { key: 'title', label: 'Title' },
          {
            key: 'category',
            label: 'Category',
            render: (i) => CATEGORY_LABELS[i.category] || i.category || 'ANNOUNCEMENT',
          },
          {
            key: 'showInTicker',
            label: 'Ticker',
            render: (i) =>
              i.showInTicker ? (
                <span className="px-2 py-0.5 rounded text-[11px] font-semibold bg-[#C5A46D]/20 text-[#263746]">
                  In Ticker
                </span>
              ) : (
                <span className="text-xs text-gray-400">No</span>
              ),
          },
          {
            key: 'expiryDate',
            label: 'Expires',
            render: (i) => (i.expiryDate ? new Date(i.expiryDate).toLocaleDateString() : 'No expiry'),
          },
        ]}
        fields={[
          { name: 'title', label: 'Announcement Title', required: true },
          { name: 'description', label: 'Message / Description', type: 'textarea', rows: 3, required: true },
          { name: 'category', label: 'Category', type: 'select', options: CATEGORIES, defaultValue: 'important_announcement' },
          { name: 'priority', label: 'Priority', type: 'select', options: PRIORITIES, defaultValue: 'normal' },
          { name: 'link', label: 'Optional Destination Link (e.g. /events or https://...)' },
          { name: 'displayOrder', label: 'Display Order', type: 'number', defaultValue: 0 },
          { name: 'publishDate', label: 'Start / Publication Date', type: 'date' },
          { name: 'expiryDate', label: 'Expiry Date (Optional)', type: 'date' },
          { name: 'imageUrl', label: 'Optional Image', type: 'image' },
          { name: 'showInTicker', label: 'Show in Homepage Flash Ticker', type: 'checkbox', defaultValue: false },
          { name: 'isPublished', label: 'Published', type: 'checkbox', defaultValue: true },
        ]}
      />
    </div>
  );
}
