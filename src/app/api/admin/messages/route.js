import { createCrudHandlers } from '@/lib/crudHandler';
import { Message } from '@/models';

const handlers = createCrudHandlers({
  Model: Message,
  moduleName: 'messages',
  searchFields: ['title', 'authorName', 'excerpt'],
  defaultSort: { date: -1 },
  autoSlugFrom: 'title',
  revalidatePaths: ['/', '/messages'],
});

export const { GET, POST, PUT, DELETE } = handlers;
