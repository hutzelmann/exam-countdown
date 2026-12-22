# Tasks

Writing rule for every text in this project: sharp, short, to the point.

## 1. Scaffold

- [x] 1.1 Create `index.html`, `style.css`, `js/app.js`, `.nojekyll`, `package.json` (`"type": "module"`, `"test": "node --test"`, no dependencies); verify the page loads from a static server under a sub-path with no console errors
- [x] 1.2 Add MIT `LICENSE`; copy `assets/exam-digits.woff2` and `assets/OFL.txt` into `fonts/`; verify a test digit renders in Barlow Semi Condensed Bold with fixed-width figures

## 2. Timer logic

- [x] 2.1 Implement `js/timer.js` (create, start, pause, resume, adjust, remaining, displayed minutes, derived zero) as pure functions taking `now`; verify with `tests/timer.test.js` covering every scenario in `specs/countdown-timer`
- [x] 2.2 Persist the exam to localStorage on every change and restore on load; verify by test with a fake storage, and by reloading a running, a paused and an expired exam in the browser

## 3. Layout logic

- [x] 3.1 Implement `fit(width, height, digits)` in `js/layout.js` as in design §2 (bar 14u–24u in both arrangements, leftover as even margin); verify by test against the table in design §2: 1280×800/2 digits → side, digits 92u; 800×1280/2 digits → below, digits 67u, bar 24u thick, equal space above and below; 1280×800/3 digits → below
- [x] 3.2 Implement tick spacing and tick positions (auto 15/10/5, half-time replaces a minor tick); verify by test for 90, 45, 20 and 120 minutes
- [x] 3.3 Implement `layout(width, height, totalDigits, shownDigits)`: refit for fewer digits only if the digits get taller; verify by test: 800×1280 at 9 of 90 → digits 133u, bar 14u at the bottom; 1280×800 at 9 of 90 → identical to the two-digit layout; 1280×800 at 99 of 120 → side
- [x] 3.4 Check other screen shapes (design §2, "Other screens"): 4:3, 16:9 and desktop windows in both orientations; verify by test that number and bar stay inside the margins, the bar stays 14u–24u, the group is centred and the control pill fits

## 4. Exam screen

- [x] 4.1 Render number and bar from `layout()`; refit on resize, rotation and digit-count change; verify against `mockup.html` in landscape and portrait, and that 10 → 9 in portrait is one step without animation
- [x] 4.2 Draw fill, cuts, stubs and the half-time notch, updated every second from the wall clock; verify at 36 of 90 that the fill is 40 % and passed ticks are stubs
- [x] 4.3 Add states: hollow number in Ready and Paused, amber below the threshold, red 0 with empty bar; verify each against the mockup and that nothing animates except the 0.4 s fill-in (skipped with reduced motion)
- [x] 4.4 Add dark and light theme and the accent palette as CSS variables; verify both themes against the colour table in design §5
- [x] 4.5 Verify no text node other than digits exists on the exam screen (DOM check in the console)

## 5. Controls

- [x] 5.1 Build the control pill with SVG icons; tap reveals, hides after 5 s or on an outside tap, first tap never triggers an action; verify by hand
- [x] 5.2 Wire −5, −1, +1, +5 and pause/resume; ignore subtractions that would reach zero; allow extension at Zero; verify each button in Ready, Running, Paused and Zero
- [x] 5.3 Implement hold-to-stop (1 s, progress ring, release cancels); verify a short tap does nothing and a full hold returns to Setup and clears the saved exam
- [x] 5.4 Add the fullscreen toggle (enter/exit corner icons) to the control pill and to Setup; follow `fullscreenchange`; do not render it in `display-mode: fullscreen`/`standalone` or without `document.fullscreenEnabled`; verify in a browser tab (both icons, Esc flips it) and that it is absent in the installed app

## 6. Setup and Settings

