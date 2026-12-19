import { createCrudHandlers } from '@/lib/crudHandler';
import { ParishForm } from '@/models';

const handlers = createCrudHandlers({
  Model: ParishForm,
  moduleName: 'parishForms',
  searchFields: ['title', 'description', 'category'],
  defaultSort: { createdAt: -1 },
  revalidatePaths: ['/parish-forms', '/member-zone'],
});

export const { GET, POST, PUT, DELETE } = handlers;
