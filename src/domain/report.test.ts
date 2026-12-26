import { expect, it } from 'vitest';
import { buildReport } from './report';

it('lists only days with content and adds up hours', () => {
  const type = { id: 'a', name: 'Day', start: '09:00', end: '17:00', breakMins: 0, isWork: true };
  const report = buildReport({ shiftTypes: [type], shifts: { b: [{ typeId: 'a' }] }, notes: {} }, ['a', 'b']);
  expect(report).toEqual({ rows: [{ date: 'b', shifts: 'Day', hours: 8, notes: '' }], total: 8 });
});
