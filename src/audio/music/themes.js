// The pieces of the game: one for the start screens and one for each place; the
// beach borrows the pond. Pure, frozen data.
//
// Every theme fixes a key, a harmony scale (major, which holds the major
// pentatonic, so no melody or effect note ever clashes), a calm tempo, the
// instruments and how loud each layer is. Each has a written tune (tunes.js).
// There is no drum: this is music to think by.

import { TUNES } from './tunes.js';
import { LAYERS } from 'pips-engine/audio/music/composer.js';

const deepFreeze = (value) => {
  if (value && typeof value === 'object') {
    Object.freeze(value);
    for (const child of Object.values(value)) deepFreeze(child);
  }
  return value;
};

/**
 * A theme with a written tune (tunes.js). `band` says which instrument does what;
 * `low` is the weight of the bass; `level` turns the whole theme up or down.
 */
const song = (id, { band, level = 1, reverb, home }) => {
  const { tonic, bpm, beats, chords, tune } = TUNES[id];
  const layers = Object.fromEntries(LAYERS.map((name) => [name, level]));
  return { id, tonic, bpm, harmony: 'major', reverb, home, swing: (band.swing ?? 0) * 2, layers, song: { beats, chords, tune, band } };
};

export const THEMES = deepFreeze({
  // The start screen: celesta over felt piano, a brush.
  menu: song('menu', {
    reverb: 0.42, level: 1.876,
    band: { lead: 'celesta', lead2: 'kalimba', keys: 'felt', arp: 'kalimba', counter: 'clarinet', top: 'celesta', shaker: true, swing: 0.03, low: 0.62 },
  }),
  forest: song('forest', {
    reverb: 0.36, level: 0.907,
    band: { lead: 'clarinet', lead2: 'marimba', keys: 'pizz', arp: 'marimba', counter: 'felt', top: 'celesta', wood: true, swing: 0.08, low: 0.62 },
  }),
  pond: song('pond', {
    reverb: 0.48, level: 0.679,
    band: { lead: 'flute', lead2: 'kalimba', keys: 'pizz', arp: 'kalimba', counter: 'clarinet', top: 'celesta', pad: true, low: 0.55 },
  }),
  village: song('village', {
    reverb: 0.34, level: 0.976,
    band: { lead: 'organ', lead2: 'clarinet', keys: 'pizz', arp: 'pizz', counter: 'marimba', top: 'celesta', shaker: true, swing: 0.08, low: 0.62 },
  }),
  field: song('field', {
    reverb: 0.38, level: 2.165,
    band: { lead: 'pizz', lead2: 'clarinet', keys: 'felt', arp: 'kalimba', counter: 'felt', top: 'celesta', low: 0.6 },
  }),
  cave: song('cave', {
    reverb: 0.52, level: 1.285,
    band: { lead: 'kalimba', lead2: 'celesta', keys: 'pad', arp: 'marimba', counter: 'clarinet', top: 'celesta', low: 0.55 },
  }),
  snow: song('snow', {
    reverb: 0.5, level: 1.353,
    band: { lead: 'celesta', lead2: 'felt', keys: 'felt', arp: 'kalimba', counter: 'clarinet', top: 'celesta', pad: true, low: 0.5 },
  }),
  garden: song('garden', {
    reverb: 0.36, level: 1.729,
    band: { lead: 'marimba', lead2: 'clarinet', keys: 'pizz', arp: 'pizz', counter: 'felt', top: 'celesta', wood: true, swing: 0.06, low: 0.62 },
  }),
});

/** The theme of each scene that is not named after its own; the beach has no tune yet. */
const BORROWED = Object.freeze({ beach: 'pond', roofs: 'village', clouds: 'field' });

/** The theme of a scene: 'menu' or a place of the night. */
export function themeForScene(scene) {
  const id = BORROWED[scene] ?? scene;
  return Object.prototype.hasOwnProperty.call(THEMES, id) ? id : 'menu';
}
