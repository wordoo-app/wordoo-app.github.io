// Spaced repetition and streak rules. No storage and no screen code here,
// so the rules are easy to test.
import { addDays, daysBetween } from './dates.js';

export const INTERVALS = [3, 7, 14, 30];

export function newCard(today) {
  return { step: 0, due: addDays(today, 1), last: null };
}

// Days until the word comes back if you tap "I knew it".
export function nextInterval(card) {
  return INTERVALS[Math.min(card.step, INTERVALS.length - 1)];
}

export function answer(card, knew, today) {
  if (!knew) return { step: 0, due: addDays(today, 1), last: today };
  return {
    step: Math.min(card.step + 1, INTERVALS.length - 1),
    due: addDays(today, nextInterval(card)),
    last: today,
  };
}

export function isDue(card, today) {
  return card.due <= today;
}

export const EMPTY_STREAK = { count: 0, lastDay: null, days: {} };

// A day with no words to review does not break the streak.
// A day when words were waiting and you did not review does.
function missedADay(streak, cards, today) {
  return daysBetween(streak.lastDay, today) > 1 && cards.some((card) => card.due < today);
}

export function currentStreak(streak, cards, today) {
  if (!streak.lastDay) return 0;
  return missedADay(streak, cards, today) ? 0 : streak.count;
}

// Call BEFORE the answered card gets its new due date.
export function recordReviewDay(streak, cards, today) {
  if (streak.lastDay === today) return streak;
  const days = { ...streak.days, [today]: 'done' };
  if (!streak.lastDay || missedADay(streak, cards, today)) return { count: 1, lastDay: today, days };
  for (let day = addDays(streak.lastDay, 1); day < today; day = addDays(day, 1)) days[day] = 'rest';
  return { count: streak.count + 1, lastDay: today, days };
}
