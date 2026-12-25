/**
 * What has to fit on the smallest screens: nothing may lie over a button that a
 * child needs, or over a light, and what is needed to go on stays in view.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { FEATS } from '../../src/core/feats.js';
import { key, serveGame } from './game.mjs';

const game = serveGame();

/** How many of nine points on an element a finger would reach. */
const reachable = (page, selector) => page.evaluate((css) => {
  const node = document.querySelector(css);
  const box = node.getBoundingClientRect();
  let free = 0;
  for (const fx of [0.15, 0.5, 0.85]) {
    for (const fy of [0.15, 0.5, 0.85]) {
      const at = document.elementFromPoint(box.left + box.width * fx, box.top + box.height * fy);
      if (at && node.contains(at)) free += 1;
    }
  }
  return free;
}, selector);

/** Whether every element of a kind is wholly on the screen. */
const inView = (page, selector) => page.evaluate((css) => [...document.querySelectorAll(css)].every((node) => {
  const box = node.getBoundingClientRect();
  return box.top >= -0.5 && box.left >= -0.5 && box.bottom <= window.innerHeight + 0.5 && box.right <= window.innerWidth + 0.5;
}), selector);

const SMALL = [[568, 320], [375, 553], [320, 454], [360, 560], [568, 232], [320, 568], [667, 331], [375, 600], [375, 667]];

test('the light jars fit on every small screen, and Back stays free', { timeout: 300_000 }, async () => {
  for (const [width, height] of SMALL) {
    for (const count of [1, 3, FEATS.length]) {
      const { context, page, problems } = await game.open({ width, height }, { solved: [1, 2, 3], feats: FEATS.slice(0, count) });
      await page.click(key('jars'));
      await page.waitForTimeout(300);
      const at = `${count} jars at ${width}x${height}`;
      assert.equal(await reachable(page, key('back')), 9, `Back, ${at}`);
      assert.ok(await inView(page, '.home-jar'), at);
      assert.equal(await page.locator('.home-jar').count(), count, at);
      for (const feat of FEATS.slice(0, count)) assert.equal(await reachable(page, key(`jar-${feat}`)), 9, `${feat}, ${at}`);
      // The jar is drawn in its stand, so that has to keep a size.
      const stand = await page.locator('.home-stand').first().boundingBox();
      assert.ok(stand.height >= 24, `the stand is ${stand.height} px high, ${at}`);
      assert.deepEqual(problems, []);
      await context.close();
    }
  }
});
