import { expect, it } from 'vitest';
import { dueReminders } from './reminders';

const notes = { '2026-12-28': [{ id: 'n', text: 'Cita', time: '00:30', notify: true, notifyHours: 2 }] };

it('fires across midnight, only once and only before the event', () => {
  const before = new Date('2026-12-27T23:00');
  expect(dueReminders(notes, before, {})).toHaveLength(1);
  expect(dueReminders(notes, before, { '2026-12-28:n': 1 })).toHaveLength(0);
  expect(dueReminders(notes, new Date('2026-12-28T01:00'), {})).toHaveLength(0);
});
