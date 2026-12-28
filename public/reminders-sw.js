// Display is requested by an open page. No notes are stored in the worker.
self.addEventListener('notificationclick', event => {
  event.notification.close();
  event.waitUntil((async () => {
    const scope = self.registration.scope;
    const windows = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    const app = windows.find(client => client.url.split(/[?#]/)[0] === scope);
    if (app) return app.focus();
    return self.clients.openWindow(scope);
  })());
});
