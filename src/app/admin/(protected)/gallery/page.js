'use client';

import { useState, useEffect } from 'react';
import ResourceManager from '@/components/admin/ResourceManager';

export default function AdminGalleryPage() {
  const [tab, setTab] = useState('albums');
  const [albums, setAlbums] = useState([]);

  useEffect(() => {
    fetch('/api/admin/gallery-albums?limit=100')
      .then((r) => r.json())
      .then((d) => setAlbums(d.items || []))
      .catch(() => {});
  }, [tab]);

  const albumOptions = albums.map((a) => ({ value: a._id, label: a.title }));

  return (
    <div className="space-y-6">
      <div className="flex gap-2 border-b border-gray-200 pb-3">
        {[
          { id: 'albums', label: 'Gallery Albums' },
          { id: 'items', label: 'Photos & Videos' },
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

      {tab === 'albums' && (
        <ResourceManager
          title="Gallery Albums"
          description="Organise parish photographs and videos into event albums."
          endpoint="/api/admin/gallery-albums"
          folder="bahrain-parish/gallery"
          columns={[
            { key: 'title', label: 'Album Title' },
            {
              key: 'eventDate',
              label: 'Event Date',
              render: (i) => (i.eventDate ? new Date(i.eventDate).toLocaleDateString() : '—'),
            },
          ]}
          fields={[
            { name: 'title', label: 'Album Title', required: true },
            { name: 'description', label: 'Description', type: 'textarea', rows: 3 },
            { name: 'coverImageUrl', label: 'Cover Photograph', type: 'image' },
            { name: 'eventDate', label: 'Event Date', type: 'date' },
            { name: 'isPublished', label: 'Published', type: 'checkbox', defaultValue: true },
          ]}
        />
      )}

      {tab === 'items' && (
        <ResourceManager
          title="Photos & Videos"
          description="Add photographs or YouTube videos to your gallery albums."
          endpoint="/api/admin/gallery-items"
          folder="bahrain-parish/gallery"
          columns={[
            { key: 'title', label: 'Title' },
            { key: 'type', label: 'Type' },
            { key: 'album', label: 'Album', render: (i) => i.album?.title || '—' },
            { key: 'order', label: 'Order' },
          ]}
          fields={[
            { name: 'album', label: 'Album', type: 'select', required: true, options: albumOptions },
            { name: 'title', label: 'Title / Caption' },
            {
              name: 'type',
              label: 'Media Type',
              type: 'select',
              required: true,
              options: [
                { value: 'image', label: 'Photograph' },
                { value: 'video', label: 'YouTube Video' },
              ],
              defaultValue: 'image',
            },
            { name: 'url', label: 'Image Upload or Video URL', type: 'image', required: true },
            { name: 'youtubeId', label: 'YouTube Video ID (if video, e.g. dQw4w9WgXcQ)' },
            { name: 'caption', label: 'Caption', type: 'textarea', rows: 2 },
            { name: 'order', label: 'Order', type: 'number', defaultValue: 0 },
            { name: 'isPublished', label: 'Published', type: 'checkbox', defaultValue: true },
          ]}
        />
      )}
    </div>
  );
}
