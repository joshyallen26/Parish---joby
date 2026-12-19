'use client';

import ResourceManager from '@/components/admin/ResourceManager';

const STATUSES = [
  { value: 'new', label: 'New' },
  { value: 'read', label: 'Read' },
  { value: 'replied', label: 'Replied' },
  { value: 'archived', label: 'Archived' },
];

export default function AdminEnquiriesPage() {
  return (
    <ResourceManager
      title="Contact Enquiries"
      description="View and manage messages submitted through the public contact form."
      endpoint="/api/admin/contact-enquiries"
      statusFilter={false}
      publishField={null}
      allowCreate={false}
      columns={[
        { key: 'name', label: 'Sender Name' },
        { key: 'email', label: 'Email' },
        { key: 'subject', label: 'Subject' },
        { key: 'status', label: 'Status' },
        {
          key: 'createdAt',
          label: 'Received',
          render: (i) => (i.createdAt ? new Date(i.createdAt).toLocaleDateString() : '—'),
        },
      ]}
      fields={[
        { name: 'name', label: 'Sender Name', required: true },
        { name: 'email', label: 'Email', required: true },
        { name: 'phone', label: 'Phone' },
        { name: 'subject', label: 'Subject', required: true },
        { name: 'message', label: 'Message', type: 'textarea', rows: 5, required: true },
        { name: 'status', label: 'Status', type: 'select', options: STATUSES, defaultValue: 'new' },
        { name: 'adminNotes', label: 'Internal Admin Notes', type: 'textarea', rows: 3 },
      ]}
    />
  );
}
