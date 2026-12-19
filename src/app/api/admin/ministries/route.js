import { createCrudHandlers } from '@/lib/crudHandler';
import { Ministry } from '@/models';

const handlers = createCrudHandlers({
  Model: Ministry,
  moduleName: 'ministries',
  searchFields: ['name', 'shortDescription', 'coordinatorName'],
  defaultSort: { order: 1, name: 1 },
  autoSlugFrom: 'name',
  revalidatePaths: ['/', '/ministries'],
});

export const { GET, POST, PUT, DELETE } = handlers;
