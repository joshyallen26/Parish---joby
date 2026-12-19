import { createCrudHandlers } from '@/lib/crudHandler';
import { Newsletter } from '@/models';

const handlers = createCrudHandlers({
  Model: Newsletter,
  moduleName: 'newsletters',
  searchFields: ['title', 'description', 'issueNumber'],
  defaultSort: { publishDate: -1 },
  revalidatePaths: ['/newsletters', '/member-zone'],
});

export const { GET, POST, PUT, DELETE } = handlers;
