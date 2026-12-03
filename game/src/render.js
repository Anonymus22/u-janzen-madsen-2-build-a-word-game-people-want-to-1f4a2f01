// render.js -- everything the player sees, as DOM updates.
// The page holds three screens (how-to-play, playing, end-of-round); this
// module shows one at a time and fills in the timer, score, combo meter,
// strikes, chain of played words and the feedback banner.
import { CONFIG } from "./config.js";
import { starsForScore, requiredLetter, comboMultiplier } from "./game.js";
import { wordsStartingWith } from "./words.js";

function el(id) {
  return document.getElementById(id);
}

function formatTime(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

/** Show exactly one of the three screens. */
export function showScreen(name) {
  for (const screen of ["howto", "play", "end"]) {
    el(`screen-${screen}`).classList.toggle("hidden", screen !== name);
  }
}

/** The header HUD: timer bar, seconds, score, combo and strikes. */
export function renderHud(state) {
  el("hud-time").textContent = formatTime(state.secondsLeft);
  const bar = el("hud-timerbar");
  bar.style.width = `${(state.secondsLeft / CONFIG.roundSeconds) * 100}%`;
  bar.classList.toggle("urgent", state.secondsLeft <= 10);
  el("hud-score").textContent = String(state.score);
  const mult = comboMultiplier(state.combo);
  el("hud-combo").textContent = state.combo > 0 ? `COMBO x${mult} (${state.combo} in a row)` : "COMBO x1";
  el("hud-combo").classList.toggle("hot", state.combo >= 3);
  el("hud-strikes").textContent = "\u2715".repeat(state.strikes) + "\u00B7".repeat(CONFIG.maxStrikes - state.strikes);
  el("hud-strikes").classList.toggle("danger", state.strikes >= 2);
}

/** The chain of played words, as chips, newest last, plus the next letter. */
export function renderChain(state) {
  const list = el("chain-list");
  list.innerHTML = "";
  for (const entry of state.chain) {
    const chip = document.createElement("span");
    chip.className = "chip";
    chip.textContent = `${entry.word.toUpperCase()} +${entry.points}`;
    list.appendChild(chip);
  }
  const need = requiredLetter(state.chain);
  const prompt = el("next-letter");
  if (need) {
    prompt.innerHTML = `Next word must start with <b>${need.toUpperCase()}</b>`;
    const options = wordsStartingWith(need).length;
    el("hint-line").textContent = `${options} words in the list start with ${need.toUpperCase()} -- type one!`;
  } else {
    prompt.innerHTML = "Type any word to start the chain!";
    el("hint-line").textContent = "Any 3-8 letter word from the list gets you going.";
  }
  const input = el("word-input");
  input.placeholder = need ? `Word starting with ${need.toUpperCase()}...` : "Type a word...";
}

/** The green/red feedback banner under the input. */
export function renderFeedback(state) {
  const banner = el("feedback");
  if (!state.feedback) {
    banner.textContent = "Good luck -- chain fast, chain long!";
    banner.className = "feedback idle";
    return;
  }
  banner.textContent = state.feedback.text;
  banner.className = `feedback ${state.feedback.kind}`;
}

/** The end-of-round screen: score, stars, and the round's stats. */
export function renderEnd(state) {
  const stars = starsForScore(state.score);
  el("end-score").textContent = String(state.score);
  el("end-stars").textContent = "\u2605".repeat(stars) + "\u2606".repeat(3 - stars);
  el("end-stars").className = `stars s${stars}`;
  el("end-words").textContent = String(state.wordsPlayed);
  el("end-best").textContent = String(state.bestChain);
  el("end-strikes").textContent = String(state.strikes);
  const reason = state.strikes >= CONFIG.maxStrikes
    ? "Three strikes -- the chain broke!"
    : "Time's up -- the round is over!";
  el("end-reason").textContent = reason;
  const verdict = stars === 3
    ? "Word master! A flawless chain."
    : stars === 2
      ? "Sharp chaining -- so close to the top!"
      : stars === 1
        ? "A solid round -- keep chaining!"
        : "The chain is waiting -- one more round?";
  el("end-verdict").textContent = verdict;
}

/** One full repaint of the visible screen. */
export function renderAll(state) {
  renderHud(state);
  if (state.phase === "howto") {
    showScreen("howto");
  } else if (state.phase === "play") {
    showScreen("play");
    renderChain(state);
    renderFeedback(state);
  } else {
    showScreen("end");
    renderEnd(state);
  }
}
