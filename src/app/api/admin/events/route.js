import { createCrudHandlers } from '@/lib/crudHandler';
import { Event } from '@/models';

const handlers = createCrudHandlers({
  Model: Event,
  moduleName: 'events',
  searchFields: ['title', 'venue', 'category', 'shortDescription'],
  defaultSort: { date: -1 },
  autoSlugFrom: 'title',
  populate: { path: 'ministry', select: 'name slug' },
  revalidatePaths: ['/', '/events'],
});

export const { GET, POST, PUT, DELETE } = handlers;
