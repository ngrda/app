import type { AppData } from '../data/storage';

// Deleting a type also deletes every shift that uses it.
export function deleteType(data: AppData, typeId: string): Pick<AppData, 'shiftTypes' | 'shifts'> {
  const shifts = Object.fromEntries(
    Object.entries(data.shifts)
      .map(([date, list]) => [date, list.filter((entry) => entry.typeId !== typeId)] as const)
      .filter(([, list]) => list.length > 0),
  );
  return { shiftTypes: data.shiftTypes.filter((type) => type.id !== typeId), shifts };
}
