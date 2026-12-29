# Exam Countdown

Minutes left. Readable from the back row.

![Exam Countdown, 36 of 90 minutes left](docs/screenshot.png)

**Live:** <https://hutzelmann.github.io/exam-countdown/>

## Use

1. **Set.** Pick a preset or tune with −5 −1 +1 +5. Confirm with ✓.
2. **Hand out.** Ready shows a hollow number. Nothing runs.
3. **Start.** Tap the screen, tap ▶.
4. **Adjust.** Tap the screen: −5 −1 ❚❚ +1 +5.
5. **Stop.** Hold ■ for one second.

Use landscape. Portrait digits are about 27 % smaller.

Closing the tab, locking the screen or a crash loses nothing. The end time is saved.

## Install on a tablet

Open the live link in Chrome, menu → *Add to Home screen*. It then opens full screen and works offline.

## Keep the screen on

Automatic over https and when installed. If Setup says *Screen may sleep* (plain http, battery saver) or the tablet sleeps anyway: Android settings → Display → Screen timeout → longest, or Developer options → *Stay awake* while charging.

## Share your setup

Settings (gear on Setup) are stored on the device and mirrored in the link. Copy it, send it, bookmark it. The link holds settings only, never an exam.

## Develop

Plain HTML, CSS and JS. No build, no dependencies.

```sh
npm test                 # node --test
python3 -m http.server   # serve the folder
```

The service worker serves cached files: during development use DevTools → Application → *Update on reload*. Changed a precached file? `npm test` prints the new `CACHE` name for `sw.js`.

Every push to `main` that passes `npm test` deploys the app files to GitHub Pages (`.github/workflows/pages.yml`; once: repo Settings → Pages → Source: *GitHub Actions*).

## Licences

App: MIT, see `LICENSE`. Digit font: Barlow Semi Condensed Bold, subset to 0–9, SIL OFL 1.1, see `fonts/OFL.txt`.
