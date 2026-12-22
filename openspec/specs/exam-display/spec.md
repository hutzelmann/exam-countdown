# exam-display Specification

## Purpose

Shows students the remaining minutes on a wordless screen that can be read from the back of a lecture hall, in landscape and portrait.

## Requirements

### Requirement: No words on the exam screen
The exam screen SHALL show only the minute number and the bar. It SHALL contain no words, units, labels, seconds or small elements, and SHALL make no sound.

#### Scenario: Running exam
- **WHEN** an exam is Ready, Running, Paused or at Zero and the controls are hidden
- **THEN** the screen contains digits and the bar, nothing else

### Requirement: Plain minute number
The number SHALL be the whole-minute value in digits only, never h:mm. It SHALL use the bundled bold face with fixed-width digits.

#### Scenario: Ninety minutes
- **WHEN** 90 minutes remain
- **THEN** the screen shows "90", not "1:30"

### Requirement: Largest number that fits
The number SHALL be as tall as the screen allows after reserving margins and a minimum bar. Of the two arrangements, bar beside the number or bar below it, the one giving the taller number SHALL be used. The size SHALL follow the digit count of the total duration and SHALL NOT change from minute to minute.

#### Scenario: Landscape tablet, 90 minutes
- **WHEN** the screen is 16:10 landscape and the duration has two digits
- **THEN** the bar stands upright at the right and the digits are at least 85 % of the screen height

#### Scenario: Three-digit duration in landscape
- **WHEN** the screen is 16:10 landscape and 120 of 120 minutes remain
- **THEN** the bar lies below the number

#### Scenario: Rotation
- **WHEN** the device is rotated or the window resized
- **THEN** the layout is refitted without reload

#### Scenario: Stable size
- **WHEN** a 90-minute exam counts down from 36 to 35
- **THEN** neither the digits nor the bar change size or position

### Requirement: Balanced bar
The bar's thickness SHALL stay between 14 % and 24 % of the screen's shorter side. Space left over beyond that SHALL become margin, with number and bar centred as one group.

#### Scenario: Portrait tablet, 90 minutes
- **WHEN** the screen is 10:16 portrait and two digits are shown
- **THEN** the number spans the screen width, the bar below it is about a quarter of the screen width thick, and the free space above and below the group is equal

### Requirement: Any screen shape
16:10 SHALL be the main target. On 4:3 and 16:9 screens in either orientation and in desktop browser windows, the same fitting rules SHALL apply without special cases: number and bar stay inside the margins, the bar stays within its thickness limits, and spare space becomes even margin.

#### Scenario: 16:9 landscape
- **WHEN** a 90-minute exam runs on a 16:9 landscape screen
- **THEN** the digits are at least 85 % of the screen height and the extra width is split evenly left and right

#### Scenario: 4:3 landscape
- **WHEN** a 90-minute exam runs on a 4:3 landscape screen
- **THEN** the bar stands at the right, at least 14 % of the screen height thick, and the digits are at least 75 % of the screen height

#### Scenario: 4:3 and 16:9 portrait
- **WHEN** a 90-minute exam runs on a 4:3 or 16:9 portrait screen
- **THEN** the bar lies below the number and number and bar are centred as one group

#### Scenario: Desktop window
- **WHEN** the app runs in a resized desktop browser window
- **THEN** number, bar and controls fit inside the window

### Requirement: Fewer digits grow
When the number shown has fewer digits than the total duration, the screen SHALL be refitted for the fewer digits if that makes them taller; otherwise the layout SHALL stay as it is. The refit SHALL happen once, together with the digit change, without animation.

#### Scenario: Ten to nine in portrait
- **WHEN** a 90-minute exam in 10:16 portrait changes from 10 to 9
- **THEN** the digit becomes about twice as tall and the bar moves to the bottom edge, in one step

#### Scenario: Ten to nine in landscape
- **WHEN** a 90-minute exam in 16:10 landscape changes from 10 to 9
- **THEN** digit height and bar stay unchanged

#### Scenario: Below ten
- **WHEN** the number changes from 9 to 8, or reaches 0
- **THEN** the layout does not change again

#### Scenario: Time added
- **WHEN** 8 minutes remain in portrait and +5 is applied
- **THEN** the two-digit layout returns

