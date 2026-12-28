import { afterEach, expect, it, vi } from 'vitest';

afterEach(() => {
  vi.unstubAllGlobals();
  vi.resetModules();
});

function browser(permission: NotificationPermission) {
  const showNotification = vi.fn().mockResolvedValue(undefined);
  const register = vi.fn().mockResolvedValue({});
  const notification = vi.fn();
  vi.stubGlobal('window', globalThis);
  vi.stubGlobal('Notification', Object.assign(notification, { permission }));
  vi.stubGlobal('ServiceWorkerRegistration', { prototype: { showNotification } });
  vi.stubGlobal('navigator', { serviceWorker: { register, ready: Promise.resolve({ showNotification }) } });
  return { register, notification, showNotification };
}

it('uses the service worker for notes and digests, registering once', async () => {
  const { register, notification, showNotification } = browser('granted');
  const { enableNotifications, showReminder } = await import('./notifications');
  expect(await enableNotifications()).toBe(true);
  await showReminder('Note', 'Meeting', 'n1');
  await showReminder('Summary', 'One note', 'week');
  expect(register).toHaveBeenCalledTimes(1);
  expect(showNotification).toHaveBeenCalledWith('Note', { body: 'Meeting', tag: 'n1' });
  expect(showNotification).toHaveBeenCalledWith('Summary', { body: 'One note', tag: 'week' });
  expect(notification).not.toHaveBeenCalled();
});

it('does not register when permission is denied', async () => {
  const { register } = browser('denied');
  const { enableNotifications } = await import('./notifications');
  expect(await enableNotifications()).toBe(false);
  expect(register).not.toHaveBeenCalled();
});

it('allows retries after a failed registration and propagates delivery errors', async () => {
  const { register, showNotification } = browser('granted');
  register.mockRejectedValueOnce(new Error('offline'));
  const { enableNotifications, showReminder } = await import('./notifications');
  expect(await enableNotifications()).toBe(false);
  showNotification.mockRejectedValueOnce(new Error('failed'));
  await expect(showReminder('Note', 'Meeting', 'n1')).rejects.toThrow('failed');
  expect(register).toHaveBeenCalledTimes(2);
});

it('supports desktop browsers without service workers', async () => {
  const { notification } = browser('granted');
  vi.stubGlobal('navigator', {});
  const { showReminder } = await import('./notifications');
  await showReminder('Note', 'Meeting', 'n1');
  expect(notification).toHaveBeenCalledWith('Note', { body: 'Meeting', tag: 'n1' });
});
