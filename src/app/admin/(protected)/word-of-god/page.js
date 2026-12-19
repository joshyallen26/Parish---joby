'use client';

import ResourceManager from '@/components/admin/ResourceManager';

const CATEGORIES = [
  { value: 'daily_verse', label: 'Daily Verse' },
  { value: 'reflection', label: 'Reflection' },
  { value: 'sermon', label: 'Sermon' },
];

export default function AdminWordOfGodPage() {
  return (
    <ResourceManager
      title="Word of God"
      description="Manage Bible verses, daily reflections, and spiritual articles."
      endpoint="/api/admin/bible-reflections"
      folder="bahrain-parish/reflections"
      categoryOptions={CATEGORIES}
      columns={[
        { key: 'reference', label: 'Scripture Reference' },
        { key: 'title', label: 'Title' },
        { key: 'category', label: 'Category', render: (i) => i.category?.replace('_', ' ') },
        { key: 'date', label: 'Date', render: (i) => (i.date ? new Date(i.date).toLocaleDateString() : '—') },
      ]}
      fields={[
        { name: 'title', label: 'Title' },
        { name: 'verse', label: 'Bible Verse', type: 'textarea', rows: 3, required: true },
        { name: 'reference', label: 'Reference (e.g. John 3:16)', required: true },
        { name: 'reflection', label: 'Reflection / Message', type: 'textarea', rows: 5, required: true },
        { name: 'author', label: 'Author', defaultValue: 'Parish Spiritual Desk' },
        { name: 'category', label: 'Category', type: 'select', options: CATEGORIES, defaultValue: 'reflection' },
        { name: 'date', label: 'Date', type: 'date' },
        { name: 'imageUrl', label: 'Optional Image', type: 'image' },
        { name: 'isPublished', label: 'Published', type: 'checkbox', defaultValue: true },
      ]}
    />
  );
}
