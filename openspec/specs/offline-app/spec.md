# offline-app Specification

## Purpose

Makes the app a self-contained static site that installs on a tablet, works without network and keeps the screen on and full during an exam.

## Requirements

### Requirement: Static, no build step
The repository SHALL be servable as is by a static host such as GitHub Pages, from any sub-path, without a build or install step. The app SHALL have no runtime dependencies and SHALL request nothing from other origins.

#### Scenario: Served from a project path
- **WHEN** the repository is published at `https://<user>.github.io/exam-countdown/`
- **THEN** the app loads and works with no failed requests

### Requirement: Works offline
After one successful online load, the app SHALL start and work fully without network, including font and icons.

#### Scenario: Airplane mode
- **WHEN** the tablet is offline and the app is opened
- **THEN** Setup appears and an exam can be run as usual

### Requirement: Installable
The app SHALL be installable to the home screen and SHALL then open full screen without browser UI, in either orientation.

#### Scenario: Install on Android
- **WHEN** the teacher installs the app from Chrome on Android and opens it from the home screen
- **THEN** it opens full screen and keeps its settings

### Requirement: Updates never interrupt
A new version SHALL take effect only on a later launch. The app SHALL NOT reload itself.

#### Scenario: Update during an exam
- **WHEN** a new version is published while an exam is running
- **THEN** the running page continues unchanged

### Requirement: Screen stays on
While the exam screen is shown, the app SHALL hold a screen wake lock where supported and SHALL re-acquire it when the page becomes visible again. Five minutes after Zero it SHALL release the lock.

#### Scenario: Long exam
- **WHEN** an exam runs for 90 minutes without touch
- **THEN** the screen stays on

#### Scenario: Back from another app
- **WHEN** the teacher switches away and returns
- **THEN** the wake lock is held again

#### Scenario: Long after Zero
- **WHEN** the exam has been at Zero for 5 minutes
- **THEN** the wake lock is released and the device's screen timeout applies

#### Scenario: No wake lock
- **WHEN** the wake lock is missing (plain http) or refused (battery saver)
- **THEN** Setup shows one small line telling the teacher to set the screen timeout manually, and the exam screen shows nothing

### Requirement: Fullscreen
In a browser tab, the app SHALL be able to fill the screen through its fullscreen toggle. It SHALL NOT enter or leave full screen on its own.

#### Scenario: Browser tab
- **WHEN** the teacher taps the fullscreen toggle in Setup and confirms a duration
- **THEN** the exam screen is shown full screen without browser UI

#### Scenario: After reload
- **WHEN** the page is reloaded during an exam
- **THEN** the exam continues in the tab, and the toggle in the control bar restores full screen

### Requirement: Open licences
The project SHALL be MIT licensed. The bundled font's licence text SHALL be shipped with it.

#### Scenario: Licence files
- **WHEN** the repository is inspected
- **THEN** it contains an MIT `LICENSE` and the font's OFL text next to the font file

### Requirement: Deployment
Every push to the main branch that passes the tests SHALL publish the app files, and only those, to GitHub Pages. Every published file the app loads SHALL be in the offline cache.

#### Scenario: Push to main
- **WHEN** a commit that passes the tests is pushed to main
- **THEN** the site is rebuilt from index.html, style.css, the manifest, the service worker, js/, fonts/, icons/, og-image.png and the licences

#### Scenario: Stale cache name
- **WHEN** a cached file changes but the cache name does not
- **THEN** the tests fail and name the new cache name
