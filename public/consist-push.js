self.addEventListener('push', (event) => {
  if (!event.data) return;
  const { id, title, body } = event.data.json();
  if (typeof id !== 'string' || !/^[a-f\d-]{36}$/i.test(id)) return;
  event.waitUntil(self.registration.showNotification(title, { body, icon: '/zeleznice.svg', tag: `consist-${id}`, data: { id } }));
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const url = new URL('/zmeny-souprav', self.location.origin);
  url.searchParams.set('zmena', event.notification.data.id);
  event.waitUntil(self.clients.openWindow(url.href));
});
