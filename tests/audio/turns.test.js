/** Taking turns: Pip waits for the effect that tells something, and the lanterns play one after the other. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { turnRules, turnsSetup } from 'pips-engine/testing/sound-rules.js';
import { createAudio } from '../../src/audio/index.js';
import { effectPlan } from '../../src/audio/effects.js';
import { THEMES } from '../../src/audio/music/themes.js';

turnRules({
  createAudio, effectPlan, themes: THEMES, effects: ['late', 'wake', 'solved', 'map', 'jar'], after: 'late', quiet: ['tick'],
  drops: { redo: (audio) => audio.sfx('redo') },
  lines: { short: 'Bijna! Blauw was er nog niet.', long: 'Hallo daar, kijk eens goed welk vuurvliegje er nog niet was!', read: 'Teken een weg.' },
});

const setup = () => turnsSetup(createAudio);
const start = (nodes) => Math.min(...nodes.map((node) => node.startTime));

test('two lanterns that light together play their notes one after the other', () => {
  const { audio, added } = setup();
  const first = added(() => audio.sfx('lit', { nth: 1, of: 3 }));
  const second = added(() => audio.sfx('lit', { nth: 2, of: 3 }));
  assert.ok(Math.abs(start(second) - start(first) - 0.1) < 1e-9);
});

test('the lantern answers the light that lit it, and the win comes after the last lantern', () => {
  const { audio, added } = setup();
  const glow = added(() => audio.sfx('glow', { side: 1 }));
  const lit = added(() => audio.sfx('lit', { nth: 1, of: 1 }));
  const solved = added(() => audio.sfx('solved'));
  assert.ok(start(lit) - start(glow) >= 0.1);
  assert.ok(start(solved) - start(lit) >= 0.3);
});

test('two halves of a lantern hang on their own notes; the same half is not struck again at once', () => {
  const { audio, ctx, added } = setup();
  const glow = (time, side) => added(() => {
    ctx.currentTime = time;
    audio.sfx('glow', { side });
  }).length;
  assert.ok(glow(1, 0) > 0);
  assert.ok(glow(1, 1) > 0);
  assert.equal(glow(1.3, 0), 0, 'it still hangs');
  assert.ok(glow(1.7, 0) > 0);
});
