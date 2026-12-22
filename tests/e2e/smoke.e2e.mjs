/** The built game starts, and after one visit it starts again without a network. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { arrived, draw, key, PORTRAIT, serveGame, shot, solved } from './game.mjs';
import { LEVELS } from '../../src/levels/index.js';

const game = serveGame();

test('after one visit the game starts and a level is solved without a network', { timeout: 120_000 }, async () => {
  const { context, page, problems } = await game.open(PORTRAIT);
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => true));
  await context.setOffline(true);
  await page.reload();
  await page.waitForFunction(() => window.__pip);
  await page.click(key('play'));
  await arrived(page, 1);
  await draw(page, 0, LEVELS[0].plan[0]);
  await page.waitForSelector(key('next'), { timeout: 60_000 });
  await shot(page, 'offline-solved');
  assert.deepEqual(await solved(page), [1]);
  assert.deepEqual(problems, []);
  await context.close();
});
