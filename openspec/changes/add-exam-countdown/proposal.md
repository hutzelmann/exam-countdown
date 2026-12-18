# Proposal

## Why

During exams a tablet at the front of a lecture hall should tell students how much time is left. Existing timers show small h:mm:ss digits, use words, and lose their state when the screen locks. We need one number, readable from the back row, that survives anything.

## What Changes

New app, nothing exists yet.

- Countdown based on a saved end time. Reloads, locks and crashes lose nothing.
- Flow: Setup → Ready (paused, full duration) → deliberate start → Running → Zero.
- Wordless exam screen: whole minutes rounded up, as large as the screen allows, plus an outline bar that drains. Landscape and portrait.
- Milestone ticks, half-time accent, amber for the last 15 minutes, red 0 at the end. No sound, no blinking.
- Hidden icon controls: −5, −1, pause/resume, +1, +5, hold-to-stop.
- One-time teacher Settings, stored locally and mirrored in the URL hash for sharing.
- Installable offline PWA with wake lock and fullscreen. Bundled digit font.
- Icons, favicon and a link preview that look like the app.
- MIT licence, short README.

See `mockup.html` for every screen and `assets/` for the icon drawings.

## Capabilities

### New Capabilities

- `countdown-timer`: time keeping, states, minute rounding, adjustments, recovery after reload.
- `exam-display`: the wordless student screen: number, bar, ticks, colours, both orientations.
- `exam-controls`: tap-to-reveal icon controls and the guarded stop.
- `setup-and-settings`: duration setup, teacher settings, local storage, shareable link.
- `offline-app`: static hosting without a build step, install, offline use, wake lock, fullscreen.
- `app-identity`: icons, favicon, title, description and link preview.

### Modified Capabilities

None.

## Impact

- New repository content only: `index.html`, CSS, a few JS modules, service worker, manifest, one font subset, icons, README, LICENSE.
- No runtime dependencies, no server, no tracking, no network use after the first load.
- Third-party asset: Barlow Semi Condensed Bold (SIL OFL 1.1), digits only.
- Target: Chrome on Android tablets. Other modern browsers should work but are not the test target.
