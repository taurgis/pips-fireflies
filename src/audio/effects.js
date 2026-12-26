// Sound effects as *pure plans*: (name, theme, rng, detail) -> list of steps.
// A step is { type: 'note'|'noise'|'whoosh'|'pop'|'glide', at (s from now), ... }.
// Every pitch comes from the pentatonic scale of the theme that is playing, so
// effects are always in key with the music. Small seeded jitter keeps repeated
// sounds from feeling mechanical. Levels are low on purpose: nothing here may
// startle a child, and nothing sounds like a punishment.
//
// Arriving together is one phrase in two halves: 'glow' is a note that hangs,
// 'lit' closes its chord, and 'out' lets the hanging note die away.
//
// Two rules hold for every recipe. Two voices never start on one pitch at the
// same moment, because they can cancel each other. And every sound has enough
// above 500 Hz to be heard on a phone.

import { scaleNote, midiToFrequency } from './music/theory.js';
import { harmonyTonic } from './music/composer.js';
import { playVoice, playWhoosh, playPop, playGlide, playNoise, soundingLength } from './music/voices.js';

/** @type {ReadonlyArray<import('../contracts-sound.js').SoundName>} */
export const SOUND_NAMES = Object.freeze([
  'pick', 'ready', 'empty', 'leave', 'glow', 'lit', 'out', 'paint', 'up', 'wake', 'bump', 'block', 'late', 'solved', 'map', 'jar',
  'undo', 'redo', 'button',
]);

/** Each colour of light has a note of its own, so it can be told by ear too. */
const COLOR_STEP = Object.freeze({ yellow: 0, blue: 1, red: 2, green: 3 });

/**
 * The note that hangs in a lantern, one for each of its parts. No lantern
 * answers on these steps, so a hanging note and its answer never cancel.
 */
const HANGING = Object.freeze([4, 1, 6]);

/**
 * The tune of the lanterns, as steps of the scale counted back from the last
 * one: that one lands on the octave, whatever their number.
 */
const LANTERN_TUNE = Object.freeze([5, 3, 2, 0, -1, -2]);

/** The note of lantern `nth` (from 1) of `of`. */
export function lanternNote(nth, of) {
  const total = Math.max(1, of ?? nth ?? 1);
  const place = Math.min(total, Math.max(1, nth ?? total));
  return LANTERN_TUNE[Math.min(LANTERN_TUNE.length - 1, total - place)];
}

/** Note `index` of the major pentatonic scale in the theme's key; index 0 lies around C5. */
export function keyNote(theme, index, octaveShift = 0) {
  return scaleNote('pentatonic', harmonyTonic(theme) + 24 + octaveShift * 12, index);
}

const jitter = (rng) => ({ detune: (rng() - 0.5) * 12, bright: 0.85 + rng() * 0.3 });
const note = (voice, midi, at, dur, vel, rng) => ({ type: 'note', voice, midi, at, dur, vel, ...jitter(rng) });
const noise = (at, dur, freq, peak) => ({ type: 'noise', at, dur, freq, peak });
const pop = (at, freq, peak) => ({ type: 'pop', at, freq, peak });
const glide = (at, dur, from, to, peak, wave = 'sine') => ({ type: 'glide', at, dur, from, to, peak, wave });
const whoosh = (at, dur, from, to, peak, q) => ({ type: 'whoosh', at, dur, from, to, peak, ...(q ? { q } : {}) });

