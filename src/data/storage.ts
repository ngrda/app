import { newId } from '../domain/newId';
import { defaultTypes } from '../domain/defaults';
import type { ShiftEntry, ShiftType } from '../domain/shiftMath';

// Same keys and JSON shapes as the original app, so existing data keeps working.
export interface AppData {
  shiftTypes: (ShiftType & { color: string; icon?: string })[];
  shifts: Record<string, ShiftEntry[]>;
  notes: Record<string, { id: string; text: string; time?: string; notify?: boolean; notifyHours?: number }[]>;
  settings: {
    calendarStyleAsked?: boolean;
    weeklyDigestAsked?: boolean;
    calendarStyle?: 'classic' | 'bars';
    palette?: 'violet' | 'blue' | 'green' | 'coral' | 'pink' | 'teal';
    theme?: 'light' | 'dark';
    language?: 'en' | 'es' | null;
    hourlyWage?: number | null;
    extraHourlyWage?: number | null;
    wageAsked?: boolean;
    extraWageAsked?: boolean;
    fontSize?: 'sm' | 'md' | 'lg' | 'xl';
    remindersEnabled?: boolean;
    weeklyDigestEnabled?: boolean;
    exportPeriod?: 'weekly' | 'monthly' | 'annual';
  };
}

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);
const isId = (value: unknown): value is string => typeof value === 'string' && /^[A-Za-z0-9_-]+$/.test(value);
const isTime = (value: unknown) => value == null || value === ''
  || (typeof value === 'string' && /^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/.test(value));
const nonnegative = (value: unknown) => typeof value === 'number' && Number.isFinite(value) && value >= 0;

function validList(value: unknown, validItem: (item: Record<string, unknown>) => boolean) {
  if (!Array.isArray(value)) return false;
  const ids = new Set<string>();
  for (const item of value) {
    if (!isObject(item) || !isId(item.id) || ids.has(item.id) || !validItem(item)) return false;
    ids.add(item.id);
  }
  return true;
}

function isByDate(value: unknown, validItem: (item: Record<string, unknown>) => boolean) {
  return isObject(value) && Object.entries(value).every(([key, list]) => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(key)) return false;
    const day = new Date(key + 'T00:00:00Z');
    return Number.isFinite(day.getTime()) && day.toISOString().startsWith(key) && validList(list, validItem);
  });
}

