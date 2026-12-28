import { expect, it } from 'vitest';
import { listGroups } from './list';

const night = { id: 'a', name: 'Night', color: '#EDF123', start: '22:00', end: '06:00', breakMins: 0, isWork: true, isExtra: false, isVacation: false };
const shift = { id: '1', typeId: 'a', notes: 'Ward 7' };
const note = { id: '2', text: 'Doctor' };
const data = {
  shiftTypes: [night],
  shifts: { '2026-12-27': [shift, { id: '3', typeId: 'missing' }], '2026-12-28': [] },
  notes: { '2026-12-24': [note], '2026-12-27': [note] },
};

it('sorts days, keeps unknown types and skips empty dates', () => {
  const { results } = listGroups(data, '  ');
  expect(results.map(({ date }) => date)).toEqual(['2026-12-24', '2026-12-27']);
  expect(results[1].entries).toHaveLength(2);
});

it.each(['nig', ' WARD 7 '])('matches only the individual shift for %s', (query) => {
  expect(listGroups(data, query).results).toEqual([{ date: '2026-12-27', entries: [shift], notes: [] }]);
});

it('matches individual notes and distinguishes no matches from an empty calendar', () => {
  expect(listGroups(data, 'doctor').results[1]).toEqual({ date: '2026-12-27', entries: [], notes: [note] });
  expect(listGroups(data, 'zzz')).toEqual({ hasContent: true, results: [] });
  expect(listGroups({ ...data, notes: {}, shifts: {} }, 'zzz')).toEqual({ hasContent: false, results: [] });
});
