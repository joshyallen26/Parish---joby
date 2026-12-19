'use client';

import ResourceManager from '@/components/admin/ResourceManager';

const CATEGORIES = [
  { value: 'vicar', label: 'Vicar' },
  { value: 'assistant_vicar', label: 'Assistant Vicar' },
  { value: 'bishops', label: 'Bishops' },
  { value: 'office_bearers', label: 'Office Bearers' },
  { value: 'kaishthana_samithy', label: 'Kaishthana Samithy' },
];

export default function AdminLeadershipPage() {
  return (
    <ResourceManager
      title="Parish Leadership"
      description="Manage Vicar, Assistant Vicar, Bishops, Office Bearers, and Kaishthana Samithy profiles."
      endpoint="/api/admin/leadership"
      folder="bahrain-parish/leadership"
      categoryOptions={CATEGORIES}
      columns={[
        { key: 'name', label: 'Name' },
        { key: 'designation', label: 'Designation' },
        { key: 'category', label: 'Category', render: (i) => i.category?.replace('_', ' ') },
        { key: 'order', label: 'Order' },
      ]}
      fields={[
        { name: 'name', label: 'Full Name', required: true },
        { name: 'designation', label: 'Designation', required: true },
        { name: 'category', label: 'Category', type: 'select', required: true, options: CATEGORIES },
        { name: 'photoUrl', label: 'Photograph', type: 'image' },
        { name: 'bio', label: 'Short Biography', type: 'textarea', rows: 4 },
        { name: 'email', label: 'Email', type: 'email' },
        { name: 'phone', label: 'Phone' },
        { name: 'termPeriod', label: 'Term Period (optional)' },
        { name: 'order', label: 'Display Order', type: 'number', defaultValue: 0 },
        { name: 'isPublished', label: 'Published', type: 'checkbox', defaultValue: true },
      ]}
    />
  );
}
