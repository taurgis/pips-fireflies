/**
 * The start screen in a real browser: in all eight places the name stays easy
 * to read over the picture behind it, on a tablet and on a phone, and a tap on
 * Pip's part of the screen is heard.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { key, LANDSCAPE, PORTRAIT, serveGame, shot } from './game.mjs';
import { LEVELS } from '../../src/levels/index.js';

const game = serveGame();
/** The first level of each place. */
const FIRST = new Map();
for (const { id, place } of LEVELS) if (!FIRST.has(place)) FIRST.set(place, id);
/** Long enough for the place to be made and the fireflies to have flown in. */
const COME_IN_MS = 5000;

/** The lightest thing under the name, as contrast with its white letters. */
async function contrast(page) {
  // The letters away, and the stars the style sheet dots over the sky.
  await page.addStyleTag({ content: '.home-title, .home-title *, .home-land { visibility: hidden !important; }' });
  const box = await page.locator('.home-title .wordmark').boundingBox();
  const picture = await page.screenshot({ clip: box });
  return page.evaluate(async (data) => {
    const image = new Image();
    image.src = `data:image/png;base64,${data}`;
    await image.decode();
    const canvas = document.createElement('canvas');
    [canvas.width, canvas.height] = [image.width, image.height];
    const context = canvas.getContext('2d');
    context.drawImage(image, 0, 0);
    const { data: pixels } = context.getImageData(0, 0, canvas.width, canvas.height);
    const linear = (value) => (value / 255 <= 0.04045 ? value / 255 / 12.92 : ((value / 255 + 0.055) / 1.055) ** 2.4);
    let lightest = 0;
    for (let i = 0; i < pixels.length; i += 4) {
      lightest = Math.max(lightest, 0.2126 * linear(pixels[i]) + 0.7152 * linear(pixels[i + 1]) + 0.0722 * linear(pixels[i + 2]));
    }
    // #fffbf1, the letters of the name.
    return (0.964 + 0.05) / (lightest + 0.05);
  }, picture.toString('base64'));
}

for (const [place, first] of FIRST) {
  test(`${place}: the name is easy to read over the place`, { timeout: 120_000 }, async () => {
    for (const [screen, viewport] of [['tablet', LANDSCAPE], ['phone', PORTRAIT]]) {
      const solved = Array.from({ length: first - 1 }, (_, i) => i + 1);
      const { context, page, problems } = await game.open(viewport, { solved, quality: 'balanced' });
      await page.waitForSelector(key('play'));
      await page.waitForTimeout(COME_IN_MS);
      await shot(page, `start-${place}-${screen}`);
      // A tap beside the buttons, where Pip is.
      await page.locator('.home-stage').tap();
      await page.waitForTimeout(1500);
      const found = await contrast(page);
      assert.ok(found >= 4.5, `${screen}: ${found.toFixed(2)} to 1`);
      assert.deepEqual(problems, []);
      await context.close();
    }
  });
}

/** The strongest of red, green and blue in a small piece of the sky, between the buttons. */
async function skyLight(page) {
  const picture = await page.screenshot({ clip: { x: 300, y: 20, width: 24, height: 24 } });
  return page.evaluate(async (data) => {
    const image = new Image();
    image.src = `data:image/png;base64,${data}`;
    await image.decode();
    const canvas = document.createElement('canvas');
    [canvas.width, canvas.height] = [image.width, image.height];
    const context = canvas.getContext('2d');
    context.drawImage(image, 0, 0);
    const { data: pixels } = context.getImageData(0, 0, canvas.width, canvas.height);
    return Math.max(...pixels.filter((_, i) => i % 4 !== 3));
  }, picture.toString('base64'));
}

test('the sky is still there after the system took the picture away', { timeout: 120_000 }, async () => {
  const { context, page, problems } = await game.open(LANDSCAPE, { quality: 'balanced' });
  await page.waitForSelector(key('play'));
  await page.waitForTimeout(COME_IN_MS);
  assert.ok(await skyLight(page) > 40, 'a blue sky to begin with');
  await page.evaluate(async () => {
    const lose = document.querySelector('.home-canvas').getContext('webgl2').getExtension('WEBGL_lose_context');
    const wait = () => new Promise((done) => setTimeout(done, 700));
    lose.loseContext();
    await wait();
    lose.restoreContext();
    await wait();
  });
  await page.waitForTimeout(1500);
  await shot(page, 'start-sky-after');
  assert.ok(await skyLight(page) > 40, 'and it is not black now');
  assert.deepEqual(problems, []);
  await context.close();
});
