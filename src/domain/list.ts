import type { AppData } from '../data/storage';

export function listGroups(data: Pick<AppData, 'shifts' | 'notes' | 'shiftTypes'>, query: string) {
  const { shifts, notes, shiftTypes } = data;
  const wanted = query.trim().toLowerCase();
  const names = new Map(shiftTypes.map((type) => [type.id, type.name]));
  const matches = (text?: string) => text?.toLowerCase().includes(wanted);
  const dates = [...new Set([...Object.keys(shifts), ...Object.keys(notes)])].sort();
  const groups = dates.map((date) => ({
    date,
    entries: shifts[date] ?? [],
    notes: notes[date] ?? [],
  })).filter((group) => group.entries.length || group.notes.length);

  const results = !wanted ? groups : groups.map(({ date, entries, notes }) => ({
    date,
    entries: entries.filter((entry) => matches(entry.notes) || matches(names.get(entry.typeId))),
    notes: notes.filter((note) => matches(note.text)),
  })).filter((group) => group.entries.length || group.notes.length);
  return { hasContent: groups.length > 0, results };
}
