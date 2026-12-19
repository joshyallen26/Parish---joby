'use client';

import ResourceManager from '@/components/admin/ResourceManager';

const CATEGORIES = [
  { value: 'worship', label: 'Worship' },
  { value: 'fellowship', label: 'Fellowship' },
  { value: 'ministry', label: 'Ministry' },
  { value: 'feast', label: 'Feast / Special Day' },
  { value: 'meeting', label: 'Meeting' },
  { value: 'general', label: 'General' },
];

export default function AdminCalendarPage() {
  return (
    <ResourceManager
      title="Church Calendar"
      description="Manage parish calendar events, timings, and categories."
      endpoint="/api/admin/calendar-events"
      categoryOptions={CATEGORIES}
      columns={[
        { key: 'title', label: 'Event Title' },
        { key: 'date', label: 'Date', render: (i) => (i.date ? new Date(i.date).toLocaleDateString() : '—') },
        { key: 'startTime', label: 'Start Time' },
        { key: 'category', label: 'Category' },
      ]}
      fields={[
        { name: 'title', label: 'Event Title', required: true },
        { name: 'date', label: 'Date', type: 'date', required: true },
        { name: 'startTime', label: 'Start Time (e.g. 07:30 AM)' },
        { name: 'endTime', label: 'End Time (e.g. 09:30 AM)' },
        { name: 'category', label: 'Category', type: 'select', options: CATEGORIES, defaultValue: 'general' },
        { name: 'location', label: 'Location' },
        { name: 'description', label: 'Description', type: 'textarea', rows: 3 },
        { name: 'isPublished', label: 'Published', type: 'checkbox', defaultValue: true },
      ]}
    />
  );
}
