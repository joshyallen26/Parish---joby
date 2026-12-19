'use client';

import ResourceManager from '@/components/admin/ResourceManager';

export default function AdminEventsPage() {
  return (
    <ResourceManager
      title="Parish Events"
      description="Create and manage upcoming and past parish events."
      endpoint="/api/admin/events"
      folder="bahrain-parish/events"
      columns={[
        { key: 'title', label: 'Event Title' },
        { key: 'date', label: 'Date', render: (i) => (i.date ? new Date(i.date).toLocaleDateString() : '—') },
        { key: 'time', label: 'Time' },
        { key: 'venue', label: 'Venue' },
      ]}
      fields={[
        { name: 'title', label: 'Event Title', required: true },
        { name: 'date', label: 'Event Date', type: 'date', required: true },
        { name: 'endDate', label: 'End Date (Optional)', type: 'date' },
        { name: 'time', label: 'Time (e.g. 6:30 PM)' },
        { name: 'venue', label: 'Venue / Location' },
        { name: 'category', label: 'Category', defaultValue: 'Parish Event' },
        { name: 'imageUrl', label: 'Event Photograph', type: 'image' },
        { name: 'shortDescription', label: 'Short Description', type: 'textarea', rows: 2 },
        { name: 'description', label: 'Full Event Details', type: 'textarea', rows: 5 },
        { name: 'registrationInfo', label: 'Registration Info (optional)' },
        { name: 'registrationUrl', label: 'Registration Link (optional)' },
        { name: 'isFeatured', label: 'Featured', type: 'checkbox', defaultValue: false },
        { name: 'isPublished', label: 'Published', type: 'checkbox', defaultValue: true },
      ]}
    />
  );
}
