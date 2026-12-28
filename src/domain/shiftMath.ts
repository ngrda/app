export interface ShiftType {
  id: string;
  name: string;
  start: string; // HH:mm, or '' when unset
  end: string;
  breakMins: number;
  isWork: boolean;
}

export interface ShiftEntry {
  id: string;
  typeId: string;
  notes?: string;
}

const toMinutes = (time: string): number => {
  const [hours = 0, minutes = 0] = time.split(':').map(Number);
  return hours * 60 + minutes;
};

// An end time at or before the start time means the shift ends the next day.
export function shiftDurationHours(type: ShiftType): number {
  if (!type.isWork || !type.start || !type.end) return 0;
  let minutes = toMinutes(type.end) - toMinutes(type.start);
  if (minutes <= 0) minutes += 1440;
  return Math.max(0, minutes - (type.breakMins || 0)) / 60;
}

export const isExtraShift = (type: ShiftType) => /extra/i.test(type.name);
export const isVacation = (type: ShiftType) => /vacation|holiday|pto|leave|vacacion/i.test(type.name);

export function abbreviation(name: string) {
  const parts = name.trim().split(/\s*(?:&|\by\b|\band\b)\s*/i).filter(Boolean);
  if (parts.length >= 2) return parts.map((part) => part[0]).join('/').toUpperCase();
  const [first = '', second] = name.trim().split(/\s+/);
  return (second ? `${first.charAt(0)}${second.charAt(0)}` : first.slice(0, 2)).toUpperCase();
}
