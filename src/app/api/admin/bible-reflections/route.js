import { createCrudHandlers } from '@/lib/crudHandler';
import { BibleReflection } from '@/models';

const handlers = createCrudHandlers({
  Model: BibleReflection,
  moduleName: 'bibleReflections',
  searchFields: ['title', 'verse', 'reference', 'author'],
  defaultSort: { date: -1 },
  revalidatePaths: ['/', '/word-of-god'],
});

export const { GET, POST, PUT, DELETE } = handlers;
