import { createCrudHandlers } from '@/lib/crudHandler';
import { BibleReflection } from '@/models';

const handlers = createCrudHandlers({
  Model: BibleReflection,
  moduleName: 'bibleReflections',
  searchFields: ['title', 'verse', 'reference', 'author'],
  defaultSort: { isFeatured: -1, displayOrder: 1, date: -1 },
  revalidatePaths: ['/', '/word-of-god'],
});

export const { GET, POST, PUT, DELETE } = handlers;
