'use client';

import ResourceManager from '@/components/admin/ResourceManager';

export default function AdminMembersPage() {
  return (
    <ResourceManager
      title="Member Zone Accounts"
      description="Manage parish member accounts and optional directory visibility."
      endpoint="/api/admin/members"
      publishField="isActive"
      columns={[
        { key: 'fullName', label: 'Full Name' },
        { key: 'email', label: 'Email' },
        { key: 'membershipId', label: 'Membership ID' },
        { key: 'area', label: 'Area' },
      ]}
      fields={[
        { name: 'fullName', label: 'Full Name', required: true },
        { name: 'email', label: 'Email', type: 'email', required: true },
        { name: 'phone', label: 'Phone' },
        { name: 'familyName', label: 'Family / House Name' },
        { name: 'area', label: 'Prayer Group / Area' },
        { name: 'membershipId', label: 'Membership ID' },
        { name: 'password', label: 'Member Zone Password (leave blank to keep existing)', type: 'password' },
        { name: 'isDirectoryVisible', label: 'Show in Public Member Directory', type: 'checkbox', defaultValue: false },
        { name: 'showPhonePublic', label: 'Allow Phone Number in Public Directory', type: 'checkbox', defaultValue: false },
        { name: 'showEmailPublic', label: 'Allow Email in Public Directory', type: 'checkbox', defaultValue: false },
        { name: 'isActive', label: 'Active Account', type: 'checkbox', defaultValue: true },
      ]}
    />
  );
}
