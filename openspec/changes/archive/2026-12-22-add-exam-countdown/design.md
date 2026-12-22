# Design

## Context

Greenfield. Requirements are in `proposal.md` and `specs/`. Every screen is drawn in `mockup.html`; open it next to this file. `assets/` holds the icon drawings, the font subset and its licence.

Constraints: plain HTML/CSS/JS, no build step, GitHub Pages project path, Chrome on an Android tablet, readable from the back of a hall.

## Goals / Non-Goals

**Goals:**
- One number, as big as the screen allows.
- State that cannot be lost.
- A codebase small enough to read in one sitting.

**Non-Goals:**
- Sound, seconds, h:mm, clock time, several timers, exam schedules.
- Translations. Setup and Settings are English; the exam screen has no words.
- Keyboard shortcuts, remote control, sync between devices.
- iOS-specific work beyond the apple-touch-icon.

## Decisions

### 1. Font: Barlow Semi Condensed Bold, digits only

The number box on a 16:10 landscape screen, after margins and a minimum bar, is about 1.45 : 1. Two digits should have that shape. Measured (width of two digits ÷ digit height):

| Face (bold) | Two digits | Number height on 16:10 landscape | Verdict |
|---|---|---|---|
| **Barlow Semi Condensed** | 1.42 | 92 % of screen height | Fills the box. Open, DIN-like forms: flat-topped 3, straight-stemmed 6 and 9, plain 1. Tabular figures. OFL. |
| Roboto Condensed | 1.38 | 92 % | Fits as well, but it is the Roboto we want to beat: rounder, tighter 6/8/9. |
| Barlow (normal width) | 1.58 | 84 % | Too wide: costs a tenth of the height. |
| Oswald | 1.31 | 92 % | Narrower than needed, cramped counters, no tabular figures. |
| Atkinson Hyperlegible | 1.88 | 71 % | Very legible, far too wide. Slashed zero. |
| Archivo (variable width) | 1.16–2.16 | tunable | Width could be tuned per screen, but 650 KB and closed grotesque shapes. |

Barlow is modelled on Californian road signs and plates, which are made for distance. Bold, not ExtraBold: at 800 the counters of 6, 8 and 9 start to close.

- Licence: SIL OFL 1.1, no Reserved Font Name. Bundling and subsetting are allowed; ship `OFL.txt`.
- Subset to `0-9` with tabular figures: 2 KB WOFF2 (`assets/exam-digits.woff2`). Words in Setup and Settings use the system font.
- Build once, by hand: `pyftsubset BarlowSemiCondensed-Bold.ttf --unicodes=U+0030-0039 --layout-features=tnum,lnum --no-hinting --flavor=woff2` (needs `brotli`). The result is already in `assets/`.
- Metrics used for fitting: digit advance 0.521 em, digit height 0.70 em.

Portrait is limited by width: two digits reach 42 % of the screen height (67 % of the width). A narrower face would gain about 5 %. Not worth a second font.

### 2. Fitting the number

Two pure functions. Unit `u` = 1 % of the shorter side.

`fit(width, height, digits)` → arrangement, font size, number box, bar box:

- Margin 4u, gap 5u. Bar thickness 14u to 24u, in both arrangements.
- Side: font size = min(height limit, width limit after gap and a 14u bar). Below: the same with the axes swapped. Take the larger.
- The bar gets the space the number leaves, up to 24u. What is left after that becomes margin: number and bar are centred as one group, so the extra space is split evenly on both sides.

`layout(width, height, totalDigits, shownDigits)` → the fit to use:

- Normally `fit(totalDigits)`.
- When the number shown has fewer digits, use the fit for fewer digits only if it makes the digits taller (more than 1 %). Otherwise nothing moves.
- Stateless: the same inputs always give the same layout, also after a reload or +5.
- Resize, rotation and fullscreen: sizes are in `u`, so only a changed `layout()` result rebuilds the DOM. The controls keep their state and hide timer.

Results on 16:10:

| Screen | Showing | Arrangement | Digit height | Bar | Outer margins |
|---|---|---|---|---|---|
| Landscape | 90 … 10 | side | 92u | 20.6u × 92u | 4u all round |
| Landscape | 9 … 0 | unchanged | 92u | unchanged | unchanged |
| Portrait | 90 … 10 | below | 67u | 92u × 24u | 32u top and bottom |
| Portrait | 9 … 0 | below | 133u | 92u × 14u | 4u all round |
| Landscape, 120 min | 120 … 100 | below | 72u | 152u × 15u | 4u |
| Landscape, 120 min | 99 … 0 | side | 92u | 20.6u × 92u | 4u |

In portrait the bar is now a quarter of the screen width thick and the group floats in the middle, instead of a block filling half the screen.

The step from 10 to 9: in portrait the digit doubles and the bar drops to the bottom edge and thins to 14u. One re-layout, in the same frame as the digit change, no animation. In landscape the digits already use the full height, so nothing moves; the 9 sits centred in the two-digit box. A 90-minute exam re-lays out at most once, a three-digit one at most twice.

