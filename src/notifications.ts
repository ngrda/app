let worker: Promise<ServiceWorkerRegistration> | undefined;

async function registration() {
  if (!('serviceWorker' in navigator) || typeof ServiceWorkerRegistration === 'undefined'
    || !('showNotification' in ServiceWorkerRegistration.prototype)) return;
  worker ??= navigator.serviceWorker.register(import.meta.env.BASE_URL + 'reminders-sw.js')
    .then(() => navigator.serviceWorker.ready)
    .catch(error => {
      worker = undefined;
      throw error;
    });
  return worker;
}

export async function enableNotifications() {
  try {
    if (!('Notification' in window)) return false;
    const permission = Notification.permission === 'default'
      ? await Notification.requestPermission() : Notification.permission;
    if (permission !== 'granted') return false;
    await registration();
    return true;
  } catch {
    return false;
  }
}

export async function showReminder(title: string, body: string, tag: string) {
  const active = await registration();
  if (active) {
    await active.showNotification(title, { body, tag });
  } else {
    // Desktop browsers without persistent notifications.
    new Notification(title, { body, tag });
  }
}