const RECIPES = {
  // A finger takes a light: one small wooden note in the light's own pitch.
  pick: (k, rng, { color }) => [
    note('kalimba', k(COLOR_STEP[color] ?? 0), 0, 0.08, 0.42, rng),
    pop(0, 880, 0.05),
  ],
  // Every light has its line: two notes up, "shall we?".
  ready: (k, rng) => [
    note('kalimba', k(3, -1), 0, 0.1, 0.42, rng),
    note('bell', k(5, -1), 0.1, 0.2, 0.42, rng),
  ],
  // The light of a line is used up: a small soft knock that goes down.
  empty: (k) => {
    const [high, low] = [4, 2].map((i) => midiToFrequency(k(i, 0)));
    return [glide(0, 0.1, high, high * 0.97, 0.13, 'triangle'), glide(0.11, 0.18, low, low * 0.94, 0.11, 'triangle'), pop(0, 700, 0.07)];
  },
  // Go: the lights take off, a soft rush of air with a few sparks.
  leave: (k, rng) => [
    whoosh(0, 0.5, 500, 2600, 0.2),
    ...[0, 2, 3, 5].map((i, n) => note('kalimba', k(i), 0.04 + n * 0.07, 0.1, 0.24, rng)),
  ],
  // One light warms a lantern: a note that hangs, as long as the light waits.
  glow: (k, rng, { side = 0 }) => {
    const midi = k(HANGING[side] ?? HANGING[0]);
    return [
      note('flute', midi, 0, 1, 0.3, rng),
      pop(0, midiToFrequency(midi) * 2, 0.04),
    ];
  },
  // The lantern lights and the chord closes: the home note and its third below,
  // and on top the note of this lantern, on a marimba and a bell an octave up.
  // All lanterns of a level play one tune.
  lit: (k, rng, { nth, of }) => {
    const i = lanternNote(nth, of);
    return [
      note('marimba', k(i, -1), 0, 0.3, 0.46, rng),
      note('bell', k(i), 0.004, 0.45, 0.36, rng),
      note('kalimba', k(0, -2), 0.006, 0.5, 0.22, rng),
      note('kalimba', k(2, -2), 0.05, 0.4, 0.18, rng),
    ];
  },
  // The other light did not come in time: the hanging note sinks and is gone.
  out: (k, rng, { side = 0 }) => {
    const from = midiToFrequency(k(HANGING[side] ?? HANGING[0]));
    return [glide(0, 0.55, from, from * 0.89, 0.07)];
  },
  // A flower paints a light: a quick sparkle that ends on the new colour's note.
  paint: (k, rng, { color }) => [
    glide(0, 0.24, midiToFrequency(k(0)), midiToFrequency(k(5)), 0.08),
    note('bell', k(COLOR_STEP[color] ?? 2), 0.16, 0.2, 0.34, rng),
    noise(0.02, 0.1, 4200, 0.14),
  ],
  // The sleepyhead gets up: a yawn that turns into a hum.
  up: (k, rng) => [
    glide(0, 0.42, midiToFrequency(k(3)) * (1 + (rng() - 0.5) * 0.04), midiToFrequency(k(0)), 0.13),
    note('flute', k(0, -1), 0.4, 0.16, 0.36, rng),
    note('flute', k(2, -1), 0.6, 0.3, 0.38, rng),
  ],
  // The hedgehog wakes: two sniffs and a sleepy "hmm?". Not a fright.
  wake: (k, rng) => [
    whoosh(0, 0.14, 800, 1500, 0.34, 2.4),
    whoosh(0.18, 0.17, 750, 1650, 0.38, 2.4),
    glide(0.4, 0.2, midiToFrequency(k(2, -1)), midiToFrequency(k(1, -1)), 0.11, 'triangle'),
    glide(0.6, 0.32, midiToFrequency(k(1, -1)), midiToFrequency(k(3, -1)), 0.11, 'triangle'),
    note('kalimba', k(3), 0.64, 0.08, 0.18, rng),
  ],
  // Two ticklish lights bump: a giggle of two small voices, one a little higher, that hop down and up.
  bump: (k, rng) => [0, 1].flatMap((voice) => [4, 3, 4, 2, 3].map((s, n) => {
    const from = midiToFrequency(k(s + voice * 2)) * (1 + (rng() - 0.5) * 0.03);
    return glide(voice * 0.055 + n * 0.115, 0.075, from, from * 1.16, 0.12 - n * 0.012, voice ? 'sine' : 'triangle');
  })),
  // A line comes up against the fence of another one: a soft wooden tap.
  block: (k, rng) => [note('marimba', k(1), 0, 0.09, 0.4, rng), pop(0, 760, 0.07)],
  // After a miss: one soft, neutral note.
  late: (k, rng) => [note('flute', k(1), 0, 0.45, 0.4, rng)],
  // Every lantern burns: a run up and a warm chord.
  solved: (k, rng) => [
    ...[0, 1, 2, 3, 4, 5].map((s, n) => note(n % 2 ? 'bell' : 'kalimba', k(s, -1), n * 0.09, 0.2, 0.42, rng)),
    note('bell', k(5, -1), 0.6, 0.9, 0.36, rng),
    note('bell', k(2, -1), 0.6, 0.9, 0.24, rng),
    note('marimba', k(0, -1), 0.6, 0.6, 0.36, rng),
  ],
  // A part of the night map lights up and stays lit: slow sparks over a warm chord.
  map: (k, rng) => [
    note('marimba', k(0, -1), 0, 0.6, 0.34, rng),
    note('flute', k(2, -1), 0, 0.9, 0.24, rng),
    ...[0, 2, 3, 5, 7].map((s, n) => note('bell', k(s), 0.06 + n * 0.16, 0.5, 0.26, rng)),
    note('kalimba', k(3, -1), 0.86, 0.4, 0.34, rng),
  ],
  // A light jar: a tap on glass, and something small that flies up in it.
  jar: (k, rng) => [
    note('bell', k(5), 0, 0.3, 0.34, rng),
    pop(0, 1500, 0.08),
    ...[2, 3, 5, 7].map((s, n) => note('kalimba', k(s), 0.18 + n * 0.09, 0.1, 0.3, rng)),
    note('bell', k(8), 0.56, 0.4, 0.24, rng),
  ],
  // Rewinding: three quick notes down and a soft sweep.
  undo: (k, rng) => [
    ...[4, 2, 0].map((s, n) => note('kalimba', k(s, -1), n * 0.06, 0.1, 0.45, rng)),
    whoosh(0, 0.22, 1900, 500, 0.1),
  ],
  // Forward again: the same notes going up, and the sweep with them.
  redo: (k, rng) => [
    ...[0, 2, 4].map((s, n) => note('kalimba', k(s, -1), n * 0.06, 0.1, 0.45, rng)),
    whoosh(0, 0.22, 500, 1900, 0.1),
  ],
  // Any other button: one soft wooden note, on either of two bars.
  button: (k, rng) => [
    note(rng() < 0.5 ? 'marimba' : 'kalimba', k([0, 1, 2][Math.floor(rng() * 3)]), 0, 0.1, 0.34, rng),
  ],
};

