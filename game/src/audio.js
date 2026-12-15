// audio.js — synthesised WebAudio sounds, no audio files: a warm two-note
// chime on each find (rising with your streak), a soft thud for a wrong
// click, a sparkle for a hint, and a little fanfare when a scene completes.
let ctx = null;
let muted = false;

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

function ensure() {
  if (!ctx) {
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; }
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, at, dur, type = 'sine', gain = 0.16) {
  const ac = ensure();
  if (!ac || muted) return;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  const t = ac.currentTime + at;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  amp.gain.setValueAtTime(0.0001, t);
  amp.gain.exponentialRampToValueAtTime(gain, t + 0.02);
  amp.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t); osc.stop(t + dur + 0.05);
}

export function soundFind(streak = 0) {
  const base = 523.25 * Math.pow(2, Math.min(streak, 8) / 12);
  tone(base, 0, 0.22, 'sine', 0.18);
  tone(base * 1.5, 0.07, 0.3, 'sine', 0.15);
}
export function soundWrong() { tone(140, 0, 0.18, 'triangle', 0.14); }
export function soundHint() {
  tone(880, 0, 0.16, 'sine', 0.1);
  tone(1318, 0.09, 0.22, 'sine', 0.09);
}
export function soundComplete() {
  [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, i * 0.11, 0.4, 'sine', 0.16));
}
export function soundTick() { tone(1046, 0, 0.06, 'square', 0.04); }
export function soundClick() { tone(660, 0, 0.07, 'sine', 0.07); }
