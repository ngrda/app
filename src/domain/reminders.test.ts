import { expect, it } from 'vitest';
import { dueReminders, weeklyDigest } from './reminders';

const notes = { '2026-12-28': [{ id: 'n', text: 'Cita', time: '00:30', notify: true, notifyHours: 2 }] };

it('fires across midnight, only once and only before the event', () => {
  const before = new Date('2026-12-27T23:00');
  expect(dueReminders(notes, before, {})).toHaveLength(1);
  expect(dueReminders(notes, before, { '2026-12-28:n': 1 })).toHaveLength(0);
  expect(dueReminders(notes, new Date('2026-12-28T01:00'), {})).toHaveLength(0);
});

const sunday = new Date('2026-12-27T09:00');

it('only sends the summary once on Sunday, even for an empty week', () => {
  expect(weeklyDigest({}, sunday, {}, 'es')?.body).toContain('No tienes notas');
  expect(weeklyDigest(notes, sunday, { '2026-12-27': 1 }, 'es')).toBeNull();
  expect(weeklyDigest(notes, new Date('2026-12-28T09:00'), {}, 'es')).toBeNull();
});

it('includes Sunday through Saturday across years and previews five notes', () => {
  const digest = weeklyDigest({
    '2026-12-27': Array.from({ length: 5 }, (_, i) => ({ id: String(i), text: 'Sunday' })),
    '2027-01-02': [{ id: 'a', text: 'Saturday' }],
    '2027-01-03': [{ id: 'b', text: 'Next Sunday' }],
  }, sunday, {}, 'en');
  expect(digest?.body).toContain('6 notes');
  expect(digest?.body.match(/Sunday/g)).toHaveLength(5);
  expect(digest?.body).toContain('…and 1 more');
});
