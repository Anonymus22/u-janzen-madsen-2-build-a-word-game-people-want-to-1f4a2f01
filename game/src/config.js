// config.js -- the tuning knobs of WORDCHAIN RUSH, in one place.
export const CONFIG = {
  roundSeconds: 150,
  minWordLength: 3,
  maxWordLength: 8,
  maxStrikes: 3,
  // Points: each letter is worth 10, times the combo multiplier.
  pointsPerLetter: 10,
  // A word played within this many seconds of the previous word earns a
  // quick bonus of +5 points per letter.
  quickWindowSeconds: 6,
  quickBonusPerLetter: 5,
  // Combo multiplier grows one step every 3 chained words, capped at x5.
  comboStepEvery: 3,
  maxCombo: 5,
  // Star thresholds on the final score.
  starScores: { one: 400, two: 900, three: 1500 },
  // The staged demo chain used by ?shot=play and ?shot=end.
  demoChain: ["apple", "elephant", "tiger", "rain", "night"],
};

export const GAME_NAME = "WORDCHAIN RUSH";
export const GAME_TAGLINE = "Chain words by their last letter -- fast hands, long words, big combos.";
