/**
 * The update path in a real browser (pips-engine's test kit): a new version is
 * served while the game is open. It must not reload in plain sight or over a
 * level, and the progress and everything of the other Pip games on the same
 * origin stay.
 */
import { updateTests } from 'pips-engine/testing/browser/update.mjs';
import { exportSave } from '../../src/platform/store.js';

updateTests({
  folder: 'pips-fireflies',
  saveKey: 'pip-fireflies.v1',
  save: exportSave({ solved: [1], soundChosen: true, muted: true }),
  kept: { solved: [1] },
  others: {
    storage: { 'pip-wind-ups.v1': 'of Wind-Ups', 'pip-pocket-forts.v2': 'of Pocket Forts' },
    folders: ['pips-wind-ups', 'pips-pocket-forts'],
  },
});
