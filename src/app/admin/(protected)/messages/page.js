'use client';

import ResourceManager from '@/components/admin/ResourceManager';

const CATEGORIES = [
  { value: 'vicar_message', label: "Vicar's Message" },
  { value: 'spiritual_message', label: 'Spiritual Message' },
  { value: 'parish_notice', label: 'Parish Notice' },
];

export default function AdminMessagesPage() {
  return (
    <ResourceManager
      title="Parish & Spiritual Messages"
      description="Manage Vicar's messages and spiritual communications."
      endpoint="/api/admin/messages"
      folder="bahrain-parish/messages"
      categoryOptions={CATEGORIES}
      columns={[
        { key: 'title', label: 'Title' },
        { key: 'authorName', label: 'Author' },
        { key: 'category', label: 'Category', render: (i) => i.category?.replace('_', ' ') },
        { key: 'date', label: 'Date', render: (i) => (i.date ? new Date(i.date).toLocaleDateString() : '—') },
      ]}
      fields={[
        { name: 'title', label: 'Message Title', required: true },
        { name: 'authorName', label: 'Author Name', required: true },
        { name: 'authorRole', label: 'Author Role', defaultValue: 'Vicar' },
        { name: 'authorPhotoUrl', label: 'Author Photograph', type: 'image' },
        { name: 'category', label: 'Category', type: 'select', options: CATEGORIES, defaultValue: 'spiritual_message' },
        { name: 'excerpt', label: 'Short Excerpt', type: 'textarea', rows: 2 },
        { name: 'content', label: 'Full Message', type: 'textarea', rows: 6, required: true },
        { name: 'date', label: 'Date', type: 'date' },
        { name: 'imageUrl', label: 'Cover Image (Optional)', type: 'image' },
        { name: 'isFeatured', label: 'Featured', type: 'checkbox', defaultValue: false },
        { name: 'isPublished', label: 'Published', type: 'checkbox', defaultValue: true },
      ]}
    />
  );
}
