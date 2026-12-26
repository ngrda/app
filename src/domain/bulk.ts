import { toDateKey } from './calendar';
import type { ShiftEntry } from './shiftMath';

type Shifts = Record<string, ShiftEntry[]>;

// Painting a day adds each selected type, or removes it when already there.
export function paintDay(shifts: Shifts, date: string, typeIds: string[], newId: () => string): Shifts {
  let list = shifts[date] ?? [];
  for (const typeId of typeIds) {
    const found = list.find((entry) => entry.typeId === typeId);
    list = found ? list.filter((entry) => entry !== found) : [...list, { id: newId(), typeId, notes: '' }];
  }
  const next = { ...shifts, [date]: list };
  if (list.length === 0) delete next[date];
  return next;
}

export function datesBetween(from: string, to: string) {
  const dates: string[] = [];
  const day = new Date(`${from}T00:00`);
  while (toDateKey(day) <= to && dates.length <= 366) {
    dates.push(toDateKey(day));
    day.setDate(day.getDate() + 1);
  }
  return dates;
}

export function assignRange(shifts: Shifts, dates: string[], typeId: string, replace: boolean, newId: () => string): Shifts {
  const next = { ...shifts };
  for (const date of dates) next[date] = [...(replace ? [] : (next[date] ?? [])), { id: newId(), typeId }];
  return next;
}
