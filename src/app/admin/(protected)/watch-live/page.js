'use client';

import ResourceManager from '@/components/admin/ResourceManager';

export default function AdminWatchLivePage() {
  return (
    <ResourceManager
      title="Watch Live & Recorded Streams"
      description="Configure live YouTube worship streams and past recorded services."
      endpoint="/api/admin/live-streams"
      folder="bahrain-parish/streams"
      columns={[
        { key: 'title', label: 'Stream Title' },
        {
          key: 'isLive',
          label: 'Live Status',
          render: (i) =>
            i.isLive ? (
              <span className="px-2 py-0.5 rounded-full bg-red-100 text-red-700 text-xs font-semibold">
                LIVE NOW
              </span>
            ) : (
              <span className="text-xs text-gray-500">Recorded / Scheduled</span>
            ),
        },
        {
          key: 'scheduledDate',
          label: 'Date',
          render: (i) => (i.scheduledDate ? new Date(i.scheduledDate).toLocaleDateString() : '—'),
        },
      ]}
      fields={[
        { name: 'title', label: 'Stream Title', required: true },
        { name: 'youtubeUrl', label: 'YouTube Watch / Live URL', required: true },
        { name: 'youtubeId', label: 'YouTube Video ID (optional, auto-extracted if standard URL)' },
        { name: 'scheduledDate', label: 'Scheduled / Service Date', type: 'date' },
        { name: 'description', label: 'Description', type: 'textarea', rows: 3 },
        { name: 'thumbnailUrl', label: 'Custom Thumbnail (Optional)', type: 'image' },
        { name: 'isLive', label: 'Currently Live', type: 'checkbox', defaultValue: false },
        { name: 'isPublished', label: 'Published', type: 'checkbox', defaultValue: true },
      ]}
    />
  );
}
