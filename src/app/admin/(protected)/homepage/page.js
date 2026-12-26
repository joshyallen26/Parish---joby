'use client';

import { Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import ResourceManager from '@/components/admin/ResourceManager';
import HomePageSectionsManager from '@/components/admin/HomePageSectionsManager';

function HomepageManagementContent() {
  const searchParams = useSearchParams();
  const paramTab = searchParams.get('tab');
  const initialTab =
    paramTab === 'schedules'
      ? 'schedules'
      : paramTab === 'banners'
      ? 'banners'
      : 'sections';
  const [tab, setTab] = useState(initialTab);
  const [previewSchedules, setPreviewSchedules] = useState([]);

  useEffect(() => {
    const t = searchParams.get('tab');
    if (t === 'schedules' || t === 'banners' || t === 'sections') {
      setTab(t);
    }
  }, [searchParams]);

  useEffect(() => {
    if (tab !== 'schedules') return;
    fetch('/api/admin/worship-schedules?status=published&limit=20')
      .then((r) => r.json())
      .then((d) => {
        const active = (d.items || []).filter((s) => s.showOnHomepage !== false);
        setPreviewSchedules(active.slice(0, 3));
      })
      .catch(() => {});
  }, [tab]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2 border-b border-gray-200 pb-3">
        {[
          { id: 'sections', label: 'Home Page Sections' },
          { id: 'banners', label: 'Hero Slideshow' },
          { id: 'schedules', label: 'Worship Schedules' },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
              tab === t.id
                ? 'bg-[#263746] text-white'
                : 'bg-white border border-gray-200 text-[#505B63] hover:text-[#263746]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'sections' && <HomePageSectionsManager />}

      {tab === 'banners' && (
        <ResourceManager
          title="Hero Slideshow Banners"
          description="Manage full-width homepage hero slides, headings, buttons, and display order."
          endpoint="/api/admin/banners"
          publishField="isActive"
          folder="bahrain-parish/banners"
          columns={[
            { key: 'order', label: 'Order' },
            { key: 'mainHeading', label: 'Main Heading' },
            { key: 'smallHeading', label: 'Small Heading' },
          ]}
          fields={[
            { name: 'smallHeading', label: 'Small Heading', defaultValue: 'BAHRAIN MAR THOMA PARISH' },
            { name: 'mainHeading', label: 'Main Heading', required: true, defaultValue: 'United in Faith. Growing in Grace.' },
            { name: 'description', label: 'Description', type: 'textarea', rows: 2, defaultValue: 'A community of worship, fellowship and service.' },
            { name: 'imageUrl', label: 'Slide Image', type: 'image', required: true },
            { name: 'primaryButtonLabel', label: 'Primary Button Label', defaultValue: 'Discover Our Parish' },
            { name: 'primaryButtonLink', label: 'Primary Button Link', defaultValue: '/about' },
            { name: 'secondaryButtonLabel', label: 'Secondary Button Label', defaultValue: 'Watch Live' },
            { name: 'secondaryButtonLink', label: 'Secondary Button Link', defaultValue: '/watch-live' },
            { name: 'order', label: 'Display Order', type: 'number', defaultValue: 0 },
            { name: 'isActive', label: 'Active (Visible on Homepage)', type: 'checkbox', defaultValue: true },
          ]}
        />
      )}

      {tab === 'schedules' && (
        <div className="space-y-6">
          {/* Homepage Floating Box Preview */}
          <div className="bg-[#263746] rounded-xl p-5 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#C5A46D]">
                Homepage Hero Floating Box Preview
              </p>
              <p className="text-xs text-white/75">
                Displays up to 3 published schedules with &ldquo;Show on Homepage&rdquo; enabled.
              </p>
            </div>
            <div className="w-full sm:w-[320px] bg-white/10 backdrop-blur-md border border-white/15 rounded-lg px-4 py-3">
              <div className="flex items-center justify-between pb-2 border-b border-white/10">
                <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#C5A46D]">
                  Worship Timings
                </span>
              </div>
              {previewSchedules.length === 0 ? (
                <p className="text-xs text-white/60 py-2">
                  No active homepage schedules selected.
                </p>
              ) : (
                <div className="divide-y divide-white/10">
                  {previewSchedules.map((item) => {
                    const venue = (item.venue || item.location || '').trim();
                    return (
                      <div key={item._id} className="py-2 flex items-start gap-3">
                        <span className="w-[68px] shrink-0 text-xs font-semibold text-[#C5A46D]">
                          {item.time}
                        </span>
                        <div className="border-l border-white/15 pl-3 min-w-0">
                          <p className="text-xs font-medium text-white truncate">{item.serviceName}</p>
                          <p className="text-[11px] text-white/75 truncate">
                            {item.day}
                            {venue ? ` · ${venue}` : ''}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          <ResourceManager
            title="Worship & Service Schedules"
            description="Manage Holy Communion, Sunday Worship, and Prayer Meeting timings."
            endpoint="/api/admin/worship-schedules"
            columns={[
              { key: 'order', label: 'Order' },
              { key: 'serviceName', label: 'Service Name' },
              { key: 'day', label: 'Day' },
              { key: 'time', label: 'Time' },
              {
                key: 'venue',
                label: 'Venue',
                render: (i) => i.venue || i.location || '—',
              },
              {
                key: 'showOnHomepage',
                label: 'Hero Box',
                render: (i) =>
                  i.showOnHomepage !== false ? (
                    <span className="px-2 py-0.5 rounded text-[11px] font-semibold bg-[#C5A46D]/20 text-[#263746]">
                      Shown
                    </span>
                  ) : (
                    <span className="text-xs text-gray-400">Hidden</span>
                  ),
              },
            ]}
            fields={[
              { name: 'serviceName', label: 'Service Name', required: true },
              { name: 'category', label: 'Category / Label', defaultValue: 'Holy Communion', placeholder: 'e.g. Holy Communion, Prayer Meeting' },
              { name: 'day', label: 'Worship Day', required: true, placeholder: 'e.g. Friday / Sunday' },
              { name: 'time', label: 'Worship Time', required: true, placeholder: 'e.g. 07:30 AM' },
              { name: 'venue', label: 'Venue', placeholder: 'e.g. Parish Church, Main Church Hall, Online' },
              { name: 'description', label: 'Optional Description', type: 'textarea', rows: 2 },
              { name: 'order', label: 'Display Order', type: 'number', defaultValue: 0 },
              { name: 'showOnHomepage', label: 'Show in Homepage Floating Box', type: 'checkbox', defaultValue: true },
              { name: 'isPublished', label: 'Published', type: 'checkbox', defaultValue: true },
            ]}
          />
        </div>
      )}
    </div>
  );
}

export default function HomepageManagementPage() {
  return (
    <Suspense fallback={<p className="text-sm text-[#505B63]">Loading homepage management...</p>}>
      <HomepageManagementContent />
    </Suspense>
  );
}
