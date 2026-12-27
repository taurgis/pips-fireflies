/**
 * The buttons over the board in the built game: they are named, a finger goes
 * through them, and Tab and Enter alone bring the first level of every idea to
 * its end. Where straight lines solve a level, the buttons draw them; where it
 * needs a bend, points carry the line round, and elsewhere Pip's help puts the
 * lines down. A finger draws by taps too, without dragging.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { LEVELS } from '../../src/levels/index.js';
import { arrived, key, quiet, serveGame, shot } from './game.mjs';
import { straightWays } from './straight.mjs';

const game = serveGame();
/** The smallest picture to draw: what the keys can do does not depend on the size. */
const PHONE = { width: 375, height: 667 };
const SLOW = { timeout: 90_000 };

/** The first level of every idea. */
const LESSONS = [...new Map(LEVELS.filter((level) => level.lesson).reverse().map((level) => [level.lesson.idea, level])).values()]
  .sort((a, b) => a.id - b.id);

/** Level 3 asks for a long way round, and Pip has no help for it yet: a point to draw by takes the
 *  yellow line far enough. */
const ROUND = { 3: [{ fly: 0, way: [{ at: [-3, -4.5] }, { lamp: 0 }] }, { fly: 1, way: [{ lamp: 0 }] }] };

/** On a fresh device into this level, as somebody who has solved all before it. */
async function into(level) {
  const solved = LEVELS.filter((each) => each.id < level.id).map((each) => each.id);
  const device = await game.open(PHONE, { solved, calm: true });
  await device.page.locator(key('play')).press('Enter');
  await arrived(device.page, level.id);
  await quiet(device.page);
  await device.page.waitForSelector('.board-button', SLOW);
  return device;
}

/** Tab until the focus is where `there` says. */
async function tabTo(page, there, what) {
  for (let tabs = 0; tabs < 120; tabs++) {
    if (await page.evaluate(there, what)) return;
    await page.keyboard.press('Tab');
  }
  assert.fail(`Tab does not reach ${JSON.stringify(what)}`);
}

/** Tab to the button over a light, a lantern or a point, and press it. */
async function press(page, what) {
  await quiet(page);
  await tabTo(page, (thing) => {
    const node = document.activeElement;
    if (!node?.classList.contains('board-button')) return false;
    const box = node.getBoundingClientRect();
    const at = window.__pip.screenOf(thing);
    return Math.hypot(box.x + box.width / 2 - at.x, box.y + box.height / 2 - at.y) < 6;
  }, what);
  await page.keyboard.press('Enter');
}

/** Tab to a button of the screen, and press it. */
async function pressKey(page, name) {
  await tabTo(page, (selector) => document.activeElement?.matches(selector), key(name));
  await page.keyboard.press('Enter');
  await page.waitForTimeout(400);
}

const said = (page) => page.locator('.board-status').textContent();
const hears = (page, words) => page.waitForFunction(
  (text) => new RegExp(text).test(document.querySelector('.board-status').textContent), words.source, SLOW,
);

test('the buttons are named, a finger goes through them, and a press is said', { timeout: 600_000 }, async () => {
  const { context, page, problems } = await into(LEVELS[0]);
  assert.equal(await page.locator('.board-buttons').getAttribute('aria-label'), 'Speelveld');
  const first = page.locator('.board-button').first();
  assert.match(await first.getAttribute('aria-label'), /lantaarn voor geel lichtje, blauw lichtje$/);
  const box = await first.boundingBox();
  assert.ok(box.width >= 24 && box.height >= 24);
  const under = await page.evaluate(({ x, y }) => document.elementFromPoint(x, y)?.id, { x: box.x + box.width / 2, y: box.y + box.height / 2 });
  assert.equal(under, 'scene', 'a finger lands on the board');

  await press(page, { lamp: 0 });
  await hears(page, /^Kies eerst een lichtje/);
  await press(page, { fly: 0 });
  await hears(page, /^Gekozen: geel lichtje/);
  assert.equal(await page.locator('.chosen-ring:visible').count(), 1);
  assert.ok((await page.locator('.board-button[aria-label^="Punt: kolom"]').count()) >= 25, 'points to draw by');
  await shot(page, 'board-button-begun');
  assert.ok((await said(page)).length);
  assert.deepEqual(problems, []);
  await context.close();
});

for (const level of LESSONS) {
  const ways = ROUND[level.id] ?? straightWays(level);
  test(`level ${level.id} (${level.lesson.idea}) ends with Tab and Enter alone`, { timeout: 600_000 }, async () => {
    const { context, page, problems } = await into(level);
    if (ways) {
      for (const { fly, way } of ways) {
        await press(page, { fly });
        for (const step of way) await press(page, 'flower' in step ? { at: level.flowers[step.flower].at } : step);
      }
    } else {
      for (let step = 0; step < 3; step++) await pressKey(page, 'help');
    }
    if (!level.lesson.auto) {
      await quiet(page);
      await pressKey(page, 'go');
    }
    await page.waitForSelector('.play-card', SLOW);
    // No button stays over a solved board.
    await page.waitForSelector('.board-button', { state: 'detached' });
    assert.deepEqual(problems, []);
    await context.close();
  });
}

test('a finger draws by taps: a light, then where her line goes', { timeout: 600_000 }, async () => {
  const { context, page, problems } = await into(LEVELS[2]);
  const tap = async (what) => {
    await quiet(page);
    const at = await page.evaluate((thing) => window.__pip.screenOf(thing), what);
    await page.touchscreen.tap(at.x, at.y);
    await page.waitForTimeout(600);
  };
  await tap({ at: [0, 3] });
  assert.equal(await page.locator('.chosen-ring:visible').count(), 0, 'beside everything: no light is chosen');
  for (const { fly, way } of ROUND[3]) {
    await tap({ fly });
    assert.equal(await page.locator('.chosen-ring:visible').count(), 1);
    for (const step of way) await tap(step);
    await shot(page, `tap-drawn-${fly}`);
  }
  await quiet(page);
  await page.locator(key('go')).tap();
  await page.waitForSelector('.play-card', SLOW);
  assert.equal(await page.locator('.chosen-ring:visible').count(), 0);
  assert.deepEqual(problems, []);
  await context.close();
});
