import { createCrudHandlers } from '@/lib/crudHandler';
import { Leadership } from '@/models';

const handlers = createCrudHandlers({
  Model: Leadership,
  moduleName: 'leadership',
  searchFields: ['name', 'designation', 'category'],
  defaultSort: { order: 1, createdAt: -1 },
  populate: { path: 'ministry', select: 'name slug' },
  revalidatePaths: ['/', '/leadership'],
});

export const { GET, POST, PUT, DELETE } = handlers;
