import { createCrudHandlers } from '@/lib/crudHandler';
import { WorshipSchedule } from '@/models';

const handlers = createCrudHandlers({
  Model: WorshipSchedule,
  moduleName: 'worshipSchedules',
  searchFields: ['serviceName', 'day', 'venue', 'location'],
  defaultSort: { order: 1 },
  revalidatePaths: ['/'],
});

export const { GET, POST, PUT, DELETE } = handlers;
