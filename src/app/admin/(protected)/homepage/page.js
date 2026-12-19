'use client';

import { useState } from 'react';
import ResourceManager from '@/components/admin/ResourceManager';

export default function HomepageManagementPage() {
  const [tab, setTab] = useState('banners');

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2 border-b border-gray-200 pb-3">
        {[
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
        <ResourceManager
          title="Worship & Service Schedules"
          description="Manage Holy Communion, Sunday Worship, and Prayer Meeting timings."
          endpoint="/api/admin/worship-schedules"
          columns={[
            { key: 'order', label: 'Order' },
            { key: 'serviceName', label: 'Service Name' },
            { key: 'day', label: 'Day' },
            { key: 'time', label: 'Time' },
            { key: 'location', label: 'Location' },
          ]}
          fields={[
            { name: 'serviceName', label: 'Service Name', required: true },
            { name: 'day', label: 'Day', required: true, placeholder: 'e.g. Friday / Sunday' },
            { name: 'time', label: 'Time', required: true, placeholder: 'e.g. 7:30 AM' },
            { name: 'location', label: 'Location', defaultValue: 'Main Sanctuary' },
            { name: 'description', label: 'Optional Description', type: 'textarea', rows: 2 },
            { name: 'order', label: 'Display Order', type: 'number', defaultValue: 0 },
            { name: 'isPublished', label: 'Published', type: 'checkbox', defaultValue: true },
          ]}
        />
      )}
    </div>
  );
}
