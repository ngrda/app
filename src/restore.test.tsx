// @vitest-environment jsdom
import './test/components';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it, vi } from 'vitest';
import App from './App';
import { loadData, makeBackup, saveData } from './data/storage';

const settings = { language: 'es', theme: 'light', calendarStyleAsked: true, weeklyDigestAsked: true } as const;
const backup = makeBackup({
  settings: { ...settings, language: 'en', theme: 'dark' }, shifts: {}, shiftTypes: [],
  notes: { '2026-03-01': [{ id: 'a', text: 'Restored note' }] },
});

async function setup() {
  saveData({ settings, notes: { '2026-02-01': [{ id: 'b', text: 'Original' }] } });
  const original = loadData().data;
  const confirm = vi.spyOn(window, 'confirm').mockReturnValue(true);
  const alert = vi.spyOn(window, 'alert').mockImplementation(() => {});
  const user = userEvent.setup();
  render(<App storageReady />, { container: document.getElementById('app')! });
  await user.click(screen.getByRole('button', { name: 'Lista' }));
  await user.click(screen.getByRole('button', { name: 'Ajustes' }));
  const input = screen.getByRole('dialog').querySelector<HTMLInputElement>('input[type=file]')!;
  async function upload(content: string) {
    const file = new File([content], 'backup.json', { type: 'application/json' });
    if (!file.text) Object.assign(file, { text: async () => content });
    await user.upload(input, file);
  }
  return { original, confirm, alert, upload, input };
}

it('restores a confirmed backup and returns to the month in the restored language', async () => {
  const { upload, confirm } = await setup();
  await upload(backup);
  await screen.findByText('Copia restaurada');
  expect(confirm).toHaveBeenCalledOnce();
  expect(screen.queryByRole('dialog')).toBeNull();
  expect(screen.getByRole('button', { name: 'Month' }).classList.contains('active')).toBe(true);
  expect(document.documentElement.lang).toBe('en');
  expect(loadData().data.notes).toEqual({ '2026-03-01': [{ id: 'a', text: 'Restored note' }] });
});

it('rejects invalid files without prompting and allows another selection', async () => {
  const { upload, original, alert, confirm, input } = await setup();
  await upload('{}');
  await waitFor(() => expect(alert).toHaveBeenCalledWith('No se pudo leer esa copia'));
  expect(confirm).not.toHaveBeenCalled();
  expect(input.value).toBe('');
  expect(loadData().data).toEqual(original);
  await upload(backup);
  await screen.findByText('Copia restaurada');
});

it('preserves local data and keeps settings open on cancellation', async () => {
  const { upload, original, confirm } = await setup();
  confirm.mockReturnValue(false);
  await upload(backup);
  await waitFor(() => expect(confirm).toHaveBeenCalledOnce());
  expect(loadData().data).toEqual(original);
  expect(screen.getByRole('dialog', { name: 'Ajustes' })).toBeTruthy();
});

it('reports a storage failure without replacing data or announcing success', async () => {
  const { upload, original, alert } = await setup();
  vi.spyOn(localStorage, 'setItem').mockImplementation(() => { throw new DOMException('QuotaExceededError'); });
  await upload(backup);
  await waitFor(() => expect(alert).toHaveBeenCalledWith(expect.stringContaining('No se pudo guardar')));
  expect(loadData().data).toEqual(original);
  expect(screen.queryByText('Copia restaurada')).toBeNull();
});
