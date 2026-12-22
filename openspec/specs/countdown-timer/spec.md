# countdown-timer Specification

## Purpose

Keeps exam time from a saved end time so the remaining minutes are always right, whatever happens to the page or device.

## Requirements

### Requirement: Wall-clock countdown
Starting an exam SHALL save an absolute end time (now + remaining). Remaining time SHALL always be computed as end time minus the current wall-clock time, never by counting ticks.

#### Scenario: Screen was locked
- **WHEN** a 90-minute exam is started and the device sleeps for 20 minutes
- **THEN** the app shows 70 on wake

### Requirement: Ready state before start
Confirming a duration SHALL create an exam in the Ready state: paused, full duration remaining. The countdown SHALL begin only on an explicit start action.

#### Scenario: Waiting for the start
- **WHEN** the teacher confirms 90 minutes and waits 10 minutes
- **THEN** the remaining time is still 90 minutes

#### Scenario: Start
- **WHEN** the teacher starts the exam from Ready
- **THEN** the exam is Running and ends 90 minutes later

### Requirement: Whole minutes, rounded up
The displayed value SHALL be the remaining time in whole minutes, rounded up. It SHALL be 0 only when no time remains.

#### Scenario: Just started
- **WHEN** 89 minutes 59 seconds remain
- **THEN** the value is 90

#### Scenario: Last minute
- **WHEN** 1 second remains
- **THEN** the value is 1

#### Scenario: Time is up
- **WHEN** the end time has passed
- **THEN** the value is 0 and stays 0

### Requirement: Pause and resume
Pausing SHALL freeze the remaining time. Resuming SHALL set a new end time of now + frozen remaining time.

#### Scenario: Paused for five minutes
- **WHEN** an exam with 40 minutes left is paused for 5 minutes and resumed
- **THEN** 40 minutes remain and the end time is 5 minutes later than before

### Requirement: Time adjustments
Adjustments of −5, −1, +1 and +5 minutes SHALL change both the remaining time and the total duration, in Ready, Running and Paused. An adjustment that would leave no time remaining SHALL be ignored. At Zero, a positive adjustment SHALL restart the countdown with that many minutes as the new total, so the bar starts full.

#### Scenario: Add time while running
- **WHEN** 36 of 90 minutes remain and +5 is applied
- **THEN** 41 minutes remain and the total is 95

#### Scenario: Cannot subtract to zero
- **WHEN** 4 minutes remain and −5 is applied
- **THEN** nothing changes

#### Scenario: Extension after the end
- **WHEN** the exam is at Zero and +5 is applied
- **THEN** the exam is Running with 5 minutes remaining, the total is 5 and the bar is full

### Requirement: Recovery after reload
The exam (state, end time or frozen remaining time, total duration) SHALL be stored on the device on every change and restored on load.

#### Scenario: Reload while running
- **WHEN** the page is reloaded or the browser restarted during a running exam
- **THEN** the exam screen reappears with the correct remaining minutes, still running

#### Scenario: Reload after the end time
- **WHEN** the app is reopened after the saved end time
- **THEN** it shows the Zero state

#### Scenario: Reload while paused
- **WHEN** the page is reloaded in Ready or Paused
- **THEN** the same state and remaining time are shown, still paused

### Requirement: Stop ends the exam
Stopping SHALL discard the saved exam and return to Setup.

#### Scenario: Stop
- **WHEN** the teacher stops a running exam and reloads the page
- **THEN** Setup is shown and no exam is restored
