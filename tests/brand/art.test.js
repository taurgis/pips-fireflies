import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { BOXES, LAUNCH, withDrawings } from '../../tools/brand/art.mjs';
import { BOXES as ON_SCREENS } from '../../src/ui/base/brand.js';

const html = readFileSync(new URL('../../index.html', import.meta.url), 'utf8');
const inPublic = (file) => existsSync(new URL(`../../public/${file}`, import.meta.url));

test('index.html holds the drawings of tools/brand/art.mjs', () => {
  assert.equal(withDrawings(html), html, 'run `npm run images`');
});

test('the screens fill the same part of each drawing', () => {
  assert.deepEqual(ON_SCREENS, BOXES);
  for (const box of Object.values(BOXES)) assert.ok(html.includes(`viewBox="${box}"`), box);
});

test('every launch image and icon is there', () => {
  for (const { file } of LAUNCH) assert.ok(inPublic(file), file);
  for (const name of ['icon-192', 'icon-512', 'icon-maskable-192', 'icon-maskable-512', 'apple-touch-icon']) {
    assert.ok(inPublic(`icons/${name}.png`), name);
  }
});
