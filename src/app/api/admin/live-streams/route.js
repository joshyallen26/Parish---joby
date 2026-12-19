import { createCrudHandlers } from '@/lib/crudHandler';
import { LiveStream } from '@/models';

const handlers = createCrudHandlers({
  Model: LiveStream,
  moduleName: 'liveStreams',
  searchFields: ['title', 'description'],
  defaultSort: { isLive: -1, scheduledDate: -1 },
  revalidatePaths: ['/watch-live'],
});

export const { GET, POST, PUT, DELETE } = handlers;
