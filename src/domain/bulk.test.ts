import { expect, it } from 'vitest';
import { assignRange, datesBetween, paintDay, rangeError } from './bulk';

const id = () => 'n';

it('paints on and off', () => {
  const painted = paintDay({}, 'd', ['a'], id);
  expect(painted).toEqual({ d: [{ id: 'n', typeId: 'a', notes: '' }] });
  expect(paintDay(painted, 'd', ['a'], id)).toEqual({});
});

it('assigns a range, replacing or adding', () => {
  const dates = datesBetween('2026-12-31', '2027-01-01');
  expect(dates).toEqual(['2026-12-31', '2027-01-01']);
  const old = { '2026-12-31': [{ id: 'o', typeId: 'b' }] };
  expect(assignRange(old, dates, 'a', true, id)['2026-12-31']).toHaveLength(1);
  expect(assignRange(old, dates, 'a', false, id)['2026-12-31']).toHaveLength(2);
});

it('accepts both endpoints at the legacy range limit and rejects longer or invalid ranges', () => {
  expect(rangeError('2024-01-01', '2025-01-01')).toBeUndefined();
  expect(datesBetween('2024-01-01', '2025-01-01')).toHaveLength(367);
  expect(rangeError('2024-01-01', '2025-01-02')).toBe('range_too_long');
  expect(rangeError('', '2024-01-01')).toBe('check_date_range');
  expect(rangeError('2024-05-01', '2024-04-30')).toBe('check_date_range');
});

it('keeps the original shift format when assigning one day and preserves unrelated shifts', () => {
  const dates = datesBetween('2026-12-26', '2026-12-26');
  const existing = { id: 'old', typeId: 'b', notes: 'Yoga' };
  const old = { '2026-12-26': [existing], '2026-12-27': [existing] };
  const added = { id: 'n', typeId: 'a', notes: '' };
  expect(assignRange(old, dates, 'a', false, id)['2026-12-26']).toEqual([existing, added]);
  expect(assignRange(old, dates, 'a', true, id)).toEqual({ '2026-12-26': [added], '2026-12-27': [existing] });
  expect(old['2026-12-26']).toEqual([existing]);
});
