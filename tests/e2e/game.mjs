/**
 * What the browser tests share: the built game on a fresh device, a save that
 * is prepared, and a finger. Buttons are found by their `data-key`. Set
 * PIP_SHOTS to a folder to get a picture of the steps that ask for one, and
 * PIP_CHROMIUM to use a browser that is there already.
 */
import { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { preview } from 'vite';
import { exportSave } from '../../src/platform/store.js';

const SHOTS = process.env.PIP_SHOTS;
export const PORTRAIT = { width: 375, height: 667 };
export const LANDSCAPE = { width: 1024, height: 768 };

/**
 * The device says that its screen is a tablet's, also after the window changes size
 * (Playwright then makes the screen as large as the window). A low, wide window of this
 * screen is a tablet with the browser's bars; a phone on its side waits (turn.e2e.mjs).
 *
 * @param {import('playwright').BrowserContext} context
 */
export const onATablet = (context) => context.addInitScript(() => {
  Object.defineProperty(window.screen, 'width', { get: () => 768 });
  Object.defineProperty(window.screen, 'height', { get: () => 1024 });
});

/** The server and the browser for the tests of one file. */
export function serveGame() {
  const game = { url: '', open: null };
  let server;
  let browser;

  before(async () => {
    server = await preview({ preview: { port: 4174, strictPort: false } });
    game.url = server.resolvedUrls.local[0];
    browser = await chromium.launch({ executablePath: process.env.PIP_CHROMIUM || undefined });
  });
  after(async () => {
    await browser?.close();
    await server?.close();
  });

  /**
   * A fresh device, with a record of anything that went wrong.
   * @param {{ width: number, height: number }} viewport @param {object} [save] what it kept from before
   * @param {import('playwright').BrowserContextOptions} [options]
   */
  game.open = async (viewport, save, options) => {
    const context = await browser.newContext({ viewport, hasTouch: true, locale: 'nl-NL', ...options });
    if (viewport.width > viewport.height && viewport.height < 600) await onATablet(context);
    await context.addInitScript((text) => {
      window.__PIP_TEST__ = { attach: (api) => { window.__pip = api; } };
      // Only the first time: a reload has to find what the game stored itself.
      if (text && !window.localStorage.getItem('pip-fireflies.v1')) window.localStorage.setItem('pip-fireflies.v1', text);
    }, save ? exportSave({ soundChosen: true, muted: true, ...save }) : null);
    const page = await context.newPage();
    const problems = [];
    page.on('pageerror', (error) => problems.push(error.message));
    page.on('console', (message) => {
      if (message.type() === 'error') problems.push(message.text());
    });
    page.on('request', (request) => {
      if (/^https?:/.test(request.url()) && new URL(request.url()).origin !== new URL(game.url).origin) {
        problems.push(`request to another host: ${request.url()}`);
      }
    });
    await page.goto(game.url);
    await page.waitForFunction(() => window.__pip);
    return { context, page, problems };
  };
  return game;
}

export const shot = (page, name) => (SHOTS ? page.screenshot({ path: `${SHOTS}/${name}.png` }) : null);

export const key = (name) => `[data-key="${name}"]`;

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
