import { createCrudHandlers } from '@/lib/crudHandler';
import { CalendarEvent } from '@/models';

const handlers = createCrudHandlers({
  Model: CalendarEvent,
  moduleName: 'calendarEvents',
  searchFields: ['title', 'description', 'location'],
  defaultSort: { date: 1 },
  revalidatePaths: ['/church-calendar', '/member-zone'],
});

export const { GET, POST, PUT, DELETE } = handlers;
