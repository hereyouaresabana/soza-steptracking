// Soza Push Notification Service
// Sends strictly real push notifications (never in-app banners)
// Rotates sequentially through the 6 gentle walk lines once per day

export const NOTIFICATION_LINES: string[] = [
  'Accha ji? Nahi chaloge?',
  'Aap ghumne chaloge?',
  'Kya kar rahe ho? Chalo na',
  'Yeh baatein batayi nahi jati 🙈',
  '5km... remember?',
  'Nahi chalna? Kya yaar',
];

export const STORAGE_KEY_LAST_NOTIFIED_DATE = 'soza_last_notification_date';
export const STORAGE_KEY_SEQUENCE_INDEX = 'soza_notification_sequence_index';

/**
 * Format local date as YYYY-MM-DD
 */
export function getLocalDateString(d: Date = new Date()): string {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Check if current time is within user's Do Not Disturb window
 */
export function isInsideDnd(dndStart: string = '22:00', dndEnd: string = '08:00'): boolean {
  const now = new Date();
  const currentMins = now.getHours() * 60 + now.getMinutes();

  const [sh, sm] = (dndStart || '22:00').split(':').map(Number);
  const [eh, em] = (dndEnd || '08:00').split(':').map(Number);

  const startMins = sh * 60 + (sm || 0);
  const endMins = eh * 60 + (em || 0);

  if (startMins > endMins) {
    // Overnight DND (e.g. 22:00 to 08:00)
    return currentMins >= startMins || currentMins < endMins;
  } else if (startMins < endMins) {
    // Daytime DND (e.g. 13:00 to 15:00)
    return currentMins >= startMins && currentMins < endMins;
  }
  return false;
}

/**
 * Safely request notification permission from the user
 */
export async function requestNotificationPermission(): Promise<NotificationPermission | 'unsupported'> {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }

  try {
    const permission = await Notification.requestPermission();
    return permission;
  } catch (err) {
    console.warn('Could not request notification permission:', err);
    return Notification.permission;
  }
}

/**
 * Check current notification permission status
 */
export function getNotificationPermissionStatus(): NotificationPermission | 'unsupported' {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  return Notification.permission;
}

/**
 * Dispatch actual browser push notification via Service Worker or Notification API
 */
export async function sendPushNotification(title: string, body: string): Promise<boolean> {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return false;
  }

  if (Notification.permission !== 'granted') {
    return false;
  }

  try {
    // Try service worker registration if available (needed for Android Chrome / PWA)
    if ('serviceWorker' in navigator) {
      const reg = await navigator.serviceWorker.getRegistration();
      if (reg && reg.showNotification) {
        await reg.showNotification(title, {
          body,
          icon: '/icon-192.png',
          badge: '/favicon-32x32.png',
          tag: 'soza-daily-nudge',
          renotify: true,
        } as any);
        return true;
      }
    }

    // Direct Notification API fallback
    new Notification(title, {
      body,
      icon: '/icon-192.png',
      badge: '/favicon-32x32.png',
      tag: 'soza-daily-nudge',
    });
    return true;
  } catch (e) {
    try {
      new Notification(title, { body, icon: '/favicon.svg' });
      return true;
    } catch (e2) {
      console.warn('Push notification failed:', e2);
      return false;
    }
  }
}

/**
 * Sync notification config & state to the active Service Worker so it can deliver
 * daily nudges in the background via Periodic Background Sync even when the app is closed.
 */
export async function syncConfigToServiceWorker(config: {
  enabled: boolean;
  dndEnabled: boolean;
  dndStart: string;
  dndEnd: string;
}): Promise<void> {
  if (typeof window === 'undefined' || !('serviceWorker' in navigator)) return;

  try {
    const reg = await navigator.serviceWorker.ready;
    const lastNotifiedDate = localStorage.getItem(STORAGE_KEY_LAST_NOTIFIED_DATE) || '';
    const rawIndex = localStorage.getItem(STORAGE_KEY_SEQUENCE_INDEX);
    const parsedIndex = rawIndex !== null ? parseInt(rawIndex, 10) : 0;
    const sequenceIndex = isNaN(parsedIndex) ? 0 : parsedIndex;

    const payload = {
      enabled: config.enabled,
      dndEnabled: config.dndEnabled,
      dndStart: config.dndStart,
      dndEnd: config.dndEnd,
      lastNotifiedDate,
      sequenceIndex,
    };

    const target = reg.active || navigator.serviceWorker.controller;
    if (target) {
      target.postMessage({ type: 'SYNC_NOTIFICATION_CONFIG', payload });
    }

    // Register Periodic Background Sync on supported browsers (Android Chrome PWAs)
    if (config.enabled && 'periodicSync' in reg) {
      try {
        const permStatus = await (navigator as any).permissions?.query({
          name: 'periodic-background-sync',
        });
        if (!permStatus || permStatus.state === 'granted') {
          await (reg as any).periodicSync.register('soza-daily-nudge', {
            minInterval: 60 * 60 * 1000, // check hourly in background
          });
        }
      } catch {
        // Periodic sync may require PWA installation or isn't supported on this browser
      }
    }
  } catch {
    // Safe fallback if SW isn't ready yet
  }
}