Alternatives: keep the bar in place and let the digit grow only upward (95u instead of 133u, lopsided margins); animate the move (motion on the exam screen).

**Other screens.** 16:10 is the main target. 4:3, 16:9 and desktop windows use the same rules, no special cases: every length is in `u`, so the controls fit any shape, and spare space only grows the margins.

| Screen | Showing | Arrangement | Digit height | Bar | Outer margins |
|---|---|---|---|---|---|
| 4:3 landscape | 90 … 10 | side | 77u | 14u | 4u |
| 4:3 landscape | 9 … 0 | side | 92u | 24u | 23u left and right |
| 4:3 portrait | 90 … 10 | below | 67u | 24u | 19u top and bottom |
| 4:3 portrait | 9 … 0 | side | 116u | 14u | 4u |
| 16:9 landscape | 90 … 0 | side | 92u | 24u | 11u left and right |
| 16:9 portrait | 90 … 10 | below | 67u | 24u | 41u top and bottom |
| 16:9 portrait | 9 … 0 | below | 146u | 19u | 4u |

Setup and Settings are centred columns in `u` and need no per-shape rules either.

Digits are placed by known metrics (line-height 0.7 em, shifted up 0.05 em), not by measuring text.

### 3. Bar and ticks

- Outline 1.2u in the foreground colour. Fill in the same colour, so the remaining part is one solid block.
- Tick positions are multiples of the spacing in *remaining* minutes. The last 15 minutes are then always one segment.
- Tick in the fill: 1.1u cut in the background colour. Passed tick: two short stubs growing in from the outline. That is the only trace a milestone leaves; nothing flashes.
- Half-time: 2.2u accent band with a background-colour casing, across the whole bar, so the accent only ever meets black (dark) or white (light).
- Total = original duration plus adjustments. Ticks and half-time follow the total.
- Time added at Zero starts a fresh total: +5 gives a full bar that empties over 5 minutes. Ticks and half-time follow the new total, as for any exam (for 5 minutes: only the half-time notch). No special case; the number may grow because it has fewer digits.
- Checked once per second while running, every 30 s in Ready and Paused. The DOM is written only when the fill moves a pixel, a tick is passed or the number changes.

### 4. Ready and paused: hollow number

Outline-only digits (text stroke 0.024 em, no fill), same size and position, next to a full bar. Solid means running. No word, no icon, nothing moving.

Alternatives: breathing animation (motion suggests activity and distracts), a pause glyph (a small extra element), dimming (grey is invisible from afar).

On start the digits fill in over 0.4 s. That is the only animation on the exam screen.

### 5. Colours

| Role | Dark (default) | Light |
|---|---|---|
| Ground | `#000` | `#fff` |
| Number, bar | `#fff` | `#000` |
| Warning | `#ffb000` | `#b45309` |
| Zero | `#ff453a` | `#c8102e` |
| Accent (default cyan) | `#22d3ee` | `#0b6bcb` |

- Accent palette: cyan, lime, pink, violet, blue. No yellow, orange or red, so it never reads as a warning. Cyan against amber also survives red-green colour blindness.
- Warning: amber from min(setting, ceil(total / 6)) minutes left: 15 for 90, 5 for 30, 2 for 10. Never in Ready, so a fresh short exam is not amber.
- Zero: red 0, empty red outline bar. The bar stays honest; the 0 fills most of the screen.

### 6. Controls

- A pill at the bottom centre, same in both orientations: `⛶  −5  −1  ▶/❚❚  +1  +5  ■`.
- Buttons 11u square (about 13 mm on a 10-inch tablet). Seven of them fit a portrait screen. Signs are drawn shapes, digits use the app face.
- Centre button filled with the accent. Fullscreen (far left) and stop (far right) have no frame. Stop sits inside a ring; holding fills it red in 1 s.
- Fullscreen icon: four corner brackets pointing outward to enter, inward to exit. It follows `fullscreenchange`, so Esc or the back gesture flips it too.
- The fullscreen button is not rendered when the app runs installed (`display-mode: fullscreen` or `standalone`) or when `document.fullscreenEnabled` is false. The pill then has six buttons. While the page is full screen through the toggle, the button is always shown as exit, in the same place: Chrome then also reports `display-mode: fullscreen`, so the API state is checked first (`js/fullscreen.js`).
- The first tap only reveals. Starting an exam therefore takes two taps.
- Setup reuses the four ± buttons and shows the same fullscreen button in the top-left corner, opposite the gear.

### 7. Setup and Settings

- Setup: preset chips, the number, ± buttons, one accent confirm button (check mark), a gear, the fullscreen toggle. One word: "minutes".
- Settings: a plain form with one short line of help per field, a copy-link button, reset, and the device check.
- Presets: up to 6 values.

### 8. State and storage

