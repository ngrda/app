import { describe, expect, it } from 'vitest';
import { parseBackup } from './storage';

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
