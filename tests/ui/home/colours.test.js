/** The night map takes the colours of a place from the style sheet of the start screen. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (name) => readFileSync(new URL(`../../../src/ui/home/${name}`, import.meta.url), 'utf8');

test('every place sets each colour that the start screen and the night map ask for', () => {
  const [home, map] = [read('home.css'), read('map.css')];
  const places = [...home.matchAll(/^\.home-at--(\w+) \{([^}]*)\}/gm)];
  assert.equal(places.length, 8);
  const asked = new Set([...`${home}${map}`.matchAll(/var\((--(?:low|far|near))\)/g)].map((found) => found[1]));
  for (const [, place, rules] of places) {
    for (const colour of asked) assert.match(rules, new RegExp(`${colour}:`), `${place} sets no ${colour}`);
  }
});
