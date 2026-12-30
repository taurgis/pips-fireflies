/** Which fields of this game two tabs lay together. How they are laid together is tested in pips-engine. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { mergeSaves } from '../../src/app/merge-saves.js';

const playToday = (levels) => ({ day: '2026-12-22', seconds: 0, bonus: 0, levels, sinceBreak: 0 });
const save = (patch = {}) => ({ solved: [], feats: [], help: {}, muted: true, playToday: playToday(0), ...patch });

test('both tabs add to the levels, the moments, the help counts and today', () => {
  const base = save({ solved: [3], feats: ['shortest'], help: { together: 1 }, playToday: playToday(1) });
  const ours = save({ solved: [3, 5], feats: ['shortest', 'own'], help: { together: 2 }, playToday: playToday(2) });
  const theirs = save({ solved: [3, 4], feats: ['shortest', 'crowd'], help: { together: 1, order: 1 }, playToday: playToday(3) });
  const merged = mergeSaves(base, ours, theirs);
  assert.deepEqual(merged.solved, [3, 4, 5]);
  assert.deepEqual(merged.feats, ['shortest', 'crowd', 'own']);
  assert.deepEqual(merged.help, { together: 2, order: 1 });
  assert.equal(merged.playToday.levels, 4);
});

test('both tabs add to the days before today', () => {
  const base = save({ playLog: { '2026-12-20': [300, 1] } });
  const ours = save({ playLog: { '2026-12-20': [300, 1], '2026-12-21': [600, 2] } });
  const theirs = save({ playLog: { '2026-12-20': [300, 1], '2026-12-19': [120, 0] } });
  assert.deepEqual(mergeSaves(base, ours, theirs).playLog, { '2026-12-19': [120, 0], '2026-12-20': [300, 1], '2026-12-21': [600, 2] });
});
