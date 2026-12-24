// Days are plain "YYYY-MM-DD" strings in the phone's own time zone.
export function dayKey(date = new Date()) {
  const pad = (n) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function toDate(day) {
  const [y, m, d] = day.split('-').map(Number);
  return new Date(y, m - 1, d, 12);
}

export function addDays(day, count) {
  const date = toDate(day);
  date.setDate(date.getDate() + count);
  return dayKey(date);
}

export function daysBetween(from, to) {
  return Math.round((toDate(to) - toDate(from)) / 86400000);
}

export function longDate(day) {
  return toDate(day).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
}

export function friendlyDate(day, today = dayKey()) {
  const gap = daysBetween(day, today);
  if (gap === 0) return 'Today';
  if (gap === 1) return 'Yesterday';
  if (gap === -1) return 'Tomorrow';
  const sameYear = day.slice(0, 4) === today.slice(0, 4);
  return toDate(day).toLocaleDateString('en-US', { month: 'short', day: 'numeric', ...(sameYear ? {} : { year: 'numeric' }) });
}

// For the middle of a sentence: "today", "tomorrow", "on Dec 26".
export function inSentence(day, today = dayKey()) {
  const text = friendlyDate(day, today);
  return /^(Today|Tomorrow|Yesterday)$/.test(text) ? text.toLowerCase() : `on ${text}`;
}
