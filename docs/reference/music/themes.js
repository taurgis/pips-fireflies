// The pieces of the game: one for the start screens and one for each place; the
// beach borrows the pond. Pure, frozen data.
//
// Every theme fixes a key, a harmony scale (major, which holds the major
// pentatonic, so no melody or effect note ever clashes), a calm tempo, the
// instruments and how loud each layer is. Each has a written tune (tunes.js).
// There is no drum: this is music to think by.

import { TUNES } from './tunes.js';

const deepFreeze = (value) => {
  if (value && typeof value === 'object') {
    Object.freeze(value);
    for (const child of Object.values(value)) deepFreeze(child);
  }
  return value;
};

// For a theme without a written tune, the composer makes one up from these.
const BASS = {
  steady: [{ step: 0, kind: 'root' }, { step: 8, kind: 'fifth' }],
  sway: [{ step: 0, kind: 'root' }, { step: 10, kind: 'fifth' }],
};
const PERC = {
  hush: { shaker: [], tick: [] },
  brush: { shaker: [4, 12], tick: [] },
};
const ARPS = {
  up: [0, 1, 2, 3, 2, 1, 2, 1],
  wide: [0, 2, 3, 2, 4, 2, 3, 2],
  lull: [0, 2, 1, 2, 0, 1, 2, 1],
};
const MAJOR_PROGS = [[0, 4, 5, 3], [0, 5, 3, 4], [0, 3, 0, 4], [5, 3, 0, 4], [0, 2, 3, 4]];

const LAYERS = { pad: 1, keys: 1, arp: 0.75, melody: 0.85, counter: 1, bass: 0.6, shaker: 0.35, tick: 0.3, bell: 0.35, fill: 0.3 };
/** A song writes its own loudness into every note; these only turn a whole layer down. */
const SONG_LAYERS = { pad: 1, keys: 1, arp: 1, melody: 1, counter: 1, bass: 1, shaker: 1, tick: 1, bell: 1, fill: 1 };

const make = ({ layers = {}, ...theme }) => ({
  melody: 'pentatonic', swing: 0, reverb: 0.34, leadOctave: 12, cadence: 4, ...theme, layers: { ...LAYERS, ...layers },
});

/**
 * A theme with a written tune (tunes.js). `band` says which instrument does what;
 * `low` is the weight of the bass; `level` turns the whole theme up or down.
 */
const song = (id, { band, level = 1, reverb, home }) => {
  const { tonic, bpm, beats, chords, tune } = TUNES[id];
  const layers = Object.fromEntries(Object.entries(SONG_LAYERS).map(([name, weight]) => [name, weight * level]));
  return make({ id, tonic, bpm, harmony: 'major', reverb, home, swing: (band.swing ?? 0) * 2, layers, song: { beats, chords, tune, band } });
};

export const THEMES = deepFreeze({
  // The start screen: celesta over felt piano, a brush.
  menu: song('menu', {
    reverb: 0.42, level: 1.3,
    band: { lead: 'celesta', lead2: 'kalimba', keys: 'felt', arp: 'kalimba', counter: 'clarinet', top: 'celesta', shaker: true, swing: 0.03, low: 0.62 },
  }),
  forest: song('forest', {
    reverb: 0.36, level: 0.83,
    band: { lead: 'clarinet', lead2: 'marimba', keys: 'pizz', arp: 'marimba', counter: 'felt', top: 'celesta', wood: true, swing: 0.08, low: 0.62 },
  }),
  pond: song('pond', {
    reverb: 0.48, level: 0.55,
    band: { lead: 'flute', lead2: 'kalimba', keys: 'pizz', arp: 'kalimba', counter: 'clarinet', top: 'celesta', pad: true, low: 0.55 },
  }),
  village: song('village', {
    reverb: 0.34, level: 0.88,
    band: { lead: 'organ', lead2: 'clarinet', keys: 'pizz', arp: 'pizz', counter: 'marimba', top: 'celesta', shaker: true, swing: 0.08, low: 0.62 },
  }),
  field: song('field', {
    reverb: 0.38, level: 1.45,
    band: { lead: 'pizz', lead2: 'clarinet', keys: 'felt', arp: 'kalimba', counter: 'felt', top: 'celesta', low: 0.6 },
  }),
  cave: song('cave', {
    reverb: 0.52,
    band: { lead: 'kalimba', lead2: 'celesta', keys: 'pad', arp: 'marimba', counter: 'clarinet', top: 'celesta', low: 0.55 },
  }),
  snow: song('snow', {
    reverb: 0.5,
    band: { lead: 'celesta', lead2: 'felt', keys: 'felt', arp: 'kalimba', counter: 'clarinet', top: 'celesta', pad: true, low: 0.5 },
  }),
  garden: song('garden', {
    reverb: 0.36, level: 1.55,
    band: { lead: 'marimba', lead2: 'clarinet', keys: 'pizz', arp: 'pizz', counter: 'felt', top: 'celesta', wood: true, swing: 0.06, low: 0.62 },
  }),
});

/** For the meter and the tests only; the game decides which place gets which theme. */
export function themeForScene(scene) {
  return Object.keys(THEMES)[scene] ?? 'menu';
}
