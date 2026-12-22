# setup-and-settings Specification

## Purpose

Lets a teacher pick an exam duration in seconds and configure the app once, with settings that persist on the device and travel in a link.

## Requirements

### Requirement: Setup screen
Without a saved exam, the app SHALL open on Setup with the default duration selected. Setup SHALL offer the preset durations, −5/−1/+1/+5 fine-tuning within 1–999 minutes, one confirm button leading to Ready, an entry to Settings, and the fullscreen toggle where it applies.

#### Scenario: Default
- **WHEN** the app opens for the first time
- **THEN** Setup shows 90 with presets 45, 60, 90 and 120

#### Scenario: Preset
- **WHEN** the teacher taps the preset 60 and confirms
- **THEN** a Ready exam of 60 minutes is shown

#### Scenario: Fine-tune
- **WHEN** 90 is selected and the teacher taps +5 and confirms
- **THEN** a Ready exam of 95 minutes is shown

### Requirement: Settings
Settings SHALL offer: preset list, default duration, warning threshold in minutes (0 = off), tick spacing (auto, 5, 10, 15), theme (dark, light) and accent colour (a fixed palette). Defaults SHALL be: presets 45/60/90/120, duration 90, warning 15, ticks auto, dark theme, cyan accent. Each setting SHALL have a short explanation. Changes SHALL apply at once.

#### Scenario: Change the warning threshold
- **WHEN** the teacher sets the warning to 10
- **THEN** the next 90-minute exam turns amber at 10 minutes remaining

#### Scenario: Reset
- **WHEN** the teacher resets Settings
- **THEN** all settings return to their defaults

### Requirement: Settings persist on the device
Settings SHALL be saved on the device on every change and restored on load.

#### Scenario: Reopen
- **WHEN** the app is closed and reopened, online or offline
- **THEN** the saved settings are in effect

### Requirement: Settings in the link
The URL hash SHALL encode the current settings that differ from the defaults, and be empty when none do. Opening a URL with a settings hash SHALL apply and save that setup: listed fields as given, omitted fields at their defaults, replacing saved settings. Without a settings hash the saved settings SHALL apply. Invalid or unknown values SHALL be ignored field by field. The hash SHALL never contain exam state. Settings SHALL offer a copy-link action.

#### Scenario: Shared link
- **WHEN** a colleague opens a link whose hash sets presets 60 and 120, default 120 and the light theme
- **THEN** their Setup shows those presets, 120 selected, in the light theme, and keeps them after reload

#### Scenario: Setting changed
- **WHEN** a setting is changed
- **THEN** the address bar hash updates without a page reload

#### Scenario: Broken value
- **WHEN** the hash has a warning value of "abc"
- **THEN** the warning uses its default and the other fields are applied

#### Scenario: Default settings
- **WHEN** all settings are at their defaults
- **THEN** the address has no hash

#### Scenario: Link opened during an exam
- **WHEN** a settings link is opened while an exam is saved
- **THEN** the settings apply and the exam continues

### Requirement: Device check
Settings SHALL show whether offline use, screen wake lock and fullscreen are available and whether the app is installed.

#### Scenario: Unsupported wake lock
- **WHEN** the browser has no screen wake lock
- **THEN** Settings says so
