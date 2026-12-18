// Screen wake lock: only in secure contexts (https, localhost). Missing or refused → hint on Setup.
let lock = null;
let lockFailed = false;

export async function holdLock() {
  if (lock || !('wakeLock' in navigator)) return;
  try {
    lock = await navigator.wakeLock.request('screen');
    lockFailed = false;
    lock.addEventListener('release', () => { lock = null; });
  } catch { if (document.visibilityState === 'visible') lockFailed = true; /* battery saver, policy */ }
}

/** Resolves true when the screen can be kept on. Setup probes with a short request. */
export async function canHoldLock() {
  if (!('wakeLock' in navigator)) return false;
  if (lockFailed) return false;
  try { const l = await navigator.wakeLock.request('screen'); l.release().catch(() => {}); return true; }
  catch { return document.visibilityState !== 'visible'; }
}

export function releaseLock() { if (lock) { lock.release().catch(() => {}); lock = null; } }
