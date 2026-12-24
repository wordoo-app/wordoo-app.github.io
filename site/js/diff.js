// Finds the words that changed between what the learner wrote and the corrected text.
const plain = (word) => word.toLowerCase().replace(/[’‘]/g, "'").replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, '');

// Gives two lists of { text, changed }, one for each side. Put together, they are the full texts.
export function compare(before, after) {
  const [a, b] = [before, after].map((text) => text.split(/(\s+)/).filter(Boolean).map((piece) => ({ text: piece, word: plain(piece) })));
  const [x, y] = [a, b].map((list) => list.filter((piece) => piece.word));
  const same = Array.from({ length: x.length + 1 }, () => new Uint16Array(y.length + 1));
  for (let i = x.length - 1; i >= 0; i -= 1) {
    for (let j = y.length - 1; j >= 0; j -= 1) same[i][j] = x[i].word === y[j].word ? same[i + 1][j + 1] + 1 : Math.max(same[i + 1][j], same[i][j + 1]);
  }
  for (let i = 0, j = 0; i < x.length || j < y.length;) {
    if (i < x.length && j < y.length && x[i].word === y[j].word) { i += 1; j += 1; }
    else if (j >= y.length || (i < x.length && same[i + 1][j] >= same[i][j + 1])) x[i++].changed = true;
    else y[j++].changed = true;
  }
  return [a, b].map((list) => list.map(({ text, changed = false }) => ({ text, changed })));
}
