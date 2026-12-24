import { describe, expect, it } from 'vitest';
import { calculateMetrics, calculatePay } from './metrics';
import { shiftDurationHours, type ShiftType } from './shiftMath';

const type = (changes: Partial<ShiftType>): ShiftType => ({
  id: 'day', name: 'Day', start: '09:00', end: '17:00', breakMins: 30, isWork: true, ...changes,
});

describe('shiftDurationHours', () => {
  it('subtracts the break', () => expect(shiftDurationHours(type({}))).toBe(7.5));
  it('handles overnight shifts', () => expect(shiftDurationHours(type({ start: '22:00', end: '06:00', breakMins: 0 }))).toBe(8));
  it('treats equal start and end as 24 hours', () => expect(shiftDurationHours(type({ end: '09:00', breakMins: 0 }))).toBe(24));
  it('counts zero without times', () => expect(shiftDurationHours(type({ start: '' }))).toBe(0));
  it('never goes below zero', () => expect(shiftDurationHours(type({ end: '09:10' }))).toBe(0));
});

describe('metrics and pay', () => {
  const types = [type({}), type({ id: 'x', name: 'Extra', breakMins: 0 }), type({ id: 'v', name: 'Vacation', isWork: false })];

  it('separates regular, extra and vacation days', () => {
    const shifts = { a: [{ id: '1', typeId: 'day' }, { id: '2', typeId: 'x' }], b: [{ id: '3', typeId: 'v' }] };
    expect(calculateMetrics(['a', 'b', 'c'], shifts, types)).toEqual({
      regularHours: 7.5, extraHours: 8, daysWorked: 1, offDays: 1, vacationDays: 1,
    });
  });

  it('uses the regular wage when there is no extra wage', () => {
    expect(calculatePay(10, 2, 12, null)).toEqual({ regular: 120, extra: 24, total: 144 });
    expect(calculatePay(10, 2, 12, 18).total).toBe(156);
  });
});
