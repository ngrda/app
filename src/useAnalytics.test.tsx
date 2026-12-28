// @vitest-environment jsdom
// @vitest-environment-options {"url":"https://app-zao4.onrender.com/"}
import './test/components';
import { StrictMode } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, expect, it, vi } from 'vitest';
import App from './App';
import { saveData } from './data/storage';

function start() {
  saveData({ settings: {
    language: 'es', theme: 'light', calendarStyleAsked: true, weeklyDigestAsked: true, wageAsked: true,
  } });
  render(<StrictMode><App storageReady /></StrictMode>, { container: document.getElementById('app')! });
  return userEvent.setup();
}

const scripts = () => document.querySelectorAll<HTMLScriptElement>('script[data-goatcounter]');

afterEach(() => {
  scripts().forEach(script => script.remove());
  delete window.goatcounter;
  vi.unstubAllEnvs();
});

it('counts the seven legacy views once per action, even with a delayed script and StrictMode', async () => {
  vi.stubEnv('PROD', true);
  const user = start();
  expect(scripts()).toHaveLength(1);
  const script = scripts()[0];
  expect(script.dataset.goatcounter).toBe('https://nuriagarcia.goatcounter.com/count');
  expect(JSON.parse(script.dataset.goatcounterSettings!)).toEqual({ no_onload: true });
  await user.click(screen.getByRole('button', { name: 'Lista' }));
  const count = vi.fn();
  window.goatcounter = { count };
  script.dispatchEvent(new Event('load'));
  for (const name of ['Día', 'Semana', 'Añadir', 'Estadísticas', 'Ajustes']) {
    await user.click(screen.getByRole('button', { name }));
  }
  await user.keyboard('{Escape}');
  await user.click(screen.getByRole('button', { name: 'Cambiar tema' }));
  const titles = ['Month', 'List', 'Day', 'Week', 'Add', 'Metrics', 'Settings'];
  expect(count.mock.calls).toEqual(titles.map(title => [{
    path: '/' + title.toLowerCase(), title: title + ' View', event: false,
  }]));
});

it('does not request the script in development', () => {
  vi.stubEnv('PROD', false);
  start();
  expect(scripts()).toHaveLength(0);
});

it('keeps navigation working when the script is blocked', async () => {
  vi.stubEnv('PROD', true);
  const user = start();
  scripts()[0].dispatchEvent(new Event('error'));
  await user.click(screen.getByRole('button', { name: 'Semana' }));
  expect(screen.getByRole('button', { name: 'Semana' }).classList.contains('active')).toBe(true);
  expect(scripts()).toHaveLength(1);
});
