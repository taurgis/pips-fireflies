/**
 * What fingers can do besides tapping one thing: two of them on two buttons, a
 * swipe over a long screen, and a page that is zoomed all the same. Chromium
 * only, with its mobile viewport: Safari's own pinch needs a real iPad.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { answerGate } from './gate.mjs';
import { pinch, swipeUp } from './fingers.mjs';
import { LEVELS } from '../../src/levels/index.js';
import { arrived, draw, key, quiet, serveGame } from './game.mjs';

const game = serveGame();

const PHONE = { width: 375, height: 667 };
/** The smallest iPhone in Safari: here the settings and the corner have to scroll. */
const SMALL = { width: 320, height: 454 };
const MOBILE = { isMobile: true };
const SAVE = { solved: [1, 2, 3, 4, 5], feats: ['first', 'again'] };

const scale = (page) => page.evaluate(() => Math.round(window.visualViewport.scale * 100) / 100);

/** The middle of an element, to put a finger on. */
const middle = async (page, selector) => {
  const box = await page.locator(selector).first().boundingBox();
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
};

/** Two fingers that land on two things and move apart. */
async function spreadOver(page, first, second) {
  await pinch(page, [await middle(page, first), await middle(page, second)], 2);
  await page.waitForTimeout(300);
}

test('two fingers on two buttons do not zoom the game', { timeout: 180_000 }, async () => {
  const { context, page, problems } = await game.open(PHONE, SAVE, MOBILE);

  await spreadOver(page, key('map'), key('jars'));
  assert.equal(await scale(page), 1, 'the start screen');
  await page.click(key('map'));
  await spreadOver(page, key('back'), '.home-stop');
  assert.equal(await scale(page), 1, 'the night map');
  await page.click('.home-stop >> nth=0');
  await spreadOver(page, key('level-1'), key('level-6'));
  assert.equal(await scale(page), 1, 'the levels of a part');
  await page.reload();
  await page.waitForFunction(() => window.__pip);
  await page.click(key('jars'));
  await spreadOver(page, key('jar-first'), key('jar-again'));
  assert.equal(await scale(page), 1, 'the jars');
  await page.click(key('back'));
  await page.click(key('settings'));
  await spreadOver(page, '.settings [data-key="sound"]', key('grownups'));
  assert.equal(await scale(page), 1, 'the settings');
  await page.keyboard.press('Escape');

  await page.click(key('play'));
  await arrived(page, 6);
  await spreadOver(page, key('undo'), key('go'));
  assert.equal(await scale(page), 1, 'the buttons of a level');
  await pinch(page, [{ x: 150, y: 300 }, { x: 220, y: 300 }], 3);
  assert.equal(await scale(page), 1, 'the board itself');

  assert.deepEqual(problems, []);
  await context.close();
});

test('a page that is zoomed all the same can be pinched back', { timeout: 180_000 }, async () => {
  const { context, page, problems } = await game.open(PHONE, SAVE, MOBILE);
  const cdp = await context.newCDPSession(page);
  const zoomIn = async () => {
    await cdp.send('Emulation.setPageScaleFactor', { pageScaleFactor: 2 });
    await page.waitForFunction(() => document.documentElement.hasAttribute('data-zoomed'));
  };
  const pinchBack = async () => {
    await pinch(page, [{ x: 10, y: 300 }, { x: 180, y: 300 }], 0.3);
    await page.waitForTimeout(300);
  };

  await zoomIn();
  await pinchBack();
  assert.equal(await scale(page), 1, 'on the start screen');

  await page.click(key('jars'));
  await zoomIn();
  await pinchBack();
  assert.equal(await scale(page), 1, 'on the jars');
  await page.click(key('back'));

  await page.click(key('play'));
  await arrived(page, 6);
  await zoomIn();
  await pinchBack();
  assert.equal(await scale(page), 1, 'on the board of a level');
  await page.waitForFunction(() => !document.documentElement.hasAttribute('data-zoomed'));

  assert.deepEqual(problems, []);
  await context.close();
});

test('the night map, settings and grown-ups still scroll; the corner and privacy page may zoom', { timeout: 180_000 }, async () => {
  const solved = Array.from({ length: 60 }, (_, i) => i + 1);
  const { context, page, problems } = await game.open(SMALL, { solved }, MOBILE);
  const swipe = async (at, by) => {
    await swipeUp(page, at, by);
    await page.waitForTimeout(400);
  };
  const scrolled = (selector) => page.evaluate((css) => document.querySelector(css).scrollTop, selector);

  await page.click(key('map'));
  const before = await scrolled('.home-night');
  await swipe({ x: 160, y: 150 }, -150);
  assert.ok(await scrolled('.home-night') < before, 'the night map scrolls under a finger');
  await page.click(key('back'));

  await page.click(key('settings'));
  await swipe({ x: 160, y: 360 }, 220);
  assert.ok(await scrolled('.settings-card') > 0, 'the settings scroll under a finger');

  await page.click(key('grownups'));
  await answerGate(page);
  await page.click('.settings-corner [role="tab"] >> nth=4');
  await swipe({ x: 160, y: 360 }, 220);
  assert.ok(await scrolled('.settings-card') > 0, 'the grown-ups corner scrolls under a finger');
  await pinch(page, [{ x: 100, y: 240 }, { x: 200, y: 240 }], 2);
  await page.waitForTimeout(300);
  assert.ok(await scale(page) > 1.2, 'a grown-up may zoom in the corner');

  await page.goto(new URL('privacy.html', game.url).href);
  await pinch(page, [{ x: 100, y: 240 }, { x: 200, y: 240 }], 2);
  await page.waitForTimeout(300);
  assert.ok(await scale(page) > 1.2, 'the privacy page zooms');

  assert.deepEqual(problems, []);
  await context.close();
});

test('a child who keeps tapping where Go was still sees the card', { timeout: 180_000 }, async () => {
  const { context, page, problems } = await game.open(PHONE, { solved: [1, 2, 3, 4, 5, 6] });
  await page.click(key('play'));
  await arrived(page, 7);
  await quiet(page);
  for (const [fly, points] of LEVELS[6].plan.entries()) await draw(page, fly, points);
  const go = await middle(page, key('go'));
  await page.touchscreen.tap(go.x, go.y);
  // On until well after the card has come.
  let seen = 0;
  for (let n = 0; n < 200 && seen < 4; n++) {
    await page.waitForTimeout(230);
    await page.touchscreen.tap(go.x, go.y);
    if (await page.locator(key('next')).count()) seen += 1;
    // Should a tap get through, the next level is there and the card is gone.
    assert.equal(await page.evaluate(() => window.__pip.level()), 7, 'still level 7');
  }
  assert.equal(seen, 4, 'the card came');
  // Once the finger rests, a tap counts at once.
  await page.waitForTimeout(600);
  await page.click(key('next'));
  await arrived(page, 8);
  assert.deepEqual(problems, []);
  await context.close();
});
