/** Every sound name: how long it lasts, how loud it gets, that it stays in key and keeps out of its own way. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { SOUND_NAMES, effectPlan, lanternNote } from '../../src/audio/effects.js';
import { planLength, playEffect } from 'pips-engine/audio/effects.js';
import { keyNote } from 'pips-engine/audio/steps.js';
import { THEMES } from '../../src/audio/music/themes.js';
import { SCALES, midiToFrequency, mulberry32 } from 'pips-engine/audio/music/theory.js';
import { harmonyTonic } from 'pips-engine/audio/music/composer.js';
import { SFX_BUS_GAIN, MASTER_GAIN, busGains, volumeGain } from 'pips-engine/audio/mixer.js';
import { DEFAULT_VOLUMES } from '../../src/shared/settings.js';
import { VoiceBudget } from 'pips-engine/audio/music/sequencer.js';
import { root } from '../helpers/files.mjs';
import { FakeContext } from 'pips-engine/testing/fake-audio.js';

/**
 * Longest audible time in seconds, and the range of the dry peak on the effects bus. How loud each
 * one sounds in the mix is measured by `tools/sound-levels.mjs`.
 */
const LIMITS = {
  pick: [0.4, 0.1, 0.22],
  ready: [0.75, 0.15, 0.27],
  empty: [0.35, 0.18, 0.32],
  leave: [0.75, 0.15, 0.3],
  glow: [1.2, 0.07, 0.14],
  lit: [0.8, 0.27, 0.55],
  out: [0.6, 0.05, 0.1],
  paint: [0.8, 0.1, 0.18],
  up: [1.1, 0.1, 0.2],
  wake: [1.1, 0.16, 0.29],
  bump: [0.9, 0.05, 0.4],
  block: [0.4, 0.05, 0.35],
  late: [0.6, 0.11, 0.19],
  solved: [1.8, 0.27, 0.5],
  map: [1.6, 0.23, 0.48],
  jar: [1.25, 0.19, 0.32],
  undo: [0.65, 0.2, 0.35],
  redo: [0.65, 0.2, 0.35],
  button: [0.4, 0.14, 0.27],
  tick: [0.25, 0.01, 0.2],
};

const themes = Object.values(THEMES);
const colors = ['yellow', 'blue', 'red', 'green'];
/** The ways a sound can be asked for that change what it plays. */
function detailsFor(name) {
  if (name === 'lit') return [1, 2, 3, 4].map((nth) => ({ nth, of: 4 }));
  if (name === 'glow' || name === 'out') return [0, 1, 2].map((side) => ({ side }));
  if (name === 'pick' || name === 'paint') return colors.map((color) => ({ color }));
  return [{}];
}
const plan = (name, theme, detail, seed = 7) => effectPlan(name, theme, mulberry32(seed), detail);

function measure(name, theme, detail = {}) {
  const ctx = new FakeContext();
  playEffect(ctx, ctx.destination, plan(name, theme, detail), 0);
  return ctx.measure();
}

test('the sound names are those of the contract, and each has limits here', () => {
  const contract = readFileSync(join(root, 'src/contracts-sound.js'), 'utf8').match(/@typedef \{([^}]*)\} SoundName/)[1];
  assert.deepEqual([...SOUND_NAMES], contract.split('|').map((name) => name.replaceAll("'", '').trim()));
  assert.deepEqual(Object.keys(LIMITS).sort(), [...SOUND_NAMES].sort());
});

for (const [name, [seconds, low, high]] of Object.entries(LIMITS)) {
  test(`${name}: at most ${seconds} s, peak between ${low} and ${high}, in every theme`, () => {
    for (const theme of themes) {
      for (const detail of detailsFor(name)) {
        const what = `${theme.id} ${JSON.stringify(detail)}`;
        const heard = measure(name, theme, detail);
        assert.ok(heard.seconds > 0.03 && heard.seconds <= seconds, `${what}: ${heard.seconds.toFixed(2)} s`);
        assert.ok(heard.peak >= low && heard.peak <= high, `${what}: peak ${heard.peak.toFixed(3)}`);
        assert.ok(planLength(plan(name, theme, detail)) <= 2);
      }
    }
  });
}

