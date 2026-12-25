import { expect, it } from 'vitest';
import { listDates } from './list';

it('sorts, searches and skips empty days', () => {
  const data = {
    shiftTypes: [{ id: 'a', name: 'Night' }],
    shifts: { '2026-12-27': [{ typeId: 'a' }], '2026-12-28': [] },
    notes: { '2026-12-24': [{ text: 'Doctor' }] },
  };
  expect(listDates(data, '')).toEqual(['2026-12-24', '2026-12-27']);
  expect(listDates(data, 'nig')).toEqual(['2026-12-27']);
});
