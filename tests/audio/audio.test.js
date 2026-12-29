/** `createAudio()`: nothing before the first tap, quiet when muted or hidden. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { createAudio } from '../../src/audio/index.js';
import { createReader } from 'pips-engine/audio/read-aloud.js';
import { fakeWindow } from 'pips-engine/testing/fake-audio.js';

function setup(options) {
  const win = fakeWindow(options);
  const doc = { hidden: false };
  const audio = createAudio({ window: win, document: doc, seed: 1 });
  const sounding = () => win.contexts[0]?.state === 'running' && win.intervals.size === 1;
  const sources = () => win.contexts[0]?.nodes.filter((node) => node.kind === 'osc' || node.kind === 'noise').length ?? 0;
  return { win, doc, audio, sounding, sources };
}

test('the first tap starts the music once, with the theme of the scene', () => {
  const { win, audio, sounding, sources } = setup();
  audio.scene('roofs');
  audio.unlock();
  audio.unlock();
  assert.equal(win.contexts.length, 1);
  assert.ok(sounding());
  assert.ok(sources() > 0, 'the first notes are scheduled');
});

test('effects play; the same one twice at once plays once, each lantern and colour plays', () => {
  const { audio, sources } = setup();
  audio.unlock();
  const added = (name, detail) => {
    const before = sources();
    audio.sfx(name, detail);
    return sources() - before;
  };
  const one = added('leave');
  assert.ok(one > 0);
  assert.equal(added('leave'), 0);
  const lantern = added('lit', { nth: 1, of: 3 });
  assert.equal(added('lit', { nth: 2, of: 3 }), lantern);
  assert.ok(added('pick', { color: 'yellow' }) > 0);
  assert.ok(added('pick', { color: 'blue' }) > 0);
  assert.equal(added('nope'), 0);
});

test('a finger on iOS: the context wakes on the end of a tap', () => {
  const { win, audio } = setup({ state: 'suspended' });
  audio.unlock(); // from pointerdown, which iOS does not accept
  const ctx = win.contexts[0];
  assert.equal(ctx.state, 'suspended');
  ctx.allowResume = true;
  win.fire('pointerup');
  assert.equal(ctx.state, 'running');
});

test('hiding the game stops a line that is being read', () => {
  const spoken = [];
  const synth = { getVoices: () => [{ name: 'Xander', lang: 'nl-NL', localService: true }], speak: (u) => spoken.push(u), cancel: () => spoken.push('cancel') };
  const reader = createReader({ getLocale: () => 'nl', isEnabled: () => true }, {
    synth, Utterance: class { constructor(text) { this.text = text; } }, setTimer: () => 1, clearTimer() {},
  });
  const { audio } = setup();
  audio.unlock();
  reader.speak('Teken een weg.');
  spoken.length = 0;
  audio.suspend();
  assert.deepEqual(spoken, ['cancel']);
});

test('muting stops a line that is being read', () => {
  let cancelled = 0;
  const synth = { getVoices: () => [{ name: 'Xander', lang: 'nl-NL', localService: true }], speak() {}, cancel: () => { cancelled += 1; } };
  const reader = createReader({ getLocale: () => 'nl', isEnabled: () => true }, {
    synth, Utterance: class { constructor(text) { this.text = text; } }, setTimer: () => 1, clearTimer() {},
  });
  const { audio } = setup();
  audio.unlock();
  reader.speak('Teken een weg.');
  cancelled = 0;
  audio.setMuted(true);
  assert.ok(cancelled > 0);
});
