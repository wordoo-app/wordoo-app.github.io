// The app's data: loaded from the phone once, kept in memory, and
// written back to the phone on every change.
import * as db from './db.js';
import { dayKey } from './dates.js';
import { GRAMMAR_TOPICS } from './grammar.js';
import { TOPICS } from './idioms.js';
import { EMPTY_STREAK, answer, currentStreak, isDue, newCard, recordReviewDay } from './srs.js';

export const NOTE_KINDS = ['Tongue twister', 'Sentence', 'Idea', 'Other'];
const state = { entries: new Map(), key: '', streak: EMPTY_STREAK, wordOfDay: null, moreIdioms: [] };

// Words saved by the first version had one meaning, written straight in "result".
function upgrade(entry) {
  if (entry.type !== 'word' || entry.result.meanings) return entry;
  const { pronunciation, punjabi, meaning, examples } = entry.result;
  return { ...entry, result: { pronunciation, meanings: [{ punjabi, meaning, examples }], oneMeaning: true } };
}

export async function load() {
  const [entries, key, streak, wordOfDay, moreIdioms] = await Promise.all([
    db.allEntries(), db.getSetting('geminiKey'), db.getSetting('streak'), db.getSetting('wordOfDay'), db.getSetting('moreIdioms'),
  ]);
  state.entries = new Map(entries.map((entry) => [entry.id, upgrade(entry)]));
  state.key = key ?? '';
  state.streak = streak ?? EMPTY_STREAK;
  state.wordOfDay = wordOfDay ?? null;
  state.moreIdioms = moreIdioms ?? [];
}

export const normal = (text) => text.trim().toLowerCase().replace(/[’‘]/g, "'").replace(/\s+/g, ' ').replace(/[.!?।]+$/, '');

export const entries = () => [...state.entries.values()].sort((a, b) => b.createdAt - a.createdAt);
export const ofType = (type) => entries().filter((entry) => entry.type === type);
// Words and idioms are learned with cards. Sentences, grammar rules and notes are only kept.
const LEARNED = ['word', 'idiom'];
const learned = () => entries().filter((entry) => entry.card);
export const hasCards = () => learned().length > 0;
export const getEntry = (id) => state.entries.get(id);
const find = (list, text) => list.find((entry) => normal(entry.text) === normal(text) || normal(entry.typed ?? '') === normal(text));
export const findKept = (type, text) => find(ofType(type), text);
export const findLearned = (text) => find(learned(), text);
const findSame = (entry) => (LEARNED.includes(entry.type) ? findLearned(entry.text) : findKept(entry.type, entry.text));

async function save(entry) {
  const saved = { ...entry, updatedAt: Date.now() };
  await db.putEntries([saved]);
  state.entries.set(saved.id, saved);
  return saved;
}

// History shows an entry on the day it was added and on every later day it was looked at.
export const seenTimes = (entry) => [entry.createdAt, ...(entry.seen ?? [])];
export const isSeenToday = (entry) => seenTimes(entry).some((time) => dayKey(new Date(time)) === dayKey());
export const markSeen = async (entry) => (isSeenToday(entry) ? entry : updateEntry(entry.id, { seen: [...(entry.seen ?? []), Date.now()] }));

// "fromApp" marks idioms picked from the Idioms screen, not typed by the user.
export async function addEntry({ type, text, typed, result, fromApp = false }) {
  // Gemini may fix the spelling to a word that is already saved.
  const existing = findSame({ type, text });
  if (existing) return markSeen(existing);
  const entry = { id: crypto.randomUUID(), type, text, typed, result, fromApp, starred: false, createdAt: Date.now() };
  if (LEARNED.includes(type)) entry.card = newCard(dayKey());
  return save(entry);
}

// A grammar rule is in History once it was opened, and in My rules once it was saved.
// "seenOnly" marks the ones that were opened but not saved.
export const myRules = () => ofType('rule').filter((rule) => !rule.seenOnly);
const storeRule = ({ text, result }) => addEntry({ type: 'rule', text, result, fromApp: true });
export async function seeRule(rule) {
  const isNew = !findKept('rule', rule.text);
  const entry = await storeRule(rule);
  return isNew ? updateEntry(entry.id, { seenOnly: true }) : entry;
}
export async function keepRule(rule, keep) {
  const entry = await storeRule(rule);
  return updateEntry(entry.id, { seenOnly: !keep });
}

export const updateEntry = (id, changes) => save({ ...state.entries.get(id), ...changes });
export const restoreEntry = (entry) => save(entry);
export const toggleStar = (id) => updateEntry(id, { starred: !getEntry(id).starred });

export async function removeEntry(id) {
  const entry = getEntry(id);
  await db.deleteEntry(id);
  state.entries.delete(id);
  return entry;
}

// Settings
export const getKey = () => state.key;
export async function setKey(key) {
  await (key ? db.setSetting('geminiKey', key) : db.deleteSetting('geminiKey'));
  state.key = key;
}

