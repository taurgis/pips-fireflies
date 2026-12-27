// The book of this game's sound effects, by name: (k, rng, detail) -> list of steps. How a step is
// made and a plan played is the engine's (`pips-engine/audio/steps.js` and `effects.js`).
// Every pitch comes from the pentatonic scale of the theme that is playing, so
// effects are always in key with the music. Small seeded jitter keeps repeated
// sounds from feeling mechanical. Levels are low on purpose: nothing here may
// startle a child, and nothing sounds like a punishment.
//
// Arriving together is one phrase in two halves: 'glow' is a note that hangs,
// 'lit' closes its chord, and 'out' lets the hanging note die away.

import { midiToFrequency } from 'pips-engine/audio/music/theory.js';
import { createEffects } from 'pips-engine/audio/effects.js';
import { note, noise, pop, glide, whoosh } from 'pips-engine/audio/steps.js';

/** @type {ReadonlyArray<import('../contracts-sound.js').SoundName>} */
export const SOUND_NAMES = Object.freeze([
  'pick', 'ready', 'empty', 'leave', 'glow', 'lit', 'out', 'paint', 'up', 'wake', 'bump', 'block', 'late', 'solved', 'map', 'jar',
  'undo', 'redo', 'button', 'tick',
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
  // A finger that nothing else answers: a very small tick.
  tick: (k, rng) => [
    note('marimba', k(5, 0), 0, 0.04, 0.3, rng),
    noise(0, 0.02, 3200, 0.05),
  ],
};

/**
 * What each sound is beyond its recipe. `trim`: how loud it is against the others, a factor on the
 * levels of its recipe, set so that it lands on its target in `tools/sound-levels.mjs`. The rest says
 * how it takes turns (the engine's `audio/effects.js` says what each field does): two lanterns that
 * light together play one after the other, a note that hangs is not struck again while it still
 * sounds, a lantern answers after the question of the light that lit it, the win comes after the
 * last lantern, Pip does not talk through what tells the child something, and the music steps back.
 * @type {Readonly<Record<string, Omit<import('pips-engine/audio/effects.js').Sound, 'plan'>>>}
 */
const HOW = Object.freeze({
  pick: { trim: 0.62, by: 'color' },
  ready: { trim: 0.86 },
  empty: { trim: 1.9 },
  leave: { trim: 0.94 },
  glow: { trim: 0.68, by: 'side', gap: 0.6 },
  lit: { trim: 0.97, by: 'nth', lead: 0.12, apart: 0.1, dip: [0.75, 0.4] },
  out: { trim: 1, by: 'side' },
  paint: { trim: 1.26, by: 'color' },
  up: { trim: 0.75 },
  wake: { trim: 1.55, telling: true, dip: [0.6, 0.8] },
  bump: { trim: 2.1, telling: true },
  block: { trim: 0.95 },
  late: { trim: 0.73, telling: true, dip: [0.55, 0.9] },
  solved: { trim: 1.13, lead: 0.45, telling: true, dip: [0.4, 1.4] },
  map: { trim: 1.24, telling: true, dip: [0.45, 1.3] },
  jar: { trim: 1.15, telling: true, dip: [0.6, 0.9] },
  undo: { trim: 0.72 },
  redo: { trim: 0.72 },
  button: { trim: 1 },
  tick: { trim: 0.34, gap: 0.09 },
});

/** Every sound there is, by name. */
export const SOUNDS = Object.freeze(Object.fromEntries(SOUND_NAMES.map((name) => [name, Object.freeze({ ...HOW[name], plan: RECIPES[name] })])));

/** `effectPlan(name, theme, rng, detail)` is what is played; empty for a name that does not exist. */
export const { effectPlan } = createEffects(SOUNDS);
