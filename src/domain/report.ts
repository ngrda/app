import { shiftDurationHours, type ShiftType } from './shiftMath';

interface Source {
  shiftTypes: ShiftType[];
  shifts: Record<string, { typeId: string }[]>;
  notes: Record<string, { text: string }[]>;
}

export function buildReport(data: Source, dates: string[]) {
  let total = 0;
  const rows = dates.flatMap((date) => {
    const types = (data.shifts[date] ?? []).flatMap((entry) => data.shiftTypes.filter((type) => type.id === entry.typeId));
    const notes = (data.notes[date] ?? []).map((note) => note.text);
    if (types.length === 0 && notes.length === 0) return [];
    const hours = types.reduce((sum, type) => sum + shiftDurationHours(type), 0);
    total += hours;
    return [{ date, shifts: types.map((type) => type.name).join(', '), hours, notes: notes.join(' · ') }];
  });
  return { rows, total };
}
