import { afterEach, describe, expect, it, vi } from 'vitest';
import { initializeStorage, loadData, makeBackup, parseBackup, saveData } from './storage';

const backup = {
  app: 'rota', version: 1, settings: { language: 'es' },
  shiftTypes: [{ id: 't1', name: 'Day' }],
  shifts: { '2026-12-24': [{ id: 'e1', typeId: 't1' }] },
  notes: {},
};

describe('parseBackup', () => {
  it('accepts a backup from the original app', () => expect(parseBackup(JSON.stringify(backup)).shifts).toEqual(backup.shifts));
  it.each(['{}', '[]', 'broken', JSON.stringify({ ...backup, shifts: [] })])('rejects %s', (text) => {
    expect(() => parseBackup(text)).toThrow();
  });
});

it.each([
  { notes: { '2025-02-29': [] } },
  { notes: { '2024-02-29': [{ id: 'a', text: 'Call', time: '24:05' }] } },
  { shifts: { '2026-01-01': [{ id: 's', typeId: 'missing' }] } },
  { shiftTypes: [...backup.shiftTypes, ...backup.shiftTypes] },
  { shiftTypes: [{ ...backup.shiftTypes[0], color: 'bad' }] },
  { shiftTypes: [{ ...backup.shiftTypes[0], breakMins: -10 }] },
])('rejects invalid backup content %j', changes => {
  expect(() => parseBackup(JSON.stringify({ ...backup, ...changes }))).toThrow();
});

it('repairs invalid preferences and fills in missing legacy type fields', () => {
  const settings = { language: 'xx', theme: 'dark', hourlyWage: 'oops', remindersEnabled: 'yes' };
  const data = parseBackup(JSON.stringify({ ...backup, settings }));
  expect(data.settings).toEqual({ theme: 'dark', hourlyWage: null });
  expect(data.shiftTypes[0].color).toBe('#6C5CE7');
  expect(parseBackup(makeBackup(data))).toEqual(data);
});

function memoryStorage() {
  const map = new Map<string, string>();
  vi.stubGlobal('localStorage', {
    getItem: (key: string) => map.get(key) ?? null,
    setItem: (key: string, value: string) => map.set(key, value),
    removeItem: (key: string) => map.delete(key),
  });
  return map;
}

afterEach(() => vi.unstubAllGlobals());

it('restores previous keys when the next write exceeds quota', () => {
  const map = memoryStorage();
  const data = parseBackup(JSON.stringify(backup));
  saveData(data);
  const original = new Map(map);
  vi.spyOn(localStorage, 'setItem').mockImplementation((key, raw) => {
    if (key === 'rota:shifts' && raw === '{}') throw new Error('quota');
    map.set(key, raw);
  });
  expect(() => saveData({ shiftTypes: [], shifts: {} })).toThrow('quota');
  expect(map).toEqual(original);
});

it('rolls back an interrupted restore before initial seeding', () => {
  const map = memoryStorage();
  map.set('rota:pendingWrite', JSON.stringify({ shiftTypes: '[]', shifts: null }));
  map.set('rota:shiftTypes', JSON.stringify(backup.shiftTypes));
  map.set('rota:shifts', JSON.stringify(backup.shifts));
  expect(initializeStorage()).toBe(true);
  expect([...map]).toEqual([['rota:shiftTypes', '[]']]);
});

it('does not replace damaged records on startup or unrelated saves', () => {
  const map = memoryStorage();
  map.set('rota:shiftTypes', '{broken');
  expect(initializeStorage()).toBe(true);
  expect(loadData().damaged).toEqual(['shiftTypes']);
  saveData({ settings: { theme: 'dark' } });
  expect(map.get('rota:shiftTypes')).toBe('{broken');
});

it('can start even if the browser blocks storage access', () => {
  vi.stubGlobal('localStorage', { getItem() { throw new Error('blocked'); } });
  expect(initializeStorage()).toBe(false);
  expect(loadData().damaged).toHaveLength(4);
});
