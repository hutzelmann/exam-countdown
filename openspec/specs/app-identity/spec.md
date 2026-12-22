# app-identity Specification

## Purpose

Gives the app a recognisable face wherever it appears: browser tab, home screen and shared links.

## Requirements

### Requirement: One icon design
All icons SHALL show the app in miniature: a white "90" in the app's digit face beside an outline bar with an accent notch, on black. Digits SHALL be outlines so the files need no font.

#### Scenario: Small size
- **WHEN** the icon is shown at 32 px
- **THEN** the number and the bar are still recognisable

### Requirement: Favicon
The page SHALL provide an SVG favicon and PNG fallbacks at 32 and 48 px.

#### Scenario: Browser tab
- **WHEN** the app is open in a desktop or mobile browser tab
- **THEN** the tab shows the icon

### Requirement: Home-screen icons
The app SHALL provide 192 and 512 px PNG icons, a 512 px maskable icon whose content stays inside the safe zone, and a 180 px opaque apple-touch-icon.

#### Scenario: Android adaptive icon
- **WHEN** the installed app's icon is masked to a circle
- **THEN** neither the number nor the bar is cut off

### Requirement: Title and description
The page SHALL have the title "Exam Countdown" and a one-sentence description, also used by the install manifest.

#### Scenario: Search result or bookmark
- **WHEN** the page is bookmarked
- **THEN** the bookmark is named "Exam Countdown"

### Requirement: Link preview
The page SHALL carry Open Graph and Twitter card metadata: title, description, page URL, and a 1200 × 630 PNG image referenced by absolute URL, as a large-image card. The image SHALL show the exam screen, the name and a tagline.

#### Scenario: Link shared in a chat
- **WHEN** the app's URL is pasted into a messenger or social network
- **THEN** a preview with the image, "Exam Countdown" and the description appears