const validators: Record<keyof AppData, (value: unknown) => boolean> = {
  shiftTypes: value => validList(value, t => typeof t.name === 'string'
    && (t.color === undefined || (typeof t.color === 'string' && /^#[a-f0-9]{6}$/i.test(t.color)))
    && isTime(t.start) && isTime(t.end) && (t.icon == null || typeof t.icon === 'string')
    && (t.breakMins == null || nonnegative(t.breakMins)) && (t.isWork == null || typeof t.isWork === 'boolean')
    && (t.isExtra === undefined || typeof t.isExtra === 'boolean')
    && (t.isVacation === undefined || typeof t.isVacation === 'boolean')),
  shifts: value => isByDate(value, entry => isId(entry.typeId) && (entry.notes == null || typeof entry.notes === 'string')),
  notes: value => isByDate(value, note => typeof note.text === 'string' && isTime(note.time)
    && (note.notify == null || typeof note.notify === 'boolean') && (note.notifyHours == null || nonnegative(note.notifyHours))),
  settings: isObject,
};
const KEYS = Object.keys(validators) as (keyof AppData)[];

function cleanSettings(raw: Record<string, unknown>) {
  const settings = { ...raw };
  const choices: Record<string, unknown[]> = {
    language: ['es', 'en', null], theme: ['light', 'dark'], fontSize: ['sm', 'md', 'lg', 'xl'],
    palette: ['violet', 'blue', 'green', 'coral', 'pink', 'teal'], calendarStyle: ['classic', 'bars'],
    exportPeriod: ['weekly', 'monthly', 'annual'],
  };
  for (const [key, values] of Object.entries(choices)) {
    if (!values.includes(settings[key])) delete settings[key];
  }
  for (const key of ['hourlyWage', 'extraHourlyWage']) {
    if (key in settings && !nonnegative(settings[key])) settings[key] = null;
  }
  for (const key of ['calendarStyleAsked', 'weeklyDigestAsked', 'wageAsked', 'extraWageAsked', 'remindersEnabled', 'weeklyDigestEnabled']) {
    if (typeof settings[key] !== 'boolean') delete settings[key];
  }
  return settings;
}

function decode(key: keyof AppData, value: unknown) {
  if (!validators[key](value)) throw new Error('Invalid ' + key);
  if (key === 'settings') return cleanSettings(value as Record<string, unknown>);
  if (key === 'shiftTypes') {
    // Older backups may contain only an ID and a name.
    return (value as AppData['shiftTypes']).map(t => {
      const isWork = t.isWork ?? !!(t.start && t.end);
      // Only legacy data needs name matching. An explicit false must survive renames.
      return {
        ...t, start: t.start ?? '', end: t.end ?? '', color: t.color ?? '#6C5CE7',
        breakMins: t.breakMins ?? 0, isWork,
        isExtra: isWork && (t.isExtra ?? /extra/i.test(t.name)),
        isVacation: !isWork && (t.isVacation ?? /vacation|holiday|pto|leave|vacacion/i.test(t.name)),
      };
    });
  }
  return value;
}

function emptyData(): AppData {
  return { shiftTypes: [], shifts: {}, notes: {}, settings: {} };
}

export function loadData() {
  const data = emptyData();
  const damaged: string[] = [];
  for (const key of KEYS) {
    try {
      const raw = localStorage.getItem('rota:' + key);
      if (raw !== null) Object.assign(data, { [key]: decode(key, JSON.parse(raw)) });
    } catch {
      damaged.push(key);
    }
  }
  return { data, damaged };
}

export function parseBackup(text: string): AppData {
  const backup: unknown = JSON.parse(text);
  if (!isObject(backup) || backup.app !== 'rota' || backup.version !== 1) throw new Error('Invalid backup');
  const data = emptyData();
  for (const key of KEYS) Object.assign(data, { [key]: decode(key, backup[key]) });
  const types = new Set(data.shiftTypes.map(t => t.id));
  if (Object.values(data.shifts).some(list => list.some(entry => !types.has(entry.typeId)))) {
    throw new Error('Missing shift type');
  }
  return data;
}

// Keep the previous raw values until all related keys have been committed.
const PENDING = 'rota:pendingWrite';

export function recoverWrite() {
  const raw = localStorage.getItem(PENDING);
  if (raw === null) return;
  const previous: unknown = JSON.parse(raw);
  if (!isObject(previous)) throw new Error('Invalid recovery data');
  const entries = KEYS.filter(key => key in previous).map(key => {
    const value = previous[key];
    if (value !== null && typeof value !== 'string') throw new Error('Invalid recovery value');
    const name = 'rota:' + key;
    return { name, value, delta: (value?.length ?? 0) - (localStorage.getItem(name)?.length ?? 0) };
  });
  // Release space before restoring larger values after a quota failure.
  for (const { name, value } of entries.sort((a, b) => a.delta - b.delta)) {
    if (value === null) localStorage.removeItem(name);
    else localStorage.setItem(name, value);
  }
  localStorage.removeItem(PENDING);
}

export function saveData(changes: Partial<AppData>) {
  const entries = KEYS.filter(key => key in changes).map(key => {
    const value = changes[key];
    if (!validators[key](value)) throw new Error('Invalid ' + key);
    return { key, raw: JSON.stringify(value), previous: localStorage.getItem('rota:' + key) };
  }).filter(entry => entry.previous !== entry.raw);
  if (localStorage.getItem(PENDING) !== null) throw new Error('Unfinished write');
  if (entries.length === 0) return;
  if (entries.length === 1) {
    localStorage.setItem('rota:' + entries[0].key, entries[0].raw);
    return;
  }
  const previous = Object.fromEntries(entries.map(entry => [entry.key, entry.previous]));
  localStorage.setItem(PENDING, JSON.stringify(previous));
  try {
    for (const { key, raw } of entries) localStorage.setItem('rota:' + key, raw);
    localStorage.removeItem(PENDING);
  } catch (error) {
    recoverWrite();
    throw error;
  }
}

export const makeBackup = (data: AppData) =>
  JSON.stringify({ app: 'rota', version: 1, exportedAt: new Date().toISOString(), ...data });

export function deviceLanguage() {
  const languages = navigator.languages?.length ? navigator.languages : [navigator.language];
  return languages.some((language) => /^es/i.test(language)) ? 'es' : 'en';
}

export function initializeStorage() {
  try {
    recoverWrite();
    const { data, damaged } = loadData();
    if (localStorage.getItem('rota:shiftTypes') === null) {
      if (localStorage.getItem('rota:shifts') === null) {
        saveData({ shiftTypes: defaultTypes(data.settings.language ?? deviceLanguage(), newId) });
      }
    } else if (!damaged.includes('shiftTypes')) {
      // Persist migrated types once. saveData skips unchanged values.
      saveData({ shiftTypes: data.shiftTypes });
    }
    return true;
  } catch {
    return false;
  }
}
