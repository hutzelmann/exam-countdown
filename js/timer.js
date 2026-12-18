// Pure countdown logic. Every function takes `now` (ms); nothing reads the clock.
export const MIN = 60000;

/** Exam record: `extra` is { remaining } when stopped, { endAt } when running. */
const make = (state, total, extra) => ({ v: 1, state, total, ...extra });

/** New exam in Ready: paused, full duration. */
export function create(minutes) {
  return make('ready', minutes * MIN, { remaining: minutes * MIN });
}

export function remaining(e, now) {
  return e.state === 'running' ? Math.max(0, e.endAt - now) : e.remaining;
}

/** Running and out of time. */
export function isZero(e, now) {
  return e.state === 'running' && now >= e.endAt;
}

/** Whole minutes, rounded up. 0 only when no time remains. */
export function minutes(e, now) {
  return Math.ceil(remaining(e, now) / MIN);
}

/** Start from Ready, resume from Paused. */
export function start(e, now) {
  if (e.state === 'running') return e;
  return make('running', e.total, { endAt: now + e.remaining });
}

/** Freeze the remaining time. No effect at Zero. */
export function pause(e, now) {
  if (e.state !== 'running' || isZero(e, now)) return e;
  return make('paused', e.total, { remaining: remaining(e, now) });
}

/** Change remaining time and total by `delta` minutes. Ignored if it would leave no time.
 *  At Zero, adding time starts a fresh countdown: the total is the added time. */
export function adjust(e, delta, now) {
  const d = delta * MIN;
  if (isZero(e, now)) {
    return d > 0 ? make('running', d, { endAt: now + d }) : e;
  }
  if (remaining(e, now) + d <= 0) return e;
  if (e.state === 'running') return { ...e, total: e.total + d, endAt: e.endAt + d };
  return { ...e, total: e.total + d, remaining: e.remaining + d };
}

/** Effective warning threshold in minutes: the setting, at most a sixth of the total (rounded up). 0 = off. */
export const warnAt = (setting, total) => Math.min(setting, Math.ceil(total / MIN / 6));

/** Amber: time remains, not Ready, and at or below the effective threshold. */
export function isWarning(e, now, setting) {
  if (e.state === 'ready' || isZero(e, now)) return false;
  const at = warnAt(setting, e.total);
  return at > 0 && minutes(e, now) <= at;
}
