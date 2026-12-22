// Small sounds, off until someone asks for them. Every lantern of a level is the next note of a tune.
let audio = null; let loud = false;
function note(f, t0 = 0, d = 0.2, type = 'triangle', gain = 0.11, to = f) {
  if (!loud || !audio) return;
  const o = audio.createOscillator(); const g = audio.createGain(); const t = audio.currentTime + t0;
  o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(to, t + d);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(gain, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
  o.connect(g).connect(audio.destination); o.start(t); o.stop(t + d + 0.05);
}
const TUNE = [523, 659, 784, 1047];
export const sfx = {
  pick() { note(620, 0, 0.08); }, ready() { note(660, 0, 0.12); note(880, 0.09, 0.18); }, warm(k) { note(k ? 440 : 392, 0, 0.35, 'sine', 0.09); },
  lit(n) { const f = TUNE[n % 4]; note(f, 0, 0.5); note(f * 1.5, 0.08, 0.45, 'sine', 0.08); note(f * 2, 0.16, 0.5, 'sine', 0.06); }, paint() { note(700, 0, 0.25, 'sine', 0.12, 1050); },
  wake() { note(300, 0, 0.3, 'triangle', 0.12, 420); note(420, 0.3, 0.3, 'triangle', 0.1, 330); }, empty() { note(300, 0, 0.18, 'sine', 0.1, 240); },
  win() { [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => note(f, i * 0.12, 0.3)); }, late() { note(440, 0, 0.3, 'sine', 0.1, 392); note(330, 0.28, 0.4, 'sine', 0.1, 294); },
};
export const wake = () => { if (loud) audio?.resume?.(); };
export function toggle() { loud = !loud; if (loud) { audio ||= new (window.AudioContext || window.webkitAudioContext)(); audio.resume?.(); sfx.ready(); } return loud; }
