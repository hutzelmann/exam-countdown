// Pure layout logic: tick spacing and tick positions.

/** Tick spacing in minutes: the setting, or auto (15 for 60+, 10 for 30–59, 5 below). */
export function spacing(total, setting = 'auto') {
  if (setting !== 'auto' && Number(setting) > 0) return Number(setting);
  return total >= 60 ? 15 : total >= 30 ? 10 : 5;
}

/** Minor tick positions in remaining minutes. The half-time position is left out: the notch takes it. */
export function ticks(total, setting = 'auto') {
  const sp = spacing(total, setting);
  const out = [];
  for (let r = sp; r < total; r += sp) if (r !== total / 2) out.push(r);
  return out;
}

/** Half-time position in remaining minutes. */
export const half = (total) => total / 2;

// Number and bar placement. Unit u = 1 % of the shorter side; all results are in u.
// Metrics of the bundled digit face, in em.
const ADV = 0.521, DIGIT_H = 0.70, BEARING = 0.08;
const PAD = 4, GAP = 5, BAR_MIN = 14, BAR_MAX = 24;

/** Best arrangement for a number of `digits` digits on a width × height screen (px). */
export function fit(width, height, digits) {
  const k = Math.min(width, height) / 100, W = width / k, H = height / k;
  const inkW = digits * ADV - BEARING;
  const side = Math.min((H - 2 * PAD) / DIGIT_H, (W - 2 * PAD - GAP - BAR_MIN) / inkW);
  const below = Math.min((W - 2 * PAD) / inkW, (H - 2 * PAD - GAP - BAR_MIN) / DIGIT_H);
  const useSide = side > below || (side === below && W >= H);
  const fs = useSide ? side : below, nw = fs * inkW, nh = fs * DIGIT_H;
  if (useSide) {
    const bar = Math.min(BAR_MAX, W - 2 * PAD - GAP - nw), x0 = PAD + (W - 2 * PAD - GAP - nw - bar) / 2;
    return { arr: 'side', fs, num: { x: x0, y: (H - nh) / 2, w: nw, h: nh }, bar: { x: x0 + nw + GAP, y: PAD, w: bar, h: H - 2 * PAD } };
  }
  const bar = Math.min(BAR_MAX, H - 2 * PAD - GAP - nh), y0 = PAD + (H - 2 * PAD - GAP - nh - bar) / 2;
  return { arr: 'below', fs, num: { x: (W - nw) / 2, y: y0, w: nw, h: nh }, bar: { x: PAD, y: y0 + nh + GAP, w: W - 2 * PAD, h: bar } };
}

/** Fit to use: refit for fewer digits only if that makes the digits taller. Stateless. */
export function layout(width, height, totalDigits, shownDigits) {
  const best = fit(width, height, shownDigits).fs;
  for (let d = totalDigits; d > shownDigits; d--) {
    const L = fit(width, height, d);
    if (L.fs >= best * 0.99) return L;
  }
  return fit(width, height, shownDigits);
}
