import { expect, it } from 'vitest';
import { makeBackup, parseBackup, type AppData } from './storage';

it('creates a backup that can be restored', () => {
  const data: AppData = { shiftTypes: [], shifts: {}, notes: {}, settings: { language: 'es' } };
  expect(parseBackup(makeBackup(data)).settings).toEqual(data.settings);
});
