// Soza Service Worker: Offline Caching + Background Daily Push Notifications
const CACHE_NAME = 'soza-app-shell-v2';
const CORE_ASSETS = [
  '/',
  '/manifest.webmanifest',
  '/favicon.svg',
  '/favicon-32x32.png',
  '/icon-192.png',
  '/icon-512.png',
  '/apple-touch-icon.png',
];

const NOTIFICATION_LINES = [
  'Accha ji? Nahi chaloge?',
  'Aap ghumne chaloge?',
  'Kya kar rahe ho? Chalo na',
  'Yeh baatein batayi nahi jati 🙈',
  '5km... remember?',
  'Nahi chalna? Kya yaar',
];

const DB_NAME = 'soza-bg-db';
const STORE_NAME = 'state';

function openBgDb() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function getBgState() {
  try {
    const db = await openBgDb();
    return await new Promise((resolve) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.get('notificationConfig');
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => resolve(null);
    });
  } catch {
    return null;
  }
}

async function setBgState(value) {
  try {
    const db = await openBgDb();
    await new Promise((resolve) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      store.put(value, 'notificationConfig');
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => resolve(false);
    });
  } catch {
    // ignore storage errors in restricted contexts
  }
}

function getLocalDateString(d = new Date()) {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function isInsideDnd(dndStart = '22:00', dndEnd = '08:00') {
  const now = new Date();
  const currentMins = now.getHours() * 60 + now.getMinutes();

  const [sh, sm] = String(dndStart || '22:00').split(':').map(Number);
  const [eh, em] = String(dndEnd || '08:00').split(':').map(Number);

  const startMins = sh * 60 + (sm || 0);
  const endMins = eh * 60 + (em || 0);

  if (startMins > endMins) {
    return currentMins >= startMins || currentMins < endMins;
  } else if (startMins < endMins) {
    return currentMins >= startMins && currentMins < endMins;
  }
  return false;
}

async function checkAndDeliverBackgroundDailyNudge() {
  const state = await getBgState();
  if (!state || !state.enabled) return;

  const todayStr = getLocalDateString();
  if (state.lastNotifiedDate === todayStr) return;
  if (state.dndEnabled && isInsideDnd(state.dndStart, state.dndEnd)) return;

  const idx = typeof state.sequenceIndex === 'number' && !isNaN(state.sequenceIndex)
    ? state.sequenceIndex % NOTIFICATION_LINES.length
    : 0;
  const message = NOTIFICATION_LINES[idx];

  try {
    await self.registration.showNotification('Soza', {
      body: message,
      icon: '/icon-192.png',
      badge: '/favicon-32x32.png',
      tag: 'soza-daily-nudge',
      renotify: true,
    });

    const nextIndex = (idx + 1) % NOTIFICATION_LINES.length;
    const updatedState = {
      ...state,
      lastNotifiedDate: todayStr,
      sequenceIndex: nextIndex,
    };
    await setBgState(updatedState);

    // Notify any open windows so localStorage stays synchronized
    const clients = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const client of clients) {
      client.postMessage({
        type: 'DAILY_NUDGE_SENT_IN_BG',
        lastNotifiedDate: todayStr,
        sequenceIndex: nextIndex,
      });
    }
  } catch (err) {
    // Notification permission may not be granted
  }
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(CORE_ASSETS).catch(() => Promise.resolve());
    })
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      )
    ).then(() => self.clients.claim())
  );
});

// Offline & Background Asset Caching
self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // Navigation requests: network-first with cached fallback so app always opens offline
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response && response.ok) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
          }
          return response;
        })
        .catch(() => caches.match('/') || caches.match(request))
    );
    return;
  }

  // Static assets: stale-while-revalidate
  event.respondWith(
    caches.match(request).then((cached) => {
      const networkFetch = fetch(request)
        .then((response) => {
          if (response && response.ok) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
          }
          return response;
        })
        .catch(() => cached);

      return cached || networkFetch;
    })
  );
});

// Receive notification configuration & state from the app
self.addEventListener('message', (event) => {
  const data = event.data;
  if (!data) return;

  if (data.type === 'SYNC_NOTIFICATION_CONFIG' && data.payload) {
    event.waitUntil(setBgState(data.payload));
  } else if (data.type === 'CHECK_DAILY_NUDGE') {
    event.waitUntil(checkAndDeliverBackgroundDailyNudge());
  }
});

// Periodic Background Sync (fires in background on supported Chromium PWAs)
self.addEventListener('periodicsync', (event) => {
  if (event.tag === 'soza-daily-nudge') {
    event.waitUntil(checkAndDeliverBackgroundDailyNudge());
  }
});

// One-off Background Sync fallback
self.addEventListener('sync', (event) => {
  if (event.tag === 'soza-daily-nudge-sync') {
    event.waitUntil(checkAndDeliverBackgroundDailyNudge());
  }
});

// Standard Web Push event handler
self.addEventListener('push', (event) => {
  const data = event.data ? event.data.json() : {};
  const title = data.title || 'Soza';
  const body = data.body || NOTIFICATION_LINES[0];
  event.waitUntil(
    self.registration.showNotification(title, {
      body,
      icon: '/icon-192.png',
      badge: '/favicon-32x32.png',
      tag: 'soza-daily-nudge',
      renotify: true,
    })
  );
});

// Handle user clicking the push notification: focus or open Soza
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      for (const client of clientList) {
        if (client.url && 'focus' in client) {
          return client.focus();
        }
      }
      if (self.clients.openWindow) {
        return self.clients.openWindow('/');
      }
    })
  );
});
