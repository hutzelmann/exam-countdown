// Saves and restores the exam. `storage` is localStorage or any object with getItem/setItem/removeItem.
export const EXAM_KEY = 'exam-countdown.exam';
export const SETTINGS_KEY = 'exam-countdown.settings';

function valid(e) {
  if (!e || e.v !== 1 || !(e.total > 0)) return false;
  if (e.state === 'running') return Number.isFinite(e.endAt);
  if (e.state === 'ready' || e.state === 'paused') return e.remaining > 0;
  return false;
}

export function saveExam(storage, exam) {
  try { storage.setItem(EXAM_KEY, JSON.stringify(exam)); } catch { /* storage unavailable */ }
}

export function loadExam(storage) {
  try {
    const e = JSON.parse(storage.getItem(EXAM_KEY));
    return valid(e) ? e : null;
  } catch { return null; }
}

export function clearExam(storage) {
  try { storage.removeItem(EXAM_KEY); } catch { /* storage unavailable */ }
}
