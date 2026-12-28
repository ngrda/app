// @vitest-environment jsdom
import '../test/components';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it, vi } from 'vitest';
import type { AppData } from '../domain/appData';
import { ShiftTypeEditor } from './ShiftTypeEditor';

function setup(existing?: AppData['shiftTypes'][number]) {
  const user = userEvent.setup();
  const onSave = vi.fn();
  const onToast = vi.fn();
  const onClose = vi.fn();
  render(<ShiftTypeEditor existing={existing} language="es" onSave={onSave} onToast={onToast}
    onClose={onClose} onCancel={vi.fn()} />, { container: document.getElementById('app')! });
  const save = screen.getByRole('button', { name: 'Guardar tipo de turno' });
  return { user, onSave, onToast, onClose, save };
}

it('keeps focus and scroll while selecting a color, an expanded icon and work status', async () => {
  const { user, onSave, save } = setup();
  const panel = screen.getByRole('dialog');
  const sheet = panel.querySelector<HTMLElement>('.sheet')!;
  sheet.scrollTop = 120;
  await user.type(screen.getByLabelText('Nombre'), 'Guardia');
  await user.click(screen.getByRole('button', { name: 'Ver más' }));
  for (const name of ['Coral', 'Portátil']) {
    const option = screen.getByRole('button', { name, pressed: false });
    await user.click(option);
    expect(screen.getByRole('button', { name, pressed: true })).toBe(option);
    expect(document.activeElement).toBe(option);
    expect(screen.getByRole('dialog')).toBe(panel);
    expect(sheet.scrollTop).toBe(120);
  }
  await user.click(screen.getByLabelText('Turno extra'));
  const work = screen.getByLabelText('Cuenta como horas de trabajo');
  await user.click(work);
  expect(document.activeElement).toBe(work);
  expect(screen.queryByLabelText('Hora de inicio')).toBeNull();
  await user.click(screen.getByLabelText('Vacaciones'));
  await user.click(save);
  expect(onSave).toHaveBeenCalledWith(expect.objectContaining({
    name: 'Guardia', icon: 'laptop', color: '#FF6B4A', isVacation: true, isExtra: false, isWork: false,
  }));
});

it('rejects a blank name and closes on Escape without saving', async () => {
  const { user, onToast, onClose, onSave, save } = setup();
  await user.type(screen.getByLabelText('Nombre'), '   ');
  await user.click(save);
  expect(onToast).toHaveBeenCalledWith('Ponle un nombre primero');
  await user.keyboard('{Escape}');
  expect(onClose).toHaveBeenCalledOnce();
  expect(onSave).not.toHaveBeenCalled();
});

it('retains the original color, pay category and ID when renaming an existing shift', async () => {
  const existing = {
    id: 'night', name: 'Extra', color: '#ABCDEF', icon: 'moon', start: '22:00', end: '06:00',
    breakMins: 30, isWork: true, isExtra: true, isVacation: false,
  };
  const { user, onSave, save } = setup(existing);
  const name = screen.getByLabelText('Nombre');
  await user.clear(name);
  await user.type(name, 'Guardia');
  expect(screen.getByRole('button', { name: 'Color original #ABCDEF', pressed: true })).toBeTruthy();
  await user.click(save);
  expect(onSave).toHaveBeenCalledWith({ ...existing, name: 'Guardia' });
});
