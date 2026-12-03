// shots.js -- deterministic staged scenes for screenshots, behind ?shot=.
// ?shot=start shows the how-to-play screen, ?shot=play a mid-round with
// words and feedback visible, ?shot=end the end-of-round screen with score
// and stars. The timer is frozen in staged scenes so every capture matches.
import { CONFIG } from "./config.js";
import { newRound, submitWord } from "./game.js";

export function shotFromUrl() {
  const params = new URLSearchParams(window.location.search);
  return params.get("shot");
}

/** Build the exact state a staged scene shows. Returns null for live play. */
export function stagedState(shot) {
  if (shot === "start") {
    const state = newRound();
    state.phase = "howto";
    return state;
  }
  if (shot === "play") {
    const state = newRound();
    state.phase = "play";
    state.secondsLeft = 96;
    // Play the demo chain through the real rules, so the points and combo
    // on screen are ones the game itself computed.
    let now = 1000;
    for (const word of CONFIG.demoChain) {
      submitWord(state, word, now);
      now += 4000;
    }
    // One live-looking feedback line on top of the chain.
    state.feedback = {
      kind: "good",
      text: "NIGHT +125 pts -- combo x2 -- QUICK BONUS!",
    };
    return state;
  }
  if (shot === "end") {
    const state = newRound();
    state.phase = "end";
    state.secondsLeft = 0;
    let now = 1000;
    for (const word of CONFIG.demoChain) {
      submitWord(state, word, now);
      now += 4000;
    }
    // A few extra staged words to reach a 2-star score for the shot.
    state.score = 1240;
    state.wordsPlayed = 9;
    state.bestChain = 7;
    state.strikes = 1;
    return state;
  }
  return null;
}
