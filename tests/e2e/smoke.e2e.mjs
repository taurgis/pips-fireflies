/**
 * The built game in a real browser: the level is drawn with a finger and solved,
 * and the game starts again without a network. Package D1 makes this the test of
 * the first ten levels. Buttons are found by their `data-key`.
 * Set PIP_SHOTS to a folder to get a picture of each step.
 */
import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { preview } from 'vite';

const SHOTS = process.env.PIP_SHOTS;
let server;
let browser;
let url;

before(async () => {
  server = await preview({ preview: { port: 4174, strictPort: false } });
  url = server.resolvedUrls.local[0];
  browser = await chromium.launch({ executablePath: process.env.PIP_CHROMIUM || undefined });
});
after(async () => {
  await browser?.close();
  await server?.close();
});

/** A fresh device, with a record of anything that went wrong. */
async function openDevice(viewport) {
  const context = await browser.newContext({ viewport, hasTouch: true, locale: 'nl-NL' });
  await context.addInitScript(() => {
    window.__PIP_TEST__ = { attach: (api) => { window.__pip = api; } };
  });
  const page = await context.newPage();
  const problems = [];
  page.on('pageerror', (error) => problems.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error') problems.push(message.text());
  });
  page.on('request', (request) => {
    if (/^https?:/.test(request.url()) && new URL(request.url()).origin !== new URL(url).origin) {
      problems.push(`request to another host: ${request.url()}`);
    }
  });
  await page.goto(url);
  await page.waitForFunction(() => window.__pip);
  return { context, page, problems };
}

const shot = (page, name) => (SHOTS ? page.screenshot({ path: `${SHOTS}/${name}.png` }) : null);

/** Draw from a light to a lantern, as a finger would. */
async function draw(page, fly, lamp) {
  const [from, to] = await page.evaluate(([i, k]) => [window.__pip.screenOf({ fly: i }), window.__pip.screenOf({ lamp: k })], [fly, lamp]);
  const under = await page.evaluate(({ x, y }) => document.elementFromPoint(x, y)?.id, from);
  assert.equal(under, 'scene', `light ${fly} is covered or off the screen`);
  await page.mouse.move(from.x, from.y);
  await page.mouse.down();
  await page.mouse.move(to.x, to.y, { steps: 20 });
  await page.mouse.up();
}

for (const [name, viewport] of Object.entries({ portrait: { width: 375, height: 667 }, landscape: { width: 1024, height: 768 } })) {
  test(`${name}: the level is drawn, flown and solved`, { timeout: 60_000 }, async () => {
    const { context, page, problems } = await openDevice(viewport);
    await shot(page, `${name}-start`);
    await page.click('[data-key="play"]');
    await page.waitForSelector('[data-key="go"]');
    assert.ok(await page.isDisabled('[data-key="go"]'));
    await draw(page, 0, 0);
    await draw(page, 1, 0);
    await shot(page, `${name}-drawn`);
    await page.click('[data-key="go"]');
    await page.waitForSelector('[data-key="next"]', { timeout: 30_000 });
    await shot(page, `${name}-solved`);
    await page.click('[data-key="home"]');
    await page.waitForSelector('[data-key="play"]');
    assert.deepEqual(problems, []);
    await context.close();
  });
}

test('after one visit the game starts without a network', { timeout: 60_000 }, async () => {
  const { context, page, problems } = await openDevice({ width: 375, height: 667 });
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => true));
  await context.setOffline(true);
  await page.reload();
  await page.waitForFunction(() => window.__pip);
  await page.click('[data-key="play"]');
  await page.waitForSelector('[data-key="go"]');
  assert.deepEqual(problems, []);
  await context.close();
});
