import { defaultTypes } from '../domain/defaults';
import type { ShiftEntry, ShiftType } from '../domain/shiftMath';

// Same keys and JSON shapes as the original app, so existing data keeps working.
export interface AppData {
  shiftTypes: (ShiftType & { color: string; icon?: string })[];
  shifts: Record<string, ShiftEntry[]>;
  notes: Record<string, { id: string; text: string; time?: string; notify?: boolean; notifyHours?: number }[]>;
  settings: {
    calendarStyle?: 'classic' | 'bars';
    palette?: 'violet' | 'blue' | 'green' | 'coral' | 'pink' | 'teal';
    theme?: 'light' | 'dark';
    language?: 'en' | 'es' | null; hourlyWage?: number | null; extraHourlyWage?: number | null; fontSize?: 'sm' | 'md' | 'lg' | 'xl'; remindersEnabled?: boolean;
  };
}

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);
const isId = (value: unknown) => typeof value === 'string' && /^[A-Za-z0-9_-]+$/.test(value);
const isByDate = (value: unknown, isItem: (item: Record<string, unknown>) => boolean) =>
  isObject(value) && Object.values(value).every((list) =>
    Array.isArray(list) && list.every((item) => isObject(item) && isId(item.id) && isItem(item)));

const validators: Record<keyof AppData, (value: unknown) => boolean> = {
  shiftTypes: (value) => Array.isArray(value) && value.every((t) => isObject(t) && isId(t.id) && typeof t.name === 'string'),
  shifts: (value) => isByDate(value, (entry) => isId(entry.typeId)),
  notes: (value) => isByDate(value, (note) => typeof note.text === 'string'),
  settings: isObject,
};
const KEYS = Object.keys(validators) as (keyof AppData)[];

export function loadData() {
  const data: AppData = { shiftTypes: [], shifts: {}, notes: {}, settings: {} };
  const damaged: string[] = []; // reported to the user and never overwritten on load
  for (const key of KEYS) {
    try {
      const raw = localStorage.getItem('rota:' + key);
      if (raw === null) continue;
      const value: unknown = JSON.parse(raw);
      if (!validators[key](value)) throw new Error('Unexpected shape');
      Object.assign(data, { [key]: value });
    } catch {
      damaged.push(key);
    }
  }
  return { data, damaged };
}

export function parseBackup(text: string): AppData {
  const backup: unknown = JSON.parse(text);
  if (!isObject(backup) || backup.app !== 'rota' || backup.version !== 1 || !KEYS.every((key) => validators[key](backup[key]))) {
    throw new Error('Invalid backup');
  }
  return backup as unknown as AppData;
}

export function saveData(data: AppData) {
  for (const key of KEYS) localStorage.setItem('rota:' + key, JSON.stringify(data[key]));
}

export function saveKey(key: keyof AppData, value: unknown) {
  localStorage.setItem('rota:' + key, JSON.stringify(value));
}

export const makeBackup = (data: AppData) =>
  JSON.stringify({ app: 'rota', version: 1, exportedAt: new Date().toISOString(), ...data });

export function deviceLanguage() {
  const languages = navigator.languages?.length ? navigator.languages : [navigator.language];
  return languages.some((language) => /^es/i.test(language)) ? 'es' : 'en';
}

// Only on first launch: deleted types never come back.
export function seedIfFirstRun() {
  if (localStorage.getItem('rota:shiftTypes') !== null) return;
  saveKey('shiftTypes', defaultTypes(loadData().data.settings.language ?? deviceLanguage(), () => crypto.randomUUID()));
}
