import { createCrudHandlers } from '@/lib/crudHandler';
import { GalleryItem } from '@/models';

const handlers = createCrudHandlers({
  Model: GalleryItem,
  moduleName: 'galleryItems',
  searchFields: ['title', 'caption'],
  defaultSort: { order: 1, createdAt: -1 },
  populate: { path: 'album', select: 'title slug' },
  revalidatePaths: ['/', '/gallery'],
});

export const { GET, POST, PUT, DELETE } = handlers;
