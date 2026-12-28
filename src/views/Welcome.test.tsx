// @vitest-environment jsdom
import '../test/components';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it, vi } from 'vitest';
import App from '../App';
import { initializeStorage, loadData, saveData } from '../data/storage';

function start() {
  vi.stubGlobal('matchMedia', () => ({ matches: false }));
  return render(<App storageReady={initializeStorage()} />, { container: document.getElementById('app')! });
}

it.each([
  ['Español', 'es', 'Elige tu estilo de calendario', 'Mañana'],
  ['English', 'en', 'Pick your calendar style', 'Morning'],
])('asks in English first and remembers %s', async (label, language, title, firstShift) => {
  vi.spyOn(navigator, 'languages', 'get').mockReturnValue([language === 'es' ? 'en-US' : 'es-ES']);
  const user = userEvent.setup();
  const app = start();
  expect(screen.getByRole('dialog', { name: 'Which language do you prefer?' }).lang).toBe('en');
  await user.click(screen.getByRole('button', { name: label }));
  expect(document.documentElement.lang).toBe(language);
  expect(screen.getByRole('dialog', { name: title })).toBeTruthy();
  const { data } = loadData();
  expect(data.settings.language).toBe(language);
  expect(data.shiftTypes[0].name).toBe(firstShift);
  app.rerender(<App key="reload" storageReady={initializeStorage()} />);
  expect(screen.getByRole('dialog', { name: title })).toBeTruthy();
  expect(loadData().data.shiftTypes).toEqual(data.shiftTypes);
});

it('keeps the existing schedule and skips the question for returning users', () => {
  saveData({ settings: { calendarStyleAsked: true, weeklyDigestAsked: true }, shiftTypes: [] });
  start();
  expect(screen.queryByRole('dialog')).toBeNull();
  expect(loadData().data.shiftTypes).toEqual([]);
});
