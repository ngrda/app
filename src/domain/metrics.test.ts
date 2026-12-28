import { describe, expect, it } from 'vitest';
import { calculateMetrics, calculatePay, parseWage } from './metrics';
import { buildReport, reportRange } from './report';
import { shiftDurationHours, type ShiftType } from './shiftMath';

const type = (changes: Partial<ShiftType>): ShiftType => ({
  id: 'day', name: 'Day', start: '09:00', end: '17:00', breakMins: 30, isWork: true, isExtra: false, isVacation: false, ...changes,
});

describe('shiftDurationHours', () => {
  it('subtracts the break', () => expect(shiftDurationHours(type({}))).toBe(7.5));
  it('handles overnight shifts', () => expect(shiftDurationHours(type({ start: '22:00', end: '06:00', breakMins: 0 }))).toBe(8));
  it('treats equal start and end as 24 hours', () => expect(shiftDurationHours(type({ end: '09:00', breakMins: 0 }))).toBe(24));
  it('counts zero without times', () => expect(shiftDurationHours(type({ start: '' }))).toBe(0));
  it('never goes below zero', () => expect(shiftDurationHours(type({ end: '09:10' }))).toBe(0));
});

describe('metrics and pay', () => {
  const types = [type({}), type({ id: 'x', name: 'Extra', isExtra: true, breakMins: 0 }), type({ id: 'v', name: 'Vacation', isWork: false, isVacation: true })];

  it.each(['2026-03-28', '2026-10-24'])('uses scheduled hours on the Madrid clock change starting %s', date => {
    const night = { ...type({ start: '22:00', end: '06:00', breakMins: 0 }), color: '#334455' };
    const shifts = { [date]: [{ id: 's', typeId: night.id }] };
    const totals = calculateMetrics([date], shifts, [night]);
    expect(totals.totalHours).toBe(8);
    expect(calculatePay(totals.regularHours, totals.extraHours, 12, null).total).toBe(96);

    const cursor = new Date(date + 'T12:00');
    const range = reportRange('weekly', cursor, cursor, 'es');
    expect(buildReport({ shiftTypes: [night], shifts, notes: {} }, range).total).toBe(8);
  });

  it('separates regular, extra and vacation days', () => {
    const shifts = { a: [{ id: '1', typeId: 'day' }, { id: '2', typeId: 'x' }], b: [{ id: '3', typeId: 'v' }] };
    expect(calculateMetrics(['a', 'b', 'c'], shifts, types)).toEqual({
      totalHours: 15.5, hoursByType: new Map([['day', 7.5], ['x', 8], ['v', 0]]),
      regularHours: 7.5, extraHours: 8, daysWorked: 1, offDays: 1, vacationDays: 1,
    });
  });

  it('keeps past earnings and vacation days unchanged after renaming types', () => {
    const shifts = { a: [{ id: '1', typeId: 'day' }, { id: '2', typeId: 'x' }], b: [{ id: '3', typeId: 'v' }] };
    const renamed = types.map((item, index) => ({ ...item, name: ['Extra', 'Guardia', 'Descanso'][index] }));
    const totals = calculateMetrics(['a', 'b'], shifts, renamed);
    expect(totals).toEqual(calculateMetrics(['a', 'b'], shifts, types));
    expect(totals.vacationDays).toBe(1);
    expect(calculatePay(totals.regularHours, totals.extraHours, 12, 18).total).toBe(234);
  });

  it('respects disabled vacation status even for a type called Vacation', () => {
    const off = type({ name: 'Vacation', isWork: false });
    expect(calculateMetrics(['a'], { a: [{ id: '1', typeId: off.id }] }, [off]).vacationDays).toBe(0);
  });

  it('counts work once per day and keeps vacation even on mixed days', () => {
    const shifts = {
      a: [{ id: '1', typeId: 'v' }, { id: '2', typeId: 'day' }, { id: '3', typeId: 'day' }],
      b: [{ id: '4', typeId: 'untimed' }],
      c: [{ id: '5', typeId: 'missing' }],
      outside: [{ id: '6', typeId: 'x' }],
    };
    const totals = calculateMetrics(['a', 'b', 'c'], shifts, [...types, type({ id: 'untimed', start: '' })]);
    expect(totals).toMatchObject({ totalHours: 15, daysWorked: 2, offDays: 0, vacationDays: 1 });
    expect(totals.hoursByType.get('day')).toBe(15);
    expect(totals.hoursByType.get('x')).toBe(0);
  });

  it('clears missing or nonpositive wages without rounding positive rates', () => {
    expect(['', '-2', '0'].map(parseWage)).toEqual([null, null, null]);
    expect(parseWage('12.375')).toBe(12.375);
  });

  it('uses the regular wage when there is no extra wage', () => {
    expect(calculatePay(10, 2, 12, null)).toEqual({ regular: 120, extra: 24, total: 144 });
    expect(calculatePay(10, 2, 12, 18).total).toBe(156);
  });
});
