import { createCrudHandlers } from '@/lib/crudHandler';
import { Page } from '@/models';

const handlers = createCrudHandlers({
  Model: Page,
  moduleName: 'pages',
  searchFields: ['title', 'slug', 'subtitle'],
  defaultSort: { slug: 1 },
  revalidatePaths: ['/', '/about'],
});

export const { GET, POST, PUT, DELETE } = handlers;
