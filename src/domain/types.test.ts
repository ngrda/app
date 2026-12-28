import { expect, it } from 'vitest';
import { deleteType } from './types';

const type = { id: 'a', name: 'A', start: '', end: '', breakMins: 0, isWork: true, isExtra: false, isVacation: false, color: '#000000' };

it('removes the type and its shifts', () => {
  const shifts = { d1: [{ id: '1', typeId: 'a' }], d2: [{ id: '2', typeId: 'b' }] };
  const result = deleteType({ shiftTypes: [type], shifts, notes: {}, settings: {} }, 'a');
  expect(result).toEqual({ shiftTypes: [], shifts: { d2: shifts.d2 } });
});
