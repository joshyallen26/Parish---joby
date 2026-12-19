import { createCrudHandlers } from '@/lib/crudHandler';
import { ContactEnquiry } from '@/models';

const handlers = createCrudHandlers({
  Model: ContactEnquiry,
  moduleName: 'contactEnquiries',
  searchFields: ['name', 'email', 'subject', 'message'],
  defaultSort: { createdAt: -1 },
  allowedRoles: ['super_admin', 'admin', 'content_editor'],
  deleteRoles: ['super_admin', 'admin'],
});

export const { GET, POST, PUT, DELETE } = handlers;
