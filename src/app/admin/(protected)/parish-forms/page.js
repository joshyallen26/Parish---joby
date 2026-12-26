'use client';

import ResourceManager from '@/components/admin/ResourceManager';

export default function AdminParishFormsPage() {
  return (
    <ResourceManager
      title="Parish Forms & Documents"
      description="Manage downloadable membership, baptism, marriage, and general parish forms."
      endpoint="/api/admin/parish-forms"
      folder="bahrain-parish/forms"
      columns={[
        { key: 'title', label: 'Form Title' },
        { key: 'category', label: 'Category' },
        { key: 'fileType', label: 'Format' },
      ]}
      fields={[
        { name: 'title', label: 'Form Title', required: true },
        { name: 'category', label: 'Category (e.g. Membership, Sacraments, General)', defaultValue: 'General' },
        { name: 'fileType', label: 'File Type (e.g. PDF, DOCX)', defaultValue: 'PDF' },
        { name: 'description', label: 'Description', type: 'textarea', rows: 3 },
        { name: 'fileUrl', label: 'Form File Upload', type: 'document' },
        { name: 'externalUrl', label: 'Optional External Form Link (URL)' },
        { name: 'isPublished', label: 'Published', type: 'checkbox', defaultValue: true },
      ]}
    />
  );
}
