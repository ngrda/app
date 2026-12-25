import { expect, it } from 'vitest';
import { weekDays } from './week';

it('returns Monday to Sunday across a year change', () => {
  const days = weekDays(new Date(2027, 0, 1));
  expect(days[0]?.key).toBe('2026-12-28');
  expect(days[6]?.key).toBe('2027-01-03');
});
