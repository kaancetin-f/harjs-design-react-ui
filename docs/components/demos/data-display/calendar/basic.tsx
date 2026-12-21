'use client';

import { Calendar, GridSystem } from '@/lib/ui';

const { Flex } = GridSystem;

type EventItem = {
  id: string;
  title: string;
  start: Date;
  end: Date;
};

const at = (dayOffset: number, startHour: number, startMinute: number, endHour: number, endMinute: number) => {
  const start = new Date();
  start.setDate(start.getDate() + dayOffset);
  start.setHours(startHour, startMinute, 0, 0);
  const end = new Date();
  end.setDate(end.getDate() + dayOffset);
  end.setHours(endHour, endMinute, 0, 0);
  return { start, end };
};

const events: EventItem[] = [
  { id: '1', title: 'Design review', ...at(0, 10, 0, 11, 30) },
  { id: '2', title: 'Sprint planning', ...at(1, 13, 0, 14, 0) },
  { id: '3', title: 'Customer call', ...at(2, 9, 30, 10, 15) },
  { id: '4', title: 'Release checklist', ...at(3, 15, 0, 16, 30) },
];

export function CalendarBasic() {
  return (
      <Calendar
        trackedBy="id"
        defaultView="Month"
        data={events}
        renderItem={(item) => <span>{item.title}</span>}
        config={{ locale: 'en' }}
      />
  );
}
