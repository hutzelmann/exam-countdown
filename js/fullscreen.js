// Pure: which fullscreen toggle to show.
// Chrome also reports display-mode: fullscreen while the page is full screen
// through the API, so the API state is checked first.

/**
 * 'exit' while full screen through the toggle, 'enter' in a tab that can go
 * full screen, null when installed or unsupported.
 * @param {{ enabled: boolean, active: boolean, displayFull: boolean }} s
 *   enabled: document.fullscreenEnabled; active: document.fullscreenElement set;
 *   displayFull: display-mode is fullscreen or standalone.
 */
export function fsToggle({ enabled, active, displayFull }) {
  if (active) return 'exit';
  if (!enabled || displayFull) return null;
  return 'enter';
}

/** Installed app: full screen or standalone by display mode, not by the API. */
export const installed = ({ active, displayFull }) => displayFull && !active;
