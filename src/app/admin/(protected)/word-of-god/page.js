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
      description="Manage Bible verses, daily reflections, featured homepage entries, and publication dates."
      endpoint="/api/admin/bible-reflections"
      folder="bahrain-parish/reflections"
      categoryOptions={CATEGORIES}
      columns={[
        { key: 'reference', label: 'Scripture Reference' },
        { key: 'title', label: 'Title' },
        {
          key: 'isFeatured',
          label: 'Homepage',
          render: (i) =>
            i.isFeatured ? (
              <span className="px-2 py-0.5 rounded text-[11px] font-semibold bg-[#C5A46D]/20 text-[#263746]">
                Featured
              </span>
            ) : (
              <span className="text-xs text-gray-400">Standard</span>
            ),
        },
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
        { name: 'date', label: 'Publication Date', type: 'date' },
        { name: 'displayOrder', label: 'Display Order', type: 'number', defaultValue: 0 },
        { name: 'imageUrl', label: 'Optional Image', type: 'image' },
        { name: 'isFeatured', label: 'Feature on Homepage', type: 'checkbox', defaultValue: false },
        { name: 'isPublished', label: 'Published', type: 'checkbox', defaultValue: true },
      ]}
    />
  );
}
