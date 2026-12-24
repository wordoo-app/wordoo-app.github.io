// The app's data: loaded from the phone once, kept in memory, and
// written back to the phone on every change.
import * as db from './db.js';
import { dayKey } from './dates.js';
import { EMPTY_STREAK, answer, currentStreak, isDue, newCard, recordReviewDay } from './srs.js';

export const TAGS = ['Song', 'YouTube', 'Claude', 'Person', 'Other'];

const state = { entries: new Map(), key: '', lastTag: 'YouTube', streak: EMPTY_STREAK, wordOfDay: null };

export async function load() {
  const [entries, key, lastTag, streak, wordOfDay] = await Promise.all([
    db.allEntries(), db.getSetting('geminiKey'), db.getSetting('lastTag'), db.getSetting('streak'), db.getSetting('wordOfDay'),
  ]);
  state.entries = new Map(entries.map((entry) => [entry.id, entry]));
  state.key = key ?? '';
  state.lastTag = lastTag ?? 'YouTube';
  state.streak = streak ?? EMPTY_STREAK;
  state.wordOfDay = wordOfDay ?? null;
}

const normal = (text) => text.trim().toLowerCase().replace(/[’‘]/g, "'").replace(/\s+/g, ' ').replace(/[.!?।]+$/, '');

export const entries = () => [...state.entries.values()].sort((a, b) => b.createdAt - a.createdAt);
export const words = () => entries().filter((entry) => entry.type === 'word');
export const getEntry = (id) => state.entries.get(id);
export const findEntry = (type, text) => entries().find((entry) => entry.type === type
  && (normal(entry.text) === normal(text) || normal(entry.typed ?? '') === normal(text)));

async function save(entry) {
  const saved = { ...entry, updatedAt: Date.now() };
  await db.putEntries([saved]);
  state.entries.set(saved.id, saved);
  return saved;
}

export async function addEntry({ type, text, typed, result, tag }) {
  await setLastTag(tag);
  // Gemini may fix the spelling to a word that is already saved.
  const existing = findEntry(type, text);
  if (existing) return existing;
  const entry = { id: crypto.randomUUID(), type, text, typed, result, tag, starred: false, createdAt: Date.now() };
  if (type === 'word') entry.card = newCard(dayKey());
  return save(entry);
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
export const getLastTag = () => state.lastTag;
export async function setLastTag(tag) {
  state.lastTag = tag;
  await db.setSetting('lastTag', tag);
}

// Review
const cards = () => words().map((entry) => entry.card);
export const dueWords = () => words().filter((entry) => isDue(entry.card, dayKey()))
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
  const list = words();
  if (!list.length) return null;
  const other = list.filter((entry) => entry.id !== state.wordOfDay?.id);
  const pool = other.length ? other : list;
  const word = pool[Math.floor(Math.random() * pool.length)];
  state.wordOfDay = { day: today, id: word.id };
  db.setSetting('wordOfDay', state.wordOfDay);
  return word;
}

// Backup: everything except the Gemini key.
export const exportData = () => JSON.stringify({ app: 'wordoo', version: 1, savedAt: new Date().toISOString(), entries: entries(), streak: state.streak });

const isText = (value) => typeof value === 'string';
const isDay = (value) => /^\d{4}-\d{2}-\d{2}$/.test(value);
function validEntry(e) {
  if (!e || !isText(e.id) || !isText(e.text) || !Number.isFinite(e.createdAt) || !e.result) return false;
  if (e.type === 'sentence') return ['natural', 'casual', 'polite'].every((k) => isText(e.result[k]));
  return e.type === 'word' && ['meaning', 'pronunciation', 'punjabi'].every((k) => isText(e.result[k]))
    && Array.isArray(e.result.examples) && e.result.examples.every(isText)
    && Number.isInteger(e.card?.step) && e.card.step >= 0 && isDay(e.card.due);
}

export async function importData(text) {
  let data;
  try { data = JSON.parse(text); } catch { data = null; }
  if (data?.app !== 'wordoo' || !Array.isArray(data.entries)) throw new Error('This file is not a Wordoo backup.');
  const fresh = data.entries.filter((e) => validEntry(e)
    && (getEntry(e.id) ? (e.updatedAt ?? 0) > getEntry(e.id).updatedAt : !findEntry(e.type, e.text)))
    .map((e) => ({ ...e, tag: TAGS.includes(e.tag) ? e.tag : 'Other', starred: Boolean(e.starred) }));
  if (fresh.length) await db.putEntries(fresh);
  fresh.forEach((e) => state.entries.set(e.id, e));
  const s = data.streak;
  if (isDay(s?.lastDay) && Number.isInteger(s.count) && s.days && s.lastDay > (state.streak.lastDay ?? '')) {
    state.streak = { count: s.count, lastDay: s.lastDay, days: s.days };
    await db.setSetting('streak', state.streak);
  }
  return fresh.length;
}