### Requirement: Draining outline bar
The bar SHALL be a solid outline in the foreground colour with no grey. The remaining share of the total duration SHALL be a solid fill; the elapsed share SHALL be background colour inside the outline. An upright bar SHALL drain downward; a flat bar SHALL shrink toward the left. The fill SHALL be updated at least once per second.

#### Scenario: 36 of 90 minutes left
- **WHEN** 36 of 90 minutes remain in landscape
- **THEN** the lower 40 % of the bar is filled and the upper 60 % is empty outline

#### Scenario: Ready
- **WHEN** the exam is Ready
- **THEN** the bar is completely filled

### Requirement: Milestone ticks
The bar SHALL carry a minor tick at every multiple of the tick spacing, measured in remaining minutes. Automatic spacing SHALL be 15 minutes for durations of 60 or more, 10 for 30–59, and 5 below 30. A tick in the filled part SHALL be a cut through the fill. A passed tick SHALL remain as a short stub on the outline. Passing a tick SHALL cause no flash or animation.

#### Scenario: 90-minute exam
- **WHEN** the duration is 90 and spacing is automatic
- **THEN** minor ticks sit at 15, 30, 60 and 75 minutes remaining

#### Scenario: 45-minute exam
- **WHEN** the duration is 45 and spacing is automatic
- **THEN** minor ticks sit at 10, 20, 30 and 40 minutes remaining

#### Scenario: Tick passed
- **WHEN** the fill drains past a tick
- **THEN** the tick stays visible as a stub and nothing blinks

### Requirement: Half-time notch
Half of the total duration SHALL be marked by a notch thicker than the minor ticks, in the accent colour, across the whole bar. It SHALL remain visible before and after half-time and SHALL replace a minor tick at the same position.

#### Scenario: Half-time on a 90-minute exam
- **WHEN** the duration is 90
- **THEN** an accent notch sits at 45 minutes remaining and no minor tick is drawn there

### Requirement: Warning colour
While the exam is Running or Paused, time remains and the remaining minutes are at or below the effective threshold, the number and the bar SHALL be amber. The effective threshold SHALL be min(setting, ceil(total / 6)), with total the current total duration in minutes. A Ready exam SHALL never be amber.

#### Scenario: Entering the last 15 minutes
- **WHEN** the threshold is 15 and the number changes from 16 to 15
- **THEN** number and bar turn amber

#### Scenario: Short exam
- **WHEN** the threshold is 15 and a 10-minute exam runs
- **THEN** number and bar turn amber at 2 minutes remaining (5 for 30 minutes, 15 for 90)

#### Scenario: Ready
- **WHEN** a 1-minute exam is Ready
- **THEN** it is not amber

#### Scenario: Warning switched off
- **WHEN** the threshold is 0
- **THEN** number and bar stay in the foreground colour until zero

### Requirement: Zero state
When no time remains, the screen SHALL show a "0" and an empty bar, both red. It SHALL stay that way, silent and without text, until the teacher acts.

#### Scenario: Time runs out
- **WHEN** the end time passes
- **THEN** a red 0 and an empty red bar are shown and nothing blinks

### Requirement: Paused looks different from running
In Ready and Paused the number SHALL be drawn hollow: outline only, same size and position. While Running or at Zero it SHALL be solid.

#### Scenario: Ready
- **WHEN** the exam is Ready
- **THEN** the number is a hollow "90" and the bar is full

#### Scenario: Start
- **WHEN** the exam starts or resumes
- **THEN** the number becomes solid

### Requirement: Calm screen
Apart from one transition of at most half a second when the number changes between hollow and solid, the exam screen SHALL NOT animate. With reduced motion requested by the device, that transition SHALL be skipped.

#### Scenario: Minute change
- **WHEN** the number changes from 36 to 35
- **THEN** the digits are replaced without animation

### Requirement: Themes
The exam screen SHALL offer a dark theme (white on black, default) and a light theme (black on white). Warning, zero and accent colours SHALL remain clearly distinct from the foreground and from each other in both themes.

#### Scenario: Light theme
- **WHEN** the light theme is selected
- **THEN** the number and bar are black on white and the warning, zero and accent colours use their darker variants
