/**
 * Fingers on the buttons: one that slides a little while it taps still means that button, and a
 * child who taps again while the screen is changing does not press what comes there.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { LEVELS } from '../../src/levels/index.js';
import { arrived, draw, key, quiet, serveGame } from './game.mjs';

const game = serveGame();
const PHONE = { width: 375, height: 667 };
const SOLVED = [1, 2, 3, 4, 5, 6, 7];

/** A finger that comes down on a button and slides so far before it lets go. */
async function slid(page, name, dx, dy = 0) {
  const box = await page.locator(key(name)).boundingBox();
  const from = { x: box.x + box.width / 2 - dx / 2, y: box.y + box.height / 2 - dy / 2 };
  const hand = await page.context().newCDPSession(page);
  const send = (type, at) => hand.send('Input.dispatchTouchEvent', { type, touchPoints: at ? [at] : [] });
  await send('touchStart', from);
  for (const part of [0.5, 1]) await send('touchMove', { x: from.x + dx * part, y: from.y + dy * part });
  await send('touchEnd');
  await page.waitForTimeout(600);
  await hand.detach();
}

test('a tap that slides a little still counts, one that slides off does not', { timeout: 180_000 }, async () => {
  const { context, page, problems } = await game.open({ width: 768, height: 1024 }, { solved: SOLVED }, { isMobile: true });
  await slid(page, 'play', 90);
  assert.equal(await page.locator(key('home')).count(), 0, 'slid far: nothing');
  await slid(page, 'play', 22);
  await arrived(page, 8);
  await quiet(page);
  const [fly, points] = [...LEVELS[7].plan.entries()].find(([, plan]) => plan.length);
  await draw(page, fly, points);
  const undo = () => page.locator(key('undo')).isEnabled();
  assert.equal(await undo(), true);
  await slid(page, 'undo', 0, 20);
  assert.equal(await undo(), false, 'the step was taken back');
  assert.deepEqual(problems, []);
  await context.close();
});

/** Three taps on the place of this button, as fast as a child's. The times are given with the
 *  touches and nothing is waited for, so that a slow runner sees the same hurried child. */
async function threeOn(page, name) {
  const box = await page.locator(key(name)).boundingBox();
  const at = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
  const hand = await page.context().newCDPSession(page);
  const start = Date.now() / 1000;
  await Promise.all([0, 0.09, 0.18].flatMap((after) => [
    hand.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [at], timestamp: start + after }),
    hand.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [], timestamp: start + after + 0.03 }),
  ]));
  await page.waitForTimeout(600);
  await hand.detach();
}

test('quick taps on Home open nothing on the start screen that follows', { timeout: 180_000 }, async () => {
  // On a phone the languages stand where Home was.
  const { context, page, problems } = await game.open(PHONE, { solved: SOLVED }, { isMobile: true });
  await page.click(key('play'));
  await arrived(page, 8);
  await threeOn(page, 'home');
  await page.waitForSelector(key('play'));
  assert.equal(await page.locator('.modal').count(), 0, 'a dialog came up');
  // A tap that is meant still counts.
  await page.touchscreen.tap(...Object.values(await page.locator(key('language')).boundingBox()
    .then((box) => ({ x: box.x + box.width / 2, y: box.y + box.height / 2 }))));
  await page.waitForSelector('.modal');
  assert.deepEqual(problems, []);
  await context.close();
});
