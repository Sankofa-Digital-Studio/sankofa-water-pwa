/* Matjhabeng Water PWA — $0 Firebase Cloud Messaging Service Worker (Spark Free Unlimited) */
self.addEventListener("push", (event) => {
  let payload = {
    title: "Matjhabeng Water Network",
    body: "New municipal water incident assigned.",
    url: "/",
  };
  try {
    if (event.data) {
      const parsed = event.data.json();
      const note = parsed.notification || parsed;
      payload = {
        title: note.title || payload.title,
        body: note.body || payload.body,
        url: (parsed.data && parsed.data.url) || "/",
      };
    }
  } catch {
    // fallback to default alert copy
  }
  event.waitUntil(
    self.registration.showNotification(payload.title, {
      body: payload.body,
      tag: "matjhabeng-water-incident",
      data: { url: payload.url },
    })
  );
});
