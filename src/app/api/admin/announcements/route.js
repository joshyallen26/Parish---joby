import { createCrudHandlers } from '@/lib/crudHandler';
import { Announcement } from '@/models';

const handlers = createCrudHandlers({
  Model: Announcement,
  moduleName: 'announcements',
  searchFields: ['title', 'description'],
  defaultSort: { publishDate: -1 },
  revalidatePaths: ['/'],
});

export const { GET, POST, PUT, DELETE } = handlers;