/**
 * How loud each effect is against the others: a factor on the levels of its
 * recipe, set so that it lands on its target in `tools/sound-levels.mjs`.
 */
const TRIM = Object.freeze({
  pick: 0.62, ready: 0.86, empty: 1.9, leave: 0.94, glow: 0.68, lit: 0.97, out: 1, paint: 1.26, up: 0.75,
  wake: 1.55, bump: 2.1, block: 0.95, late: 0.73, solved: 1.13, map: 1.24, jar: 1.15, undo: 0.72, redo: 0.72, button: 1,
});

const atLevel = (step, factor) => (step.type === 'note'
  ? { ...step, vel: step.vel * factor }
  : { ...step, peak: step.peak * factor });

/** The plan for one effect; empty for a name that does not exist. */
export function effectPlan(name, theme, rng, detail = {}) {
  if (!Object.prototype.hasOwnProperty.call(RECIPES, name)) return [];
  const k = (index, octave) => keyNote(theme, index, octave);
  return RECIPES[name](k, rng, detail).map((step) => atLevel(step, TRIM[name]));
}

/** Seconds from the start of a plan until its last step has faded. */
export function planLength(plan) {
  return plan.reduce((longest, step) => {
    const length = step.type === 'note' ? soundingLength(step.voice, step.dur) : step.type === 'pop' ? 0.12 : step.dur;
    return Math.max(longest, step.at + length);
  }, 0);
}

/**
 * Schedule a plan on `destination`, starting at `at` on the audio clock.
 * `budget` (a VoiceBudget) keeps a flurry of effects from piling up.
 */
export function playEffect(ctx, destination, plan, at, budget = null) {
  for (const step of plan) {
    const start = at + step.at;
    if (step.type === 'noise') playNoise(ctx, destination, start, step.dur, step);
    else if (step.type === 'whoosh') playWhoosh(ctx, destination, start, step.dur, step);
    else if (step.type === 'pop') playPop(ctx, destination, start, step);
    else if (step.type === 'glide') playGlide(ctx, destination, start, step.dur, { ...step, type: step.wave });
    else if (!budget || budget.acquire(start, start + soundingLength(step.voice, step.dur), true)) {
      playVoice(ctx, step.voice, destination, step.midi ? midiToFrequency(step.midi) : 0, start, step.dur, step.vel, step);
    }
  }
}