- `localStorage["exam-countdown.exam"]`: `{ v, state: "ready"|"running"|"paused", total, endAt | remaining }` in milliseconds. Zero is derived (`running` and `now ≥ endAt`).
- `localStorage["exam-countdown.settings"]`: the settings object.
- Hash: only settings that differ from the defaults, e.g. `#d=120&th=light`; none → no hash. Written with `history.replaceState`. On load: a hash with settings is the whole setup (defaults ← hash, so omitted fields reset to defaults); without one, defaults ← storage. Then saved.
- The installed PWA starts without a hash but shares storage with the browser, so settings opened once from a link stay.
- Tick loop: a timer aligned to the next full second, plus `visibilitychange`. All values are recomputed from `Date.now()`.
- Wall-clock jumps (the device clock is changed) move the remaining time with them. Accepted, see Risks.

### 9. Structure

```
index.html  style.css  manifest.webmanifest  sw.js  .nojekyll
js/app.js            boot: unit, screen switch, global events
js/state.js          shared state, settings storage, theme
js/ui.js             DOM helpers, icons, fullscreen button
js/exam.js           exam screen, pill, tick loop
js/setup.js          Setup
js/settings-view.js  Settings, device check
js/wakelock.js       screen wake lock
js/timer.js          pure: states, rounding, adjustments, warning
js/layout.js         pure: fit(), layout(), ticks
js/settings.js       pure: defaults, validation, hash codec
js/store.js          pure: exam storage
js/fullscreen.js     pure: which fullscreen toggle to show
fonts/  icons/  og-image.png
tests/          node --test, no dependencies
README.md  LICENSE  package.json (type: module, test script only)
.github/workflows/pages.yml  deploys the app files only
```

Native ES modules, relative URLs everywhere.

### 10. PWA

- Service worker: precache a fixed file list, serve cache-first. The cache name ends in a hash of those files; a test fails with the new name when one changes. `og-image.png` is deployed but not precached. No `skipWaiting`, no forced reload: a new version waits for the next launch.
- Manifest: `display: fullscreen`, `orientation: any`, black theme and background, `start_url: "./"`.
- Wake lock: request when the exam screen opens, release on Setup and 5 minutes after Zero, re-request on `visibilitychange`. A lock granted after the screen was left is released at once. Only in secure contexts (https, localhost). If the API is missing or the request is refused (battery saver), Setup shows one small line (probed once per launch): "Screen may sleep: set the screen timeout manually". Never on the exam screen.
- Fullscreen: only through the toggle (`requestFullscreen()` / `exitFullscreen()` on `document.documentElement`). Nothing enters or leaves full screen on its own, so the toggle and the app never fight. The installed app is full screen by its manifest and shows no toggle.

### 11. Icons and link preview

- One drawing (`assets/icon.svg`): "90" plus the bar with the accent notch, white on black. Variants: maskable (content at 77 % scale), favicon (rounded tile).
- Link image (`assets/og-image.svg`): a running screen at 36, the name, the tagline "Minutes left. Readable from the back row."
- Glyphs are converted to paths (`assets/make-art.py`). PNGs are rendered once with `rsvg-convert` and committed.
- Description: "Minutes left, readable from the back row. A full-screen exam timer for a tablet."

### 12. Deployment

- `.github/workflows/pages.yml`: on every push to `main`, copy the app files (`index.html`, `style.css`, `manifest.webmanifest`, `sw.js`, `.nojekyll`, `og-image.png`, `LICENSE`, `js/`, `fonts/`, `icons/`) to `_site/` and publish with `upload-pages-artifact` and `deploy-pages`. Docs, tests and openspec stay out.
- A test checks that the deploy list, the precache list and the files on disk agree.

## Risks / Trade-offs

- Device clock changed during an exam → remaining time jumps. Accepted; tablets sync their time.
- Browser storage cleared → exam lost. Only by deliberate user action.
- Wake lock missing or dropped by battery saver → screen may sleep. The device check says so; the countdown itself is unaffected.
- Portrait digits are about 27 % smaller than landscape until the last 9 minutes → README recommends landscape.
- In portrait the layout jumps once at 10 → 9 → one step, no animation, and it happens when the big digit matters most.
- In a browser tab the teacher must tap the fullscreen button → it is on Setup, where every exam starts.
- Three-digit durations move the bar below in landscape → differs from the two-digit look; it buys 15 % digit height.
- Red and amber are close for some colour-blind viewers → the number carries the meaning, colour only supports it.
- Hollow digits depend on `-webkit-text-stroke` → supported in all current browsers; checked on the tablet.
- `og:image` needs an absolute URL → hard-coded to the Pages address `https://hutzelmann.github.io/exam-countdown/`.

## Open Questions

None. Resolved:

- Published at `https://hutzelmann.github.io/exam-countdown/`; used for the absolute `og:url` and `og:image`.
- Three-digit durations in landscape: bar below the number.
- Portrait digits about 27 % smaller than landscape: accepted. README recommends landscape.
- Bar at zero: empty red outline.
- Default accent: cyan.
- Keyboard shortcuts: left out (non-goal).
