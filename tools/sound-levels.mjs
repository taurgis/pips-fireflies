/**
 * How loud the game sounds, measured on its own mix in Chromium by pips-engine's meter
 * (`pips-engine/sound/levels.mjs`), with this game's themes, effects and targets.
 *
 * Run: node tools/sound-levels.mjs   (ends with status 1 when a target is missed)
 *
 * - Loudness is K-weighted as in ITU-R BS.1770, in LUFS; 10 lower sounds about
 *   half as loud. The bed is the gated loudness of 24 s of music over 4 seeds,
 *   the punch is the loudest 0.1 s of an effect or a line of Pip.
 * - "Small" is the punch after a steep cut below 500 Hz, a rough stand-in for a
 *   phone speaker. Every effect has to get through it.
 * - Effects are pitched in the key of the place, so each is also measured in
 *   every theme, and the lanterns for every note of their tune.
 * - Figures say what is loud. Whether it sounds good, only an ear can tell.
 */
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { soundLevels } from 'pips-engine/sound/levels.mjs';
import { mean, punch, weigh } from 'pips-engine/sound/loudness.mjs';
import { THEMES } from '../src/audio/music/themes.js';

/** Punch in the first place, the garden. The rewards come first, then what tells something. */
const EFFECT_TARGETS = {
  solved: -17.5, map: -18, lit: -18.5, jar: -19, wake: -20, bump: -20, block: -23, late: -20, undo: -20, redo: -20, up: -21,
  paint: -22, ready: -22, leave: -22, empty: -23, button: -23, glow: -23, pick: -25, out: -28, tick: -33,
};
/** The notes of the lanterns may differ this much in punch within a place. */
const TUNE_SPREAD = 2.5;
const PIP_LINES = [
  { name: 'pip line', text: 'Teken een weg voor elk vuurvliegje.', mood: 'talk', target: -28 },
  { name: 'pip miss', text: 'Bijna! Blauw was er nog niet.', mood: 'oops', target: -22 },
];
/** What an effect is asked with when it is measured. */
const DETAIL = { lit: { nth: 4, of: 4 } };

const themes = Object.keys(THEMES);

/** The notes of the lanterns, one after the other, in every place. */
async function lanterns({ take, row, verdict, seeds }) {
  console.log('');
  row('lanterns', 'quietest', 'loudest', '');
  for (const theme of themes) {
    const punches = [];
    for (let nth = 1; nth <= 5; nth++) {
      const takes = [];
      for (const seed of seeds) takes.push(punch(weigh(await take({ seconds: 2.6, seed, theme, effect: 'lit', detail: { theme, nth, of: 5 } }))));
      punches.push(mean(takes));
    }
    const [low, high] = [Math.min(...punches), Math.max(...punches)];
    row(theme, low.toFixed(1), high.toFixed(1), verdict(high - low <= TUNE_SPREAD));
  }
}

const missed = await soundLevels({
  root: join(dirname(fileURLToPath(import.meta.url)), '..'),
  themes,
  effects: Object.entries(EFFECT_TARGETS).map(([name, target]) => ({ name, target, options: { effect: name, detail: DETAIL[name] } })),
  lines: PIP_LINES,
  more: lanterns,
  widths: [14, 9],
  // The theme an effect is played in when a take does not name one.
  first: 'garden',
});
process.exitCode = missed ? 1 : 0;
