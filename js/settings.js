// Settings: defaults, validation, URL hash codec. Pure.
export const ACCENTS = {
  cyan:   { dark: '#22d3ee', light: '#0b6bcb' },
  lime:   { dark: '#a3e635', light: '#4d7c0f' },
  pink:   { dark: '#f472d0', light: '#be185d' },
  violet: { dark: '#a78bfa', light: '#6d28d9' },
  blue:   { dark: '#5b9dff', light: '#1d4ed8' },
};
export const TICKS = ['auto', 5, 10, 15];
export const MAX_PRESETS = 6;

export const DEFAULTS = Object.freeze({
  presets: [45, 60, 90, 120],
  duration: 90,
  warn: 15,
  ticks: 'auto',
  theme: 'dark',
  accent: 'cyan',
});

const int = (v, min, max) => {
  if (typeof v === 'string' && !/^\d+$/.test(v.trim())) return undefined;
  const n = Number(v);
  return Number.isInteger(n) && n >= min && n <= max ? n : undefined;
};

// One validator per field: returns the clean value or undefined.
const FIELDS = {
  presets(v) {
    const list = Array.isArray(v) ? v : typeof v === 'string' ? v.split(/[,\s]+/).filter(Boolean) : null;
    if (!list) return undefined;
    const out = [];
    for (const x of list) {
      const n = int(x, 1, 999);
      if (n === undefined) return undefined;
      if (!out.includes(n)) out.push(n);
    }
    return out.length >= 1 && out.length <= MAX_PRESETS ? out : undefined;
  },
  duration: (v) => int(v, 1, 999),
  warn: (v) => int(v, 0, 999),
  ticks(v) {
    if (v === 'auto') return 'auto';
    const n = int(v, 5, 15);
    return n !== undefined && TICKS.includes(n) ? n : undefined;
  },
  theme: (v) => (v === 'dark' || v === 'light' ? v : undefined),
  accent: (v) => (typeof v === 'string' && Object.hasOwn(ACCENTS, v) ? v : undefined),
};

/** Apply the valid fields of `input` on top of `base`; ignore the rest. */
export function merge(base, input) {
  const out = { ...base, presets: [...base.presets] };
  if (!input || typeof input !== 'object') return out;
  for (const k of Object.keys(FIELDS)) {
    if (!(k in input)) continue;
    const v = FIELDS[k](input[k]);
    if (v !== undefined) out[k] = v;
  }
  return out;
}

const KEYS = { d: 'duration', p: 'presets', w: 'warn', t: 'ticks', th: 'theme', a: 'accent' };

export function encode(s) {
  return `d=${s.duration}&p=${s.presets.join(',')}&w=${s.warn}&t=${s.ticks}&th=${s.theme}&a=${s.accent}`;
}

/** Apply a hash ("#d=90&…" or "d=90&…") on top of `base`, field by field. */
export function decode(hash, base = DEFAULTS) {
  const params = new URLSearchParams(String(hash).replace(/^#/, ''));
  const input = {};
  for (const [short, key] of Object.entries(KEYS)) if (params.has(short)) input[key] = params.get(short);
  return merge(base, input);
}

/** Precedence: defaults ← stored ← hash. */
export function resolve(stored, hash) {
  return decode(hash, merge(DEFAULTS, stored));
}
