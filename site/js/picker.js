// Chooses what comes in a test. Everything learned goes round in rounds: each item
// has to be right once in a round, and one that was wrong has to be right twice.
export const TEST_SIZE = 5;

const shuffle = (list, random) => list.map((item) => [random(), item]).sort((a, b) => a[0] - b[0]).map(([, item]) => item);
export const isDone = ({ test }, round) => test?.round === round;
const toGo = (entry, round) => (isDone(entry, round) ? 0 : entry.test?.need || 1);

// pool: everything learned. number: the number of this test, starting at 1.
export function pickTest(pool, number, round, random = Math.random) {
  const mixed = shuffle(pool, random);
  const rested = (entry) => !entry.test || entry.test.after <= number;
  const justAsked = (entry) => entry.test?.asked === number - 1;
  const open = mixed.filter((entry) => !isDone(entry, round));
  const missed = open.filter((entry) => entry.test?.need > 0 && rested(entry));
  const others = open.filter((entry) => !missed.includes(entry) && rested(entry));
  const picked = new Set(missed.slice(0, 3));
  const add = (list) => list.forEach((entry) => { if (picked.size < TEST_SIZE) picked.add(entry); });
  // At least one word, one idiom and one grammar rule, when there are any left.
  for (const type of ['word', 'idiom', 'rule']) {
    if (![...picked].some((entry) => entry.type === type)) add(others.filter((entry) => entry.type === type).slice(0, 1));
  }
  add(others);
  add(missed);
  // Too few left in this round: older right ones fill the test. The last test's words come only if nothing else is left.
  add(mixed.filter((entry) => isDone(entry, round) && !justAsked(entry)));
  add(mixed.filter((entry) => !justAsked(entry)));
  add(mixed);
  return shuffle([...picked], random);
}

// What to remember about an item after an answer. A wrong one skips at least the next test.
export function afterAnswer(entry, right, number, round, random = Math.random) {
  const need = right ? Math.max(0, toGo(entry, round) - 1) : 2;
  return { asked: number, after: number + 2 + (need && random() < 0.5 ? 1 : 0), need, round: need ? 0 : round };
}
