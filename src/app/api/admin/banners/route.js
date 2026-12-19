import { createCrudHandlers } from '@/lib/crudHandler';
import { Banner } from '@/models';

const handlers = createCrudHandlers({
  Model: Banner,
  moduleName: 'banners',
  searchFields: ['smallHeading', 'mainHeading', 'description'],
  defaultSort: { order: 1, createdAt: -1 },
  revalidatePaths: ['/'],
});

export const { GET, POST, PUT, DELETE } = handlers;