- [x] 6.1 Implement `js/settings.js`: defaults, validation, hash encode/decode; verify with `tests/settings.test.js` including round trip, invalid fields and precedence (a hash is the whole setup; without one, storage)
- [x] 6.2 Build Setup (presets, number, ± buttons, confirm, gear, fullscreen toggle); verify presets, fine-tuning, the 1–999 limits and that confirm opens Ready with controls shown
- [x] 6.3 Build Settings with one short help line per field, copy link, reset and device check; verify every change applies at once, survives reload and updates the hash without reloading
- [x] 6.4 Verify a link with a custom hash reproduces the setup in a fresh browser profile

## 7. PWA

- [x] 7.1 Add `manifest.webmanifest` (fullscreen, any orientation, black, relative `start_url`); verify Chrome DevTools reports the app as installable
- [x] 7.2 Add `sw.js` (versioned precache, cache-first, no forced update); verify the app loads with DevTools set to offline and that a new version only appears after relaunch
- [x] 7.3 Add wake lock (request on exam screen, release on Setup, re-acquire on visibility) ; no automatic fullscreen; verify in DevTools and on a desktop browser

## 8. Icons and link preview

- [x] 8.1 Render PNGs from `assets/*.svg` with `rsvg-convert`: favicon 32 and 48, icons 192 and 512, maskable 512, apple-touch 180, `og-image.png` 1200×630; add `favicon.svg`; verify sizes with `file` and the maskable icon in a circle mask
- [x] 8.2 Add title, description, theme-color, favicon links, apple-touch-icon, Open Graph and Twitter card tags with absolute URLs; reference the icons in the manifest; verify the tags with a link-preview checker after deployment

## 9. README

- [x] 9.1 Write a short `README.md`: one-line pitch, screenshot, link to the live app, how to use it in five lines (set, hand out, start, adjust, stop), install on a tablet, link sharing, licences. Sharp and short; no feature essay. Verify it fits on one screen

## 10. Tablet check

- [x] 10.1 Deploy to GitHub Pages (enable Pages source: GitHub Actions, push main); verify the live URL loads with no failed requests
- [x] 10.2 Install from Chrome on the Android tablet; verify it opens full screen from the home screen with the right icon
- [x] 10.3 Airplane mode: verify the installed app starts and runs an exam offline
- [x] 10.4 Wake lock: verify the screen stays on for 15 minutes without touch, and again after switching to another app and back
- [x] 10.5 Orientation: rotate during a running exam; verify the layout refits both ways, the portrait bar is slim with even space above and below, and below 10 minutes the portrait digit fills the screen
- [x] 10.9 Browser tab: open the live URL in Chrome on the tablet without installing; verify the fullscreen toggle enters and leaves full screen from Setup and from the control pill
- [x] 10.6 Recovery: during a running exam lock the screen, reload, and force-stop and reopen the app; verify the remaining minutes are right each time; verify Ready and Paused survive too
- [x] 10.7 Readability: view the tablet from the back of a lecture hall in Ready, Running, Warning and Zero; verify number, bar and colours can be told apart
- [x] 10.8 Stray touch: brush the screen and tap stop briefly during a running exam; verify the exam continues

## 11. Review follow-up

- [x] 11.1 Warning at min(setting, ceil(total / 6)), never in Ready; verify by test (90 → 15, 30 → 5, 10 → 2; Ready 1-minute exam not amber)
- [x] 11.2 Time added at Zero starts a fresh total and a full bar; verify by test
- [x] 11.3 Resize rebuilds only on a changed layout and keeps the controls; verify in the browser after a fullscreen tap and a rotation
- [x] 11.4 Setup fits 3-digit durations in landscape; verify 120 and 999 at 16:10 and 4:3
- [x] 11.5 Wake lock: no leak when granted late, one cached Setup probe, release 5 minutes after Zero; verify with a fake wake lock
- [x] 11.6 Exam screen: no pinch-zoom, `role="timer"`, DOM writes only on change, 30 s ticks in Ready and Paused
- [x] 11.7 Settings: labels, named groups, max width; hash holds non-default settings only
- [x] 11.8 Split `js/app.js` into screen modules
- [x] 11.9 Cache name from file hash; `.github/workflows/pages.yml`; verify by test that deploy list, precache list and files agree
