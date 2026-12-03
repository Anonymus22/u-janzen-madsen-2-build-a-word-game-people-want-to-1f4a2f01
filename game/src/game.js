// game.js -- the rules of WORDCHAIN RUSH, pure logic with no DOM in it.
// A round lasts 150 seconds. The player types words; each new word must
// start with the LAST letter of the previous word. Words are checked
// against the embedded list, must be new, and must be at least 3 letters.
// Longer words and fast chains build a combo multiplier. Three strikes
// for invalid words end the round early.
import { CONFIG } from "./config.js";
import { WORD_SET } from "./words.js";

/** The letter the next word must start with, or null for the first word. */
export function requiredLetter(chain) {
  if (chain.length === 0) return null;
  return chain[chain.length - 1].word.slice(-1);
}

/** Combo multiplier from the current run of valid words: +1 every 3 words, max x5. */
export function comboMultiplier(combo) {
  return Math.min(1 + Math.floor(combo / CONFIG.comboStepEvery), CONFIG.maxCombo);
}

/** Points for a word: letters x 10 x multiplier, plus a quick bonus. */
export function scoreWord(word, combo, quick) {
  const letters = word.length * CONFIG.pointsPerLetter;
  const gained = letters * comboMultiplier(combo);
  const bonus = quick ? word.length * CONFIG.quickBonusPerLetter : 0;
  return gained + bonus;
}

/**
 * Check a typed word against the rules. Returns { ok: true } or
 * { ok: false, reason: "..." } with a plain-English reason the screen shows.
 */
export function validateWord(raw, chain, used) {
  const word = raw.trim().toLowerCase();
  if (word.length < CONFIG.minWordLength) {
    return { ok: false, reason: `Too short -- words need ${CONFIG.minWordLength}+ letters.` };
  }
  if (word.length > CONFIG.maxWordLength) {
    return { ok: false, reason: `Too long -- max ${CONFIG.maxWordLength} letters.` };
  }
  if (!/^[a-z]+$/.test(word)) {
    return { ok: false, reason: "Letters only -- no numbers or symbols." };
  }
  if (!WORD_SET.has(word)) {
    return { ok: false, reason: `"${word.toUpperCase()}" is not in the word list.` };
  }
  if (used.has(word)) {
    return { ok: false, reason: `"${word.toUpperCase()}" was already played.` };
  }
  const need = requiredLetter(chain);
  if (need && word[0] !== need) {
    return { ok: false, reason: `Must start with "${need.toUpperCase()}" -- the last letter of the previous word.` };
  }
  return { ok: true, word };
}

/** Stars for a final score: 1, 2 or 3. */
export function starsForScore(score) {
  if (score >= CONFIG.starScores.three) return 3;
  if (score >= CONFIG.starScores.two) return 2;
  if (score >= CONFIG.starScores.one) return 1;
  return 0;
}

/** A fresh round state. */
export function newRound() {
  return {
    phase: "howto",
    chain: [],
    used: new Set(),
    score: 0,
    combo: 0,
    bestChain: 0,
    strikes: 0,
    wordsPlayed: 0,
    secondsLeft: CONFIG.roundSeconds,
    lastWordAt: null,
    feedback: null,
    startedAt: null,
  };
}

/**
 * Apply a typed word to the round. Mutates and returns the state, plus a
 * result object the renderer reads: { accepted, points, reason, ended }.
 */
export function submitWord(state, raw, nowMs) {
  const check = validateWord(raw, state.chain, state.used);
  if (!check.ok) {
    state.strikes += 1;
    state.combo = 0;
    state.feedback = { kind: "bad", text: check.reason };
    const ended = state.strikes >= CONFIG.maxStrikes;
    if (ended) state.phase = "end";
    return { accepted: false, points: 0, reason: check.reason, ended };
  }
  const word = check.word;
  const quick = state.lastWordAt !== null && nowMs - state.lastWordAt <= CONFIG.quickWindowSeconds * 1000;
  const comboBefore = state.combo;
  state.combo += 1;
  const points = scoreWord(word, comboBefore, quick);
  state.score += points;
  state.chain.push({ word, points, quick });
  state.used.add(word);
  state.wordsPlayed += 1;
  state.bestChain = Math.max(state.bestChain, state.combo);
  state.lastWordAt = nowMs;
  const mult = comboMultiplier(comboBefore);
  state.feedback = {
    kind: "good",
    text: `${word.toUpperCase()} +${points} pts${mult > 1 ? ` -- combo x${mult}` : ""}${quick ? " -- QUICK BONUS!" : ""}`,
  };
  return { accepted: true, points, reason: null, ended: false };
}
