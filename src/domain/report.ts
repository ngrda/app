import type { AppData } from '../data/storage';
import { NAMES, weekLabel } from '../i18n/dates';
import { monthCells } from './calendar';
import { shiftDurationHours } from './shiftMath';
import { weekDays } from './week';

export function reportRange(period: NonNullable<AppData['settings']['exportPeriod']>, month: Date, week: Date, language: 'es' | 'en') {
  if (period === 'weekly') {
    const cells = weekDays(week).map(day => ({ ...day, outside: false }));
    return { label: weekLabel(cells[0].date, cells[6].date, language), blocks: [{ title: '', cells }], period };
  }
  const year = month.getFullYear();
  const names = NAMES[language].months.split(',');
  const annual = period === 'annual';
  const blocks = Array.from({ length: annual ? 12 : 1 }, (_, index) => {
    const m = annual ? index : month.getMonth();
    return { title: `${names[m]} ${year}`, cells: monthCells(year, m) };
  });
  return { label: annual ? String(year) : blocks[0].title, blocks, period };
}

export type ReportRange = ReturnType<typeof reportRange>;

export function buildReport(data: Pick<AppData, 'shiftTypes' | 'shifts' | 'notes'>, range: ReportRange) {
  const types = new Map(data.shiftTypes.map(type => [type.id, type]));
  let total = 0;
  const rows = range.blocks.flatMap(block => block.cells.flatMap(({ date, key, outside }) => {
    if (outside) return [];
    const shifts = (data.shifts[key] ?? []).map(entry => {
      const type = types.get(entry.typeId);
      if (type) total += shiftDurationHours(type);
      return { type, notes: entry.notes };
    });
    const notes = data.notes[key] ?? [];
    return shifts.length || notes.length ? [{ date, key, shifts, notes }] : [];
  }));
  return { rows, total };
}
