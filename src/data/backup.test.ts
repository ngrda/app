import { makeBackup, parseBackup } from './storage';
import { expect, it } from 'vitest';
import type { AppData } from '../domain/appData';

it('creates a backup that can be restored', () => {
  const data: AppData = { shiftTypes: [], shifts: {}, notes: {}, settings: { language: 'es' } };
  expect(parseBackup(makeBackup(data)).settings).toEqual(data.settings);
});
