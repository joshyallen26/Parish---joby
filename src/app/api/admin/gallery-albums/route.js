import { createCrudHandlers } from '@/lib/crudHandler';
import { GalleryAlbum } from '@/models';

const handlers = createCrudHandlers({
  Model: GalleryAlbum,
  moduleName: 'galleryAlbums',
  searchFields: ['title', 'description'],
  defaultSort: { eventDate: -1 },
  autoSlugFrom: 'title',
  populate: { path: 'event', select: 'title slug' },
  revalidatePaths: ['/', '/gallery'],
});

export const { GET, POST, PUT, DELETE } = handlers;