/**
 * Listen for background notification updates from the Service Worker
 */
export function initServiceWorkerNotificationSync(): () => void {
  if (typeof window === 'undefined' || !('serviceWorker' in navigator)) {
    return () => {};
  }

  const onMessage = (event: MessageEvent) => {
    const data = event.data;
    if (data && data.type === 'DAILY_NUDGE_SENT_IN_BG') {
      if (data.lastNotifiedDate) {
        localStorage.setItem(STORAGE_KEY_LAST_NOTIFIED_DATE, data.lastNotifiedDate);
      }
      if (typeof data.sequenceIndex === 'number') {
        localStorage.setItem(STORAGE_KEY_SEQUENCE_INDEX, String(data.sequenceIndex));
      }
    }
  };

  navigator.serviceWorker.addEventListener('message', onMessage);
  return () => {
    navigator.serviceWorker.removeEventListener('message', onMessage);
  };
}

/**
 * Checks and sends today's sequential notification:
 * - Exactly once per day
 * - Respects DND hours
 * - Rotates sequentially through the 6 lines (wraps around)
 */
export async function checkAndSendDailyNotification(config: {
  enabled: boolean;
  dndEnabled: boolean;
  dndStart: string;
  dndEnd: string;
}): Promise<{ sent: boolean; reason?: string; message?: string }> {
  await syncConfigToServiceWorker(config);

  if (!config.enabled) {
    return { sent: false, reason: 'disabled' };
  }

  const permission = getNotificationPermissionStatus();
  if (permission !== 'granted') {
    return { sent: false, reason: 'not_granted' };
  }

  const todayStr = getLocalDateString();
  const lastDate = localStorage.getItem(STORAGE_KEY_LAST_NOTIFIED_DATE);

  // Exactly one notification per calendar day
  if (lastDate === todayStr) {
    return { sent: false, reason: 'already_sent_today' };
  }

  // Respect Do Not Disturb hours
  if (config.dndEnabled && isInsideDnd(config.dndStart, config.dndEnd)) {
    return { sent: false, reason: 'inside_dnd' };
  }

  // Get current sequence index
  const rawIndex = localStorage.getItem(STORAGE_KEY_SEQUENCE_INDEX);
  const currentIndex = rawIndex !== null ? parseInt(rawIndex, 10) : 0;
  const safeIndex = isNaN(currentIndex) ? 0 : currentIndex % NOTIFICATION_LINES.length;
  const messageToSend = NOTIFICATION_LINES[safeIndex];

  const delivered = await sendPushNotification('Soza', messageToSend);
  if (delivered) {
    // Record today as notified and advance sequential index
    localStorage.setItem(STORAGE_KEY_LAST_NOTIFIED_DATE, todayStr);
    const nextIndex = (safeIndex + 1) % NOTIFICATION_LINES.length;
    localStorage.setItem(STORAGE_KEY_SEQUENCE_INDEX, String(nextIndex));
    await syncConfigToServiceWorker(config);
    return { sent: true, message: messageToSend };
  }

  return { sent: false, reason: 'delivery_failed' };
}

/**
 * Send a test push notification (does not consume or advance the daily slot)
 */
export async function sendTestDailyNotification(): Promise<{
  success: boolean;
  message?: string;
  error?: string;
}> {
  let perm = getNotificationPermissionStatus();
  if (perm === 'default') {
    perm = await requestNotificationPermission();
  }

  if (perm !== 'granted') {
    return {
      success: false,
      error: 'Notification permission is required to receive daily walk reminders.',
    };
  }

  const rawIndex = localStorage.getItem(STORAGE_KEY_SEQUENCE_INDEX);
  const currentIndex = rawIndex !== null ? parseInt(rawIndex, 10) : 0;
  const safeIndex = isNaN(currentIndex) ? 0 : currentIndex % NOTIFICATION_LINES.length;
  const messageToSend = NOTIFICATION_LINES[safeIndex];

  const delivered = await sendPushNotification('Soza', messageToSend);
  if (delivered) {
    return { success: true, message: messageToSend };
  }
  return { success: false, error: 'Failed to deliver notification.' };
}
