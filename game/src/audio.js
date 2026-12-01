// audio.js — tiny synthesised sounds, made with the Web Audio API only.
// No audio files are loaded; every blip is an oscillator, so the game stays
// a handful of static files and plays offline.
let audioContext = null;

/** Create (or reuse) the audio context on the first user gesture. */
export function ensureAudio() {
  if (!audioContext) {
    const Ctor = window.AudioContext || window.webkitAudioContext;
    if (Ctor) audioContext = new Ctor();
  }
  if (audioContext && audioContext.state === 'suspended') audioContext.resume();
  return audioContext;
}

/** Play one short tone; silent when muted or when audio is unavailable. */
export function playTone(muted, frequency, duration, type = 'sine', volume = 0.12) {
  if (muted) return;
  const ctx = ensureAudio();
  if (!ctx) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.value = frequency;
  gain.gain.setValueAtTime(volume, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start();
  osc.stop(ctx.currentTime + duration);
}

/** The named game sound: plant, water, harvest, coin, error, or a new day. */
export function playSound(muted, name) {
  if (muted) return;
  if (name === 'plant') playTone(muted, 320, 0.12, 'triangle', 0.14);
  else if (name === 'water') { playTone(muted, 520, 0.1, 'sine', 0.08); playTone(muted, 660, 0.14, 'sine', 0.06); }
  else if (name === 'harvest') { playTone(muted, 660, 0.1, 'triangle', 0.14); playTone(muted, 880, 0.16, 'triangle', 0.12); }
  else if (name === 'coin') { playTone(muted, 990, 0.08, 'square', 0.05); playTone(muted, 1320, 0.14, 'square', 0.05); }
  else if (name === 'error') playTone(muted, 160, 0.16, 'sawtooth', 0.07);
  else if (name === 'day') { playTone(muted, 440, 0.12, 'sine', 0.1); playTone(muted, 554, 0.12, 'sine', 0.1); playTone(muted, 659, 0.2, 'sine', 0.1); }
}
