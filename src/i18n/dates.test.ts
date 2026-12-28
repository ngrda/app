import { expect, it } from 'vitest';
import { weekDays } from '../domain/week';
import { weekLabel } from './dates';

it.each([
  [new Date(2026, 11, 26), '21–27 de diciembre de 2026', 'December 21–27, 2026'],
  [new Date(2026, 8, 1), '31 ago – 6 sep 2026', 'Aug 31 – Sep 6, 2026'],
  [new Date(2027, 0, 1), '28 dic 2026 – 3 ene 2027', 'Dec 28, 2026 – Jan 3, 2027'],
] as const)('formats the week containing %s in both languages', (date, es, en) => {
  const days = weekDays(date);
  expect(weekLabel(days[0].date, days[6].date, 'es')).toBe(es);
  expect(weekLabel(days[0].date, days[6].date, 'en')).toBe(en);
});
