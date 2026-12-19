'use client';

import ResourceManager from '@/components/admin/ResourceManager';

const ROLES = [
  { value: 'super_admin', label: 'Super Admin' },
  { value: 'admin', label: 'Admin' },
  { value: 'content_editor', label: 'Content Editor' },
  { value: 'ministry_coordinator', label: 'Ministry Coordinator' },
];

export default function AdminUsersPage() {
  return (
    <ResourceManager
      title="Administrator Accounts"
      description="Create and manage parish administrators and role-based permissions (Super Admin only)."
      endpoint="/api/admin/users"
      publishField="isActive"
      columns={[
        { key: 'name', label: 'Name' },
        { key: 'username', label: 'Username' },
        { key: 'email', label: 'Email' },
        { key: 'role', label: 'Role', render: (i) => i.role?.replace('_', ' ') },
      ]}
      fields={[
        { name: 'name', label: 'Full Name', required: true },
        { name: 'username', label: 'Username', required: true },
        { name: 'email', label: 'Email Address', type: 'email', required: true },
        { name: 'role', label: 'Role', type: 'select', options: ROLES, required: true, defaultValue: 'content_editor' },
        { name: 'password', label: 'Password (min 8 chars; leave blank when editing to keep current)', type: 'password', required: true },
        { name: 'isActive', label: 'Account Active', type: 'checkbox', defaultValue: true },
      ]}
    />
  );
}
