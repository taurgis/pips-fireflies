/** The cards over the start screen reach the game; the cards themselves are pips-engine's. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { setLocale } from '../../../src/i18n/index.js';
import { createPrompts } from '../../../src/ui/prompts/index.js';
import { installDom } from 'pips-engine/testing/fake-dom.js';

function setUp() {
  const document = installDom();
  setLocale('en');
  const seen = { read: [], layers: [] };
  const prompts = createPrompts({
    onReadAloud: (text) => seen.read.push(text),
    canReadAloud: () => true,
    onLayer(kind) {
      seen.layers.push(kind);
      return () => seen.layers.splice(seen.layers.lastIndexOf(kind), 1);
    },
  });
  const all = () => [...document.body.walk()];
  const find = (key) => all().find((node) => node.getAttribute('data-key') === key) ?? null;
  return { prompts, seen, find };
}

test('the tired card reads itself and leads to a grown-up, not to the level', () => {
  const ui = setUp();
  let asked = 0;
  ui.prompts.tired({ onMoreTime: () => { asked += 1; } });
  assert.equal(ui.find('rest-play'), null);
  ui.find('read-aloud').click();
  assert.deepEqual(ui.seen.read, ['Pip is tired. Rest now.']);
  ui.find('more-time').click();
  assert.equal(asked, 1);
  assert.deepEqual(ui.seen.layers, []);
});

