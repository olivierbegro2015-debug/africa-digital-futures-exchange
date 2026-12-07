import { isPublicOfflinePath, shouldRegisterAppWorker } from "./pwa-policy";

// The only app-shell worker registrar. Never cache client records or auth pages.
export async function prepareOfflinePage(): Promise<void> {
  if (!("serviceWorker" in navigator)) return;
  const permitted = shouldRegisterAppWorker({ production: import.meta.env.PROD, framed: window.self !== window.top, hostname: window.location.hostname, search: window.location.search });
  if (!permitted) {
    const registrations = await navigator.serviceWorker.getRegistrations();
    await Promise.all(registrations.filter((registration) => [registration.active, registration.waiting, registration.installing].some((worker) => worker && new URL(worker.scriptURL).pathname === "/sw.js")).map((registration) => registration.unregister()));
    return;
  }
  await navigator.serviceWorker.register("/sw.js", { scope: "/" });
  const registration = await navigator.serviceWorker.ready;
  if (!isPublicOfflinePath(window.location.pathname, window.location.search)) return;
  try {
    const cache = await caches.open(`workbox-runtime-${registration.scope}`);
    const pathname = window.location.pathname;
    if (!(await cache.match(pathname))) await cache.add(pathname);
  } catch {
    // A page is not offline-ready until its first successful online visit.
  }
}