test('at the default volumes no effect comes near clipping, and none is lost', () => {
  const gain = busGains(DEFAULT_VOLUMES);
  assert.equal(gain.sfx, SFX_BUS_GAIN * volumeGain(0.8));
  assert.equal(gain.master, MASTER_GAIN);
  for (const name of SOUND_NAMES) {
    const out = measure(name, THEMES.garden, detailsFor(name)[0]).peak * gain.sfx * gain.master;
    // The tick of a touch without an answer is meant to be hardly there.
    assert.ok(out > (name === 'tick' ? 0.005 : 0.02) && out < 0.35, `${name}: ${out.toFixed(3)}`);
  }
});

test('every note of every effect is in the key of the music', () => {
  for (const theme of themes) {
    const allowed = new Set(SCALES.pentatonic.map((s) => (harmonyTonic(theme) + s) % 12));
    for (const name of SOUND_NAMES) {
      for (const detail of detailsFor(name)) {
        for (const step of plan(name, theme, detail, 3).filter((s) => s.type === 'note' && s.midi)) {
          assert.ok(allowed.has(step.midi % 12), `${theme.id} ${name}: ${step.midi}`);
        }
      }
    }
  }
});

test('no two voices of an effect start on one pitch at the same moment', () => {
  for (const name of SOUND_NAMES) {
    for (const detail of detailsFor(name)) {
      const notes = plan(name, THEMES.menu, detail).filter((step) => step.type === 'note');
      for (const [i, one] of notes.entries()) {
        for (const other of notes.slice(i + 1)) {
          assert.ok(one.midi !== other.midi || Math.abs(one.at - other.at) >= 0.08, `${name}: ${one.midi} twice at ${one.at}`);
        }
      }
    }
  }
});

test('the lanterns play one tune that ends on the octave, whatever their number', () => {
  for (const theme of themes) {
    for (let of = 1; of <= 8; of++) {
      const tune = Array.from({ length: of }, (_, i) => plan('lit', theme, { nth: i + 1, of }));
      for (const [marimba, bell] of tune) assert.equal(bell.midi, marimba.midi + 12, 'the bell is an octave up, so the two never cancel');
      const notes = tune.map(([marimba]) => marimba.midi);
      assert.equal(notes.at(-1), keyNote(theme, 5, -1), `${theme.id} ${of}: ${notes}`);
      assert.ok(Math.max(...notes) === notes.at(-1), `${theme.id} ${of}: nothing above the octave`);
    }
  }
  assert.deepEqual([1, 2, 3, 4].map((nth) => lanternNote(nth, 4)), [0, 2, 3, 5]);
  assert.equal(lanternNote(0, 3), lanternNote(1, 3), 'a number outside the range stays inside the tune');
  assert.equal(lanternNote(9, 3), lanternNote(3, 3));
  assert.equal(lanternNote(), 5);
});

test('a note hangs in the lantern, on a pitch no answer uses, and sinks away if nobody comes', () => {
  for (const theme of themes) {
    const answers = new Set();
    for (let of = 1; of <= 6; of++) {
      for (let nth = 1; nth <= of; nth++) for (const step of plan('lit', theme, { nth, of })) answers.add(step.midi);
    }
    const hanging = [0, 1, 2].map((side) => {
      const [held] = plan('glow', theme, { side });
      assert.ok(planLength([held]) >= 1, 'it hangs for a second or more');
      assert.ok(!answers.has(held.midi), `${theme.id} side ${side}: ${held.midi}`);
      const [sink] = plan('out', theme, { side });
      assert.ok(Math.abs(sink.from - midiToFrequency(held.midi)) < 0.01, 'it sinks from the same note');
      assert.ok(sink.to < sink.from);
      return held.midi;
    });
    assert.equal(new Set(hanging).size, 3, 'the parts of a lantern do not share a note');
  }
});

test('a miss is answered with one soft note', () => {
  const steps = plan('late', THEMES.garden, {});
  assert.equal(steps.length, 1);
  assert.ok(measure('late', THEMES.garden).peak < measure('solved', THEMES.garden).peak / 2);
});

test('an unknown name makes no sound, and a flurry of effects stays bounded', () => {
  assert.deepEqual(effectPlan('nope', THEMES.menu, mulberry32(1)), []);
  assert.deepEqual(effectPlan('toString', THEMES.menu, mulberry32(1)), []);
  const ctx = new FakeContext();
  const budget = new VoiceBudget(4, 0);
  for (let i = 0; i < 20; i++) playEffect(ctx, ctx.destination, effectPlan('solved', THEMES.menu, mulberry32(i)), 0, budget);
  assert.ok(budget.denied > 0);
});
