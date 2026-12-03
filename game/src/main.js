// main.js -- wires WORDCHAIN RUSH together: input, the timer, sounds and
// the three screens. Staged ?shot= scenes render once and freeze; live
// play starts from the how-to-play screen and runs a 150-second round.
import { CONFIG, GAME_NAME } from "./config.js";
import { newRound, submitWord } from "./game.js";
import { renderAll } from "./render.js";
import { playGood, playBad, playEnd, playTick, toggleMute, isMuted } from "./audio.js";
import { shotFromUrl, stagedState } from "./shots.js";
import { starsForScore } from "./game.js";

let state = newRound();
let timerId = null;
let staged = false;

const input = document.getElementById("word-input");

function startRound() {
  state = newRound();
  state.phase = "play";
  state.startedAt = Date.now();
  state.secondsLeft = CONFIG.roundSeconds;
  input.value = "";
  input.disabled = false;
  input.focus();
  renderAll(state);
  clearInterval(timerId);
  timerId = setInterval(tick, 250);
}

function tick() {
  if (state.phase !== "play") return;
  const elapsed = (Date.now() - state.startedAt) / 1000;
  state.secondsLeft = Math.max(0, CONFIG.roundSeconds - elapsed);
  if (state.secondsLeft <= 10 && state.secondsLeft > 0) {
    const whole = Math.ceil(state.secondsLeft);
    if (whole !== tick.lastWhole) {
      tick.lastWhole = whole;
      playTick();
    }
  }
  if (state.secondsLeft <= 0) {
    endRound();
    return;
  }
  renderAll(state);
}
tick.lastWhole = -1;

function endRound() {
  clearInterval(timerId);
  state.phase = "end";
  state.secondsLeft = 0;
  input.disabled = true;
  playEnd(starsForScore(state.score));
  renderAll(state);
}

function handleSubmit() {
  if (state.phase !== "play") return;
  const raw = input.value;
  if (!raw.trim()) return;
  const result = submitWord(state, raw, Date.now());
  if (result.accepted) playGood(state.combo);
  else playBad();
  input.value = "";
  input.focus();
  renderAll(state);
  if (result.ended) endRound();
}

document.getElementById("start-btn").addEventListener("click", startRound);
document.getElementById("again-btn").addEventListener("click", startRound);
document.getElementById("submit-btn").addEventListener("click", handleSubmit);
document.getElementById("howto-btn").addEventListener("click", () => {
  state.phase = "howto";
  clearInterval(timerId);
  renderAll(state);
});
document.getElementById("mute-btn").addEventListener("click", (event) => {
  const muted = toggleMute();
  event.currentTarget.textContent = muted ? "\uD83D\uDD07 Sound off" : "\uD83D\uDD0A Sound on";
});
input.addEventListener("keydown", (event) => {
  if (event.key === "Enter") handleSubmit();
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Enter" && state.phase === "howto") startRound();
  if (event.key === "Enter" && state.phase === "end") startRound();
});

// A staged scene (?shot=start|play|end) renders once and never ticks.
const shot = shotFromUrl();
const stagedStateValue = shot ? stagedState(shot) : null;
if (stagedStateValue) {
  staged = true;
  state = stagedStateValue;
  input.disabled = state.phase !== "play";
  renderAll(state);
} else {
  document.title = `${GAME_NAME} -- chain words, beat the clock`;
  renderAll(state);
}
void isMuted;
void staged;
