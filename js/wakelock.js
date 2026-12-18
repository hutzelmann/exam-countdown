// Screen wake lock: only in secure contexts (https, localhost); battery saver may refuse it.
const api = () => 'wakeLock' in navigator;
let lock = null; // the held sentinel
let wanted = false; // the exam screen wants the screen on
let tried = false; // a request has been answered while visible
let refused = false; // ... and that answer was no
let probe = null; // pending Setup check

/** Keep the screen on (true) or let it sleep (false). Repeated calls are free. */
export function keepAwake(on) {
  if (on === wanted) return;
  wanted = on;
  if (on) acquire();
  else if (lock) { lock.release().catch(() => {}); lock = null; }
}

async function acquire() {
  if (lock || !api() || document.visibilityState !== 'visible') return;
  try {
    const l = await navigator.wakeLock.request('screen');
    tried = true; refused = false;
    if (!wanted || lock) { l.release().catch(() => {}); return; } // let go while waiting
    lock = l;
    l.addEventListener('release', () => { if (lock === l) lock = null; });
  } catch {
    if (document.visibilityState === 'visible') { tried = true; refused = true; }
  }
}

document.addEventListener('visibilitychange', () => { if (wanted && document.visibilityState === 'visible') acquire(); });

/** Resolves true when the screen may sleep during an exam: no API, or the last request was refused.
 *  Without an answer yet, Setup probes once with a short request. */
export async function maySleep() {
  if (!api()) return true;
  if (tried) return refused;
  probe ??= navigator.wakeLock.request('screen').then(
    (l) => { l.release().catch(() => {}); tried = true; refused = false; },
    () => { if (document.visibilityState === 'visible') { tried = true; refused = true; } },
  ).finally(() => { probe = null; });
  await probe;
  return tried && refused;
}
