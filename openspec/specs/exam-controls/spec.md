# exam-controls Specification

## Purpose

Lets the teacher adjust, pause and end the exam with symbols only, without leaving anything on screen that a stray touch could trigger.

## Requirements

### Requirement: Controls hidden by default
The exam screen SHALL show no controls until it is tapped. A tap SHALL reveal the control bar. It SHALL hide again 5 seconds after the last interaction, or at once on a tap outside it.

#### Scenario: Reveal
- **WHEN** the teacher taps the exam screen
- **THEN** the control bar appears and no other action is taken

#### Scenario: Auto-hide
- **WHEN** 5 seconds pass without touching the control bar
- **THEN** it disappears

#### Scenario: Entering Ready
- **WHEN** the teacher confirms the duration in Setup
- **THEN** the Ready screen opens with the control bar shown, and it hides after 5 seconds

### Requirement: Symbol-only controls
The control bar SHALL contain: −5, −1, pause/resume, +1, +5 and stop, plus the fullscreen toggle where it applies, as symbols and digits without words. Each button SHALL be at least 10 % of the screen's shorter side. The centre button SHALL show play in Ready and Paused and pause while Running.

#### Scenario: Pause
- **WHEN** the teacher taps pause on a running exam
- **THEN** the exam is paused and the button shows play

#### Scenario: Start from Ready
- **WHEN** the teacher taps play in Ready
- **THEN** the countdown starts

#### Scenario: Adjust
- **WHEN** the teacher taps +1
- **THEN** one minute is added and the control bar stays for another 5 seconds

### Requirement: Fullscreen toggle
The control bar and Setup SHALL show a fullscreen toggle as a symbol: enter when the page is not full screen, exit when it is. The toggle SHALL be absent when the app runs as an installed full-screen app or when the browser cannot go full screen.

#### Scenario: Browser tab
- **WHEN** the app is open in a browser tab and the teacher taps the toggle
- **THEN** the page fills the screen and the symbol changes to exit

#### Scenario: Exit on every screen
- **WHEN** the page is full screen through the toggle and the teacher opens Setup, Ready or the running exam and reveals the controls
- **THEN** an exit toggle sits where the enter toggle was, with the same size

#### Scenario: Left by other means
- **WHEN** full screen is left with Esc or the back gesture
- **THEN** the symbol changes back to enter

#### Scenario: Installed app
- **WHEN** the app was opened from the home screen
- **THEN** no fullscreen toggle is shown in Setup or in the control bar

#### Scenario: No fullscreen support
- **WHEN** the browser has no fullscreen capability
- **THEN** no fullscreen toggle is shown

### Requirement: Guarded stop
Stop SHALL act only after being held for 1 second. While held, a ring around the button SHALL show the progress. Releasing early SHALL cancel.

#### Scenario: Stray touch
- **WHEN** stop is tapped briefly
- **THEN** the exam continues

#### Scenario: Deliberate stop
- **WHEN** stop is held for 1 second
- **THEN** the exam ends and Setup is shown
