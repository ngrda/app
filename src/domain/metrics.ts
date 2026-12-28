import { isExtraShift, isVacation, shiftDurationHours, type ShiftEntry, type ShiftType } from './shiftMath';

export function calculateMetrics(dates: string[], shifts: Record<string, ShiftEntry[]>, types: ShiftType[]) {
  const typesById = new Map(types.map((type) => [type.id, type]));
  const hoursByType = new Map(types.map((type) => [type.id, 0]));
  const totals = { totalHours: 0, regularHours: 0, extraHours: 0, daysWorked: 0, offDays: 0, vacationDays: 0, hoursByType };

  for (const date of dates) {
    let worked = false;
    let off = false;
    let vacation = false;
    for (const entry of shifts[date] ?? []) {
      const type = typesById.get(entry.typeId);
      if (!type) continue;
      if (!type.isWork) {
        off = true;
        if (isVacation(type)) vacation = true;
        continue;
      }
      worked = true;
      const hours = shiftDurationHours(type);
      totals.totalHours += hours;
      totals[isExtraShift(type) ? 'extraHours' : 'regularHours'] += hours;
      hoursByType.set(type.id, (hoursByType.get(type.id) ?? 0) + hours);
    }
    if (worked) totals.daysWorked++;
    else if (off) totals.offDays++;
    if (vacation) totals.vacationDays++;
  }
  return totals;
}

export function parseWage(value: string) {
  const wage = Number.parseFloat(value);
  return Number.isFinite(wage) && wage > 0 ? wage : null;
}

// Without a separate extra wage, extra hours are paid at the regular rate.
export function calculatePay(regularHours: number, extraHours: number, wage: number, extraWage: number | null) {
  const regular = regularHours * wage;
  const extra = extraHours * (extraWage ?? wage);
  return { regular, extra, total: regular + extra };
}
