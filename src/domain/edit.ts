type ByDate<T> = Record<string, T[]>;

// Adds or replaces an item by id, moving it when the date changes.
export function upsert<T extends { id: string }>(map: ByDate<T>, date: string, item: NoInfer<T>, fromDate = date): ByDate<T> {
  const list = map[date] ?? [];
  if (fromDate === date && list.some((other) => other.id === item.id)) {
    return { ...map, [date]: list.map((other) => (other.id === item.id ? item : other)) };
  }
  const base = remove(map, fromDate, item.id);
  return { ...base, [date]: [...(base[date] ?? []), item] };
}

export function remove<T extends { id: string }>(map: ByDate<T>, date: string, id: string): ByDate<T> {
  const next = { ...map, [date]: (map[date] ?? []).filter((item) => item.id !== id) };
  if (next[date]?.length === 0) delete next[date];
  return next;
}
