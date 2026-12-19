'use client';

import ResourceManager from '@/components/admin/ResourceManager';

export default function AdminPagesPage() {
  return (
    <ResourceManager
      title="About & History Pages"
      description="Manage dynamic page content for slugs like 'about', 'history', 'vision-mission', 'activities', and 'community'."
      endpoint="/api/admin/pages"
      folder="bahrain-parish/pages"
      columns={[
        { key: 'slug', label: 'Slug' },
        { key: 'title', label: 'Title' },
        { key: 'subtitle', label: 'Subtitle' },
      ]}
      fields={[
        { name: 'slug', label: 'Page Slug (e.g. about, history, vision-mission)', required: true },
        { name: 'title', label: 'Page Title', required: true },
        { name: 'subtitle', label: 'Subtitle' },
        { name: 'imageUrl', label: 'Featured Image', type: 'image' },
        { name: 'content', label: 'Main Content', type: 'textarea', rows: 8 },
        { name: 'isPublished', label: 'Published', type: 'checkbox', defaultValue: true },
      ]}
    />
  );
}
