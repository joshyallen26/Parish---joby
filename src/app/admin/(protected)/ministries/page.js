'use client';

import ResourceManager from '@/components/admin/ResourceManager';

export default function AdminMinistriesPage() {
  return (
    <ResourceManager
      title="Parish Ministries"
      description="Manage Yuvajana Sakhyam, Sunday School, Sevika Sangham, Edavaka Mission, Choir, and Senior Citizens."
      endpoint="/api/admin/ministries"
      folder="bahrain-parish/ministries"
      columns={[
        { key: 'order', label: 'Order' },
        { key: 'name', label: 'Ministry Name' },
        { key: 'slug', label: 'Slug' },
        { key: 'coordinatorName', label: 'Coordinator' },
      ]}
      fields={[
        { name: 'name', label: 'Ministry Name', required: true },
        { name: 'slug', label: 'URL Slug (e.g. yuvajana-sakhyam)', required: true },
        { name: 'shortDescription', label: 'Short Description', type: 'textarea', rows: 2, required: true },
        { name: 'introduction', label: 'Full Introduction', type: 'textarea', rows: 5 },
        { name: 'objectives', label: 'Objectives (one per line)', type: 'array', rows: 4 },
        { name: 'activities', label: 'Activities (one per line)', type: 'array', rows: 4 },
        { name: 'imageUrl', label: 'Ministry Image', type: 'image' },
        { name: 'schedule', label: 'Meeting Schedule' },
        { name: 'coordinatorName', label: 'Coordinator Name' },
        { name: 'coordinatorContact', label: 'Coordinator Contact' },
        { name: 'order', label: 'Display Order', type: 'number', defaultValue: 0 },
        { name: 'isFeatured', label: 'Featured on Homepage', type: 'checkbox', defaultValue: true },
        { name: 'isPublished', label: 'Published', type: 'checkbox', defaultValue: true },
      ]}
    />
  );
}
