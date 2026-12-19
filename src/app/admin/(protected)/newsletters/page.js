'use client';

import ResourceManager from '@/components/admin/ResourceManager';

export default function AdminNewslettersPage() {
  return (
    <ResourceManager
      title="Parish Newsletters"
      description="Upload and publish parish newsletters with PDF downloads."
      endpoint="/api/admin/newsletters"
      folder="bahrain-parish/newsletters"
      columns={[
        { key: 'title', label: 'Title' },
        { key: 'issueNumber', label: 'Issue' },
        {
          key: 'publishDate',
          label: 'Publish Date',
          render: (i) => (i.publishDate ? new Date(i.publishDate).toLocaleDateString() : '—'),
        },
      ]}
      fields={[
        { name: 'title', label: 'Newsletter Title', required: true },
        { name: 'issueNumber', label: 'Issue Number / Month' },
        { name: 'publishDate', label: 'Publication Date', type: 'date' },
        { name: 'description', label: 'Description', type: 'textarea', rows: 3 },
        { name: 'coverImageUrl', label: 'Cover Image', type: 'image' },
        { name: 'pdfUrl', label: 'Newsletter PDF', type: 'document', required: true },
        { name: 'isPublished', label: 'Published', type: 'checkbox', defaultValue: true },
      ]}
    />
  );
}
