// Service worker hanya untuk notifikasi. Tidak menyimpan cache halaman.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));

self.addEventListener("push", (e) => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch { /* isi bukan JSON */ }
  e.waitUntil(self.registration.showNotification(d.judul || "Presiden Ball Python", {
    body: d.isi || "",
    icon: "/ikon/ikon-192.png",
    badge: "/ikon/ikon-192.png",
    tag: d.tag,
    data: { url: d.url || "/" },
  }));
});

self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  const url = new URL(e.notification.data?.url || "/", self.location.origin);
  if (url.origin !== self.location.origin) return;
  e.waitUntil((async () => {
    const jendela = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    for (const j of jendela) {
      if (new URL(j.url).href === url.href) return j.focus();
    }
    return self.clients.openWindow(url.href);
  })());
});
