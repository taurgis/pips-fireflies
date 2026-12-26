/**
 * A page that the device drops in the background comes back: the half-played level is still there,
 * with its lines and its steps back.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { LEVELS } from '../../src/levels/index.js';
import { arrived, draw, key, quiet, serveGame } from './game.mjs';

const game = serveGame();
const PHONE = { width: 375, height: 667 };
const SOLVED = [1, 2, 3, 4, 5, 6, 7];

const halfway = (page) => page.evaluate(() => JSON.parse(window.localStorage.getItem('pip-fireflies.v1')).data.halfway);

async function reload(page) {
  await page.reload();
  await page.waitForFunction(() => window.__pip);
  await page.click(key('play'));
}

test('a reload keeps the level: Play goes on where it was, with Step back', { timeout: 180_000 }, async () => {
  const { context, page, problems } = await game.open(PHONE, { solved: SOLVED });
  await page.click(key('play'));
  await arrived(page, 8);
  await quiet(page);
  const [fly, points] = [...LEVELS[7].plan.entries()].find(([, plan]) => plan.length);
  await draw(page, fly, points);
  const before = await halfway(page);
  assert.equal(before.level, 8);

  await reload(page);
  await arrived(page, 8);
  assert.equal(await page.locator(key('undo')).isEnabled(), true);
  assert.deepEqual(await halfway(page), before);
  await page.click(key('undo'));
  assert.equal(await page.locator(key('undo')).isEnabled(), false);
  await reload(page);
  await arrived(page, 8);
  assert.equal(await page.locator(key('undo')).isEnabled(), false);
  assert.deepEqual(problems, []);
  await context.close();
});

test('a kept level that does not fit starts fresh, and a solved one keeps nothing', { timeout: 180_000 }, async () => {
  const broken = { level: 8, of: '00000000', lines: [[0, 0, 100, 100]], now: [0, -1], steps: [], helped: 0, attempts: 0, seen: {} };
  const { context, page, problems } = await game.open(PHONE, { solved: SOLVED });
  // The export that prepares a save leaves this field out, so it is written by the page itself.
  await page.evaluate(async (kept) => {
    const stored = JSON.parse(window.localStorage.getItem('pip-fireflies.v1'));
    const data = { ...stored.data, halfway: kept };
    let hash = 0x811c9dc5;
    for (const char of `pips-fireflies:${JSON.stringify(data)}`) hash = Math.imul(hash ^ char.charCodeAt(0), 0x01000193);
    window.localStorage.setItem('pip-fireflies.v1', JSON.stringify({ ...stored, data, checksum: (hash >>> 0).toString(16).padStart(8, '0') }));
  }, broken);
  await reload(page);
  await arrived(page, 8);
  await quiet(page);
  assert.equal(await page.locator(key('undo')).isEnabled(), false);
  for (const [fly, points] of LEVELS[7].plan.entries()) if (points.length) await draw(page, fly, points);
  await page.click(key('go'));
  await page.waitForSelector(key('next'), { timeout: 60_000 });
  assert.equal(await halfway(page), null);
  assert.deepEqual(problems, []);
  await context.close();
});

