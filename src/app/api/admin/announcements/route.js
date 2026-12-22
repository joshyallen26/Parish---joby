import { createCrudHandlers } from '@/lib/crudHandler';
import { Announcement } from '@/models';

const handlers = createCrudHandlers({
  Model: Announcement,
  moduleName: 'announcements',
  searchFields: ['title', 'description', 'category'],
  defaultSort: { displayOrder: 1, publishDate: -1 },
  revalidatePaths: ['/'],
});

export const { GET, POST, PUT, DELETE } = handlers;
