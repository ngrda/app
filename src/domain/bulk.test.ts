import { expect, it } from 'vitest';
import { assignRange, datesBetween, paintDay } from './bulk';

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