// Review
const cards = () => learned().map((entry) => entry.card);
export const dueWords = () => learned().filter((entry) => isDue(entry.card, dayKey()))
  .sort((a, b) => a.card.due.localeCompare(b.card.due) || a.createdAt - b.createdAt);
export const nextDueDay = () => cards().map((card) => card.due).sort()[0] ?? null;
export const streakCount = () => currentStreak(state.streak, cards(), dayKey());
export const streakDays = () => state.streak.days;

export async function answerWord(id, knew) {
  const today = dayKey();
  state.streak = recordReviewDay(state.streak, cards(), today);
  await db.setSetting('streak', state.streak);
  return updateEntry(id, { card: answer(getEntry(id).card, knew, today) });
}

// Word of the day: picked once a day, and stays the same all day.
export function wordOfDay() {
  const today = dayKey();
  const picked = state.wordOfDay?.day === today && getEntry(state.wordOfDay.id);
  if (picked) return picked;
  const list = ofType('word');
  if (!list.length) return null;
  const other = list.filter((entry) => entry.id !== state.wordOfDay?.id);
  const pool = other.length ? other : list;
  const word = pool[Math.floor(Math.random() * pool.length)];
  state.wordOfDay = { day: today, id: word.id };
  db.setSetting('wordOfDay', state.wordOfDay);
  return word;
}

// Idioms that Gemini suggested. They stay in the list even if not saved.
export const moreIdioms = () => state.moreIdioms;
export async function addMoreIdioms(list) {
  state.moreIdioms = [...list, ...state.moreIdioms];
  await db.setSetting('moreIdioms', state.moreIdioms);
}

// Backup: everything except the Gemini key.
export const exportData = () => JSON.stringify({ app: 'wordoo', version: 3, savedAt: new Date().toISOString(), entries: entries(), streak: state.streak, moreIdioms: state.moreIdioms });

const isText = (value) => typeof value === 'string';
const isDay = (value) => /^\d{4}-\d{2}-\d{2}$/.test(value);
const isList = (value, check) => Array.isArray(value) && value.every(check);
const isMeaning = (m) => isText(m?.punjabi) && isText(m.meaning) && isList(m.examples, isText);
const isResult = (r) => isText(r?.pronunciation) && isList(r.meanings, isMeaning) && r.meanings.length > 0;
const isExtras = (x) => ['similar', 'opposite', 'forms'].every((name) => isList(x?.[name], (item) => isText(item?.word) && isText(item.punjabi)));
const isIdiom = (i) => TOPICS.includes(i?.topic) && isText(i.text) && isResult(i.result);

const isRule = (r) => GRAMMAR_TOPICS.includes(r?.topic) && [r.summary, r.wrong, r.right].every(isText)
  && isList(r.parts, (p) => [p?.title, p?.punjabi, p?.example].every(isText));

// Gives a clean entry, or null if something in it is broken.
function readEntry(raw) {
  if (!raw || !isText(raw.id) || !isText(raw.text) || !Number.isFinite(raw.createdAt) || !raw.result) return null;
  const e = upgrade({ ...raw, starred: Boolean(raw.starred), seen: Array.isArray(raw.seen) ? raw.seen.filter(Number.isFinite) : [] });
  if (e.type === 'sentence') return ['natural', 'casual', 'polite'].every((k) => isText(e.result[k])) ? e : null;
  if (e.type === 'rule') return isRule(e.result) ? e : null;
  if (e.type === 'note') return NOTE_KINDS.includes(e.result.kind) ? e : null;
  if (!LEARNED.includes(e.type) || !isResult(e.result)) return null;
  if (!Number.isInteger(e.card?.step) || e.card.step < 0 || !isDay(e.card.due)) return null;
  if (e.result.extras && !isExtras(e.result.extras)) return { ...e, result: { ...e.result, extras: undefined } };
  return e;
}

export async function importData(text) {
  let data;
  try { data = JSON.parse(text); } catch { data = null; }
  if (data?.app !== 'wordoo' || !Array.isArray(data.entries)) throw new Error('This file is not a Wordoo backup.');
  const fresh = data.entries.map(readEntry).filter((e) => e
    && (getEntry(e.id) ? (e.updatedAt ?? 0) > getEntry(e.id).updatedAt : !findSame(e)));
  if (fresh.length) await db.putEntries(fresh);
  fresh.forEach((e) => state.entries.set(e.id, e));
  const s = data.streak;
  if (isDay(s?.lastDay) && Number.isInteger(s.count) && s.days && s.lastDay > (state.streak.lastDay ?? '')) {
    state.streak = { count: s.count, lastDay: s.lastDay, days: s.days };
    await db.setSetting('streak', state.streak);
  }
  const known = new Set(state.moreIdioms.map((idiom) => normal(idiom.text)));
  const extra = (Array.isArray(data.moreIdioms) ? data.moreIdioms : []).filter((i) => isIdiom(i) && !known.has(normal(i.text)));
  if (extra.length) await addMoreIdioms(extra);
  return fresh.length;
}
