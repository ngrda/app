import { isExtraShift, isVacation, shiftDurationHours, type ShiftEntry, type ShiftType } from './shiftMath';

export function calculateMetrics(dates: string[], shifts: Record<string, ShiftEntry[]>, types: ShiftType[]) {
  const totals = { regularHours: 0, extraHours: 0, daysWorked: 0, offDays: 0, vacationDays: 0 };

  for (const date of dates) {
    const dayTypes = (shifts[date] ?? []).flatMap((entry) => types.filter((type) => type.id === entry.typeId));
    const work = dayTypes.filter((type) => type.isWork);
    const rest = dayTypes.filter((type) => !type.isWork);

    for (const type of work) {
      totals[isExtraShift(type) ? 'extraHours' : 'regularHours'] += shiftDurationHours(type);
    }
    if (work.length > 0) totals.daysWorked++;
    else if (rest.length > 0) totals.offDays++;
    if (rest.some(isVacation)) totals.vacationDays++;
  }
  return totals;
}

// Without a separate extra wage, extra hours are paid at the regular rate.
export function calculatePay(regularHours: number, extraHours: number, wage: number, extraWage: number | null) {
  const regular = regularHours * wage;
  const extra = extraHours * (extraWage ?? wage);
  return { regular, extra, total: regular + extra };
}
