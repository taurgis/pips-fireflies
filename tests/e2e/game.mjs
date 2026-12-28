/**
 * What the browser tests share: the built game on a fresh device and a finger.
 * The server, the device and the fake tablet are pips-engine's test kit; how a
 * level is played is this game's. Set PIP_SHOTS to a folder to get a picture of
 * the steps that ask for one, and PIP_CHROMIUM to use a browser that is there
 * already.
 */
import assert from 'node:assert/strict';
import { key, serveGame as serve } from 'pips-engine/testing/browser/game.mjs';
import { exportSave } from '../../src/platform/store.js';

export { key, LANDSCAPE, onATablet, PORTRAIT, shot } from 'pips-engine/testing/browser/game.mjs';

/** The server and the browser for the tests of one file. */
export const serveGame = () => serve({ saveKey: 'pip-fireflies.v1', exportSave });

/** The numbers of the levels that are solved, as the game stored them. */
export const solved = (page) => page.evaluate(() => JSON.parse(window.localStorage.getItem('pip-fireflies.v1')).data.solved);

/** Where a point of the board is on the screen. */
const onScreen = (page, point, near) => page.evaluate(([[x, z], from]) => {
  const p = { ...from };
  for (let n = 0; n < 12; n++) {
    const [ax, az] = window.__pip.ground(p.x, p.y);
    const [bx, bz] = window.__pip.ground(p.x + 1, p.y);
    const [cx, cz] = window.__pip.ground(p.x, p.y + 1);
    const det = (bx - ax) * (cz - az) - (cx - ax) * (bz - az);
    p.x += ((x - ax) * (cz - az) - (cx - ax) * (z - az)) / det;
    p.y += ((bx - ax) * (z - az) - (x - ax) * (bz - az)) / det;
  }
  return p;
}, [point, near]);

/**
 * Draw from a light through these points of the board, as a finger would.
 * @param {import('playwright').Page} page @param {number} fly @param {[number, number][]} points
 */
export async function draw(page, fly, points) {
  const from = await page.evaluate((i) => window.__pip.screenOf({ fly: i }), fly);
  const under = await page.evaluate(({ x, y }) => document.elementFromPoint(x, y)?.id, from);
  assert.equal(under, 'scene', `light ${fly} is covered or off the screen`);
  await page.mouse.move(from.x, from.y);
  await page.mouse.down();
  let at = from;
  for (const point of points) {
    at = await onScreen(page, point, at);
    await page.mouse.move(at.x, at.y, { steps: 14 });
  }
  await page.mouse.up();
}

/** Wait until the level is on the screen, the wave has left it and its figures are in. */
export async function arrived(page, level) {
  await page.waitForFunction((id) => window.__pip.level() === id && !document.querySelector('.pip-wave:is(.is-in, .is-out)'),
    level, { timeout: 60_000 });
  await page.waitForTimeout(600);
}

/** Wait until the lights are home and Pip has said his words. */
export const quiet = (page) => page.waitForFunction(() => !window.__pip.busy(), null, { timeout: 60_000 });

/** Wait until something is on its way: a flight, Pip's try or a held picture. */
export const busy = (page) => page.waitForFunction(() => window.__pip.busy());
