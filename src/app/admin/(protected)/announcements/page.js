'use client';

import ResourceManager from '@/components/admin/ResourceManager';

const PRIORITIES = [
  { value: 'normal', label: 'Normal' },
  { value: 'high', label: 'High' },
  { value: 'urgent', label: 'Urgent' },
];

export default function AdminAnnouncementsPage() {
  return (
    <ResourceManager
      title="Parish Announcements"
      description="Publish important parish notices, priorities, and expiry dates."
      endpoint="/api/admin/announcements"
      folder="bahrain-parish/announcements"
      columns={[
        { key: 'title', label: 'Title' },
        { key: 'priority', label: 'Priority' },
        {
          key: 'publishDate',
          label: 'Published',
          render: (i) => (i.publishDate ? new Date(i.publishDate).toLocaleDateString() : '—'),
        },
        {
          key: 'expiryDate',
          label: 'Expires',
          render: (i) => (i.expiryDate ? new Date(i.expiryDate).toLocaleDateString() : 'No expiry'),
        },
      ]}
      fields={[
        { name: 'title', label: 'Announcement Title', required: true },
        { name: 'description', label: 'Description', type: 'textarea', rows: 4, required: true },
        { name: 'priority', label: 'Priority', type: 'select', options: PRIORITIES, defaultValue: 'normal' },
        { name: 'publishDate', label: 'Publication Date', type: 'date' },
        { name: 'expiryDate', label: 'Expiry Date (Optional)', type: 'date' },
        { name: 'imageUrl', label: 'Optional Image', type: 'image' },
        { name: 'isPublished', label: 'Published', type: 'checkbox', defaultValue: true },
      ]}
    />
  );
}
