import { expect, it } from 'vitest';
import { monthCells } from './calendar';

it('builds full weeks starting on Monday', () => {
  const cells = monthCells(2026, 11);
  expect(cells).toHaveLength(35);
  expect(cells[0]?.key).toBe('2026-11-30');
  expect(cells[34]?.key).toBe('2027-01-03');
  expect(cells.filter((cell) => !cell.outside)).toHaveLength(31);
});
