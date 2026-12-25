import { toDateKey } from './calendar';

// The seven days, Monday first, of the week that contains the given date.
export function weekDays(date: Date) {
  const offset = (date.getDay() + 6) % 7;
  return Array.from({ length: 7 }, (_, i) => {
    const day = new Date(date.getFullYear(), date.getMonth(), date.getDate() - offset + i);
    return { date: day, key: toDateKey(day) };
  });
}
