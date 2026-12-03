// audio.js -- every sound in WORDCHAIN RUSH, synthesized live with WebAudio.
// No audio files, no network: short oscillator blips with a gain envelope.
let context = null;
let muted = false;

function ensureContext() {
  if (!context) {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return null;
    context = new AudioContext();
  }
  if (context.state === "suspended") context.resume();
  return context;
}

function blip(freq, durationMs, type, volume) {
  if (muted) return;
  const ctx = ensureContext();
  if (!ctx) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(volume, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + durationMs / 1000);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start();
  osc.stop(ctx.currentTime + durationMs / 1000);
}

/** A bright two-note chime when a word lands. Higher pitch as the combo grows. */
export function playGood(combo) {
  const base = 520 + Math.min(combo, 8) * 40;
  blip(base, 110, "sine", 0.18);
  setTimeout(() => blip(base * 1.5, 140, "sine", 0.14), 70);
}

/** A low buzz when a word is rejected. */
export function playBad() {
  blip(160, 200, "sawtooth", 0.1);
  setTimeout(() => blip(120, 220, "sawtooth", 0.08), 90);
}

/** A rising arpeggio when the round ends. */
export function playEnd(stars) {
  const notes = [392, 523, 659, 784].slice(0, 1 + stars);
  notes.forEach((freq, i) => setTimeout(() => blip(freq, 220, "triangle", 0.16), i * 120));
}

/** A short tick in the last ten seconds. */
export function playTick() {
  blip(880, 50, "square", 0.05);
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

export function isMuted() {
  return muted;
}
