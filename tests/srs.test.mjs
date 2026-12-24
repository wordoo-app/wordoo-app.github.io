import assert from 'node:assert/strict';
import { test } from 'node:test';
import { addDays, daysBetween, inSentence } from '../site/js/dates.js';
import { EMPTY_STREAK, answer, currentStreak, newCard, recordReviewDay } from '../site/js/srs.js';

test('known words come back after 3, 7, 14, 30, 30 days', () => {
  let today = '2026-12-24';
  let card = newCard(today);
  assert.equal(card.due, '2026-12-25');
  for (const gap of [3, 7, 14, 30, 30]) {
    today = card.due;
    card = answer(card, true, today);
    assert.equal(daysBetween(today, card.due), gap);
  }
});

test('a forgotten word comes back tomorrow and starts over', () => {
  const card = answer({ step: 3, due: '2026-12-24' }, false, '2026-12-24');
  assert.equal(card.due, '2026-12-25');
  assert.equal(daysBetween('2026-12-25', answer(card, true, '2026-12-25').due), 3);
});

test('streak grows once a day', () => {
  let s = recordReviewDay(EMPTY_STREAK, [], '2026-12-24');
  assert.equal(recordReviewDay(s, [], '2026-12-24'), s);
  s = recordReviewDay(s, [{ due: '2026-12-25' }], '2026-12-25');
  assert.equal(s.count, 2);
});

test('missing a day with words waiting breaks the streak', () => {
  const s = { count: 5, lastDay: '2026-12-20', days: {} };
  const cards = [{ due: '2026-12-22' }];
  assert.equal(currentStreak(s, cards, '2026-12-22'), 5);
  assert.equal(currentStreak(s, cards, '2026-12-23'), 0);
  assert.equal(recordReviewDay(s, cards, '2026-12-23').count, 1);
});

test('a day with nothing to review does not break the streak', () => {
  const s = recordReviewDay({ count: 5, lastDay: '2026-12-20', days: {} }, [{ due: '2026-12-23' }], '2026-12-23');
  assert.equal(s.count, 6);
  assert.deepEqual(s.days, { '2026-12-21': 'rest', '2026-12-22': 'rest', '2026-12-23': 'done' });
});

test('dates work across month, year and clock changes', () => {
  assert.equal(addDays('2026-12-31', 1), '2027-01-01');
  assert.equal(daysBetween('2027-03-13', '2027-03-15'), 2);
  assert.equal(inSentence('2026-12-25', '2026-12-24'), 'tomorrow');
  assert.equal(inSentence('2026-12-27', '2026-12-24'), 'on Dec 27');
});
