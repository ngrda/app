interface Source {
  shifts: Record<string, { typeId: string }[]>;
  notes: Record<string, { text: string }[]>;
  shiftTypes: { id: string; name: string }[];
}

// Dates with content, oldest first, filtered by shift name or note text.
export function listDates({ shifts, notes, shiftTypes }: Source, query: string) {
  const wanted = query.trim().toLowerCase();
  const dates = [...new Set([...Object.keys(shifts), ...Object.keys(notes)])].sort();
  return dates.filter((date) => {
    const words = [
      ...(shifts[date] ?? []).map((entry) => shiftTypes.find((type) => type.id === entry.typeId)?.name ?? ''),
      ...(notes[date] ?? []).map((note) => note.text),
    ];
    return words.length > 0 && words.some((word) => word.toLowerCase().includes(wanted));
  });
}
