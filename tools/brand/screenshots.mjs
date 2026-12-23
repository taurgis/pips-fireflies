/**
 * @file Pictures of the game itself: the ones a browser shows before it installs
 * the game (`screenshots` in the manifest, vite.config.js) and the strip in the
 * README. Builds the game and plays it in a browser, so they show it as it is.
 */
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { chromium } from 'playwright';
import { build, preview } from 'vite';
import { LEVELS } from '../../src/levels/index.js';
import { exportSave } from '../../src/platform/store.js';
import { arrived, draw, key } from '../../tests/e2e/game.mjs';

const UPRIGHT = { viewport: { width: 432, height: 768 }, deviceScaleFactor: 2.5 };
const WIDE = { viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1.5 };
/** The README shows its five side by side, so they are small. */
const SMALL = { viewport: { width: 375, height: 667 }, deviceScaleFactor: 2 };

const openMap = (page) => page.click(key('map'));

/** Play, and a line for every light that a finger draws, as the level's plan says. */
const drawn = (id) => async (page) => {
  const level = LEVELS[id - 1];
  await page.click(key('play'));
  await arrived(page, id);
  for (const [fly, points] of level.plan.entries()) {
    const own = level.flies[fly];
    if (!own.given && !own.route && own.mirrors === undefined) await draw(page, fly, points);
  }
};

/** The same, and then the lights arrive. */
const lit = (id) => async (page) => {
  await drawn(id)(page);
  await page.click(key('go'));
  await page.waitForSelector(key('next'), { timeout: 90_000 });
};

/** `next`: everything before this level is solved, so that Play opens it. */
const SHOTS = [
  { file: 'screenshots/level-upright.jpg', screen: UPRIGHT, next: 146, go: drawn(146) },
  { file: 'screenshots/start-upright.jpg', screen: UPRIGHT, next: 66 },
  { file: 'screenshots/level-wide.jpg', screen: WIDE, next: 36, go: drawn(36) },
  { file: 'screenshots/map-wide.jpg', screen: WIDE, next: 156, go: openMap },
];
const STRIP = [
  { next: 66 },
  { next: 36, go: drawn(36) },
  { next: 146, go: lit(146) },
  { next: 186, go: drawn(186) },
  { next: 156, go: openMap },
];

/** @returns {Promise<Buffer>} a picture of the game for a child that is at level `next` */
async function take(browser, url, { screen, next, go }) {
  const context = await browser.newContext({ ...screen, hasTouch: true, locale: 'en-GB' });
  const solved = LEVELS.filter((level) => level.id < next).map((level) => level.id);
  await context.addInitScript((text) => {
    window.__PIP_TEST__ = { attach: (api) => { window.__pip = api; } };
    window.localStorage.setItem('pip-fireflies.v1', text);
  }, exportSave({ solved, feats: ['flash', 'own'], soundChosen: true, muted: false, quality: 'high' }));
  const page = await context.newPage();
  await page.goto(url);
  await page.waitForFunction(() => window.__pip);
  await go?.(page);
  // The figures arrive, Pip settles and the card is up.
  await page.waitForTimeout(6000);
  const picture = await page.screenshot({ type: 'jpeg', quality: 85 });
  await context.close();
  return picture;
}

/** Five phone screens in one picture. */
async function strip(browser, pictures, file) {
  const width = 300;
  const page = await browser.newPage({ viewport: { width: pictures.length * (width + 16) + 16, height: 100 } });
  const images = pictures.map((picture) => `<img style="width:100%;border-radius:14px" src="data:image/jpeg;base64,${picture.toString('base64')}">`);
  await page.setContent(`<body style="margin:16px;background:#1b2a4c;display:grid;grid-template-columns:repeat(${pictures.length},${width}px);gap:16px">${images.join('')}</body>`);
  await page.screenshot({ path: file, type: 'jpeg', quality: 82, fullPage: true });
  await page.close();
}

/** @param {string} root the folder of the game */
export async function takeScreenshots(root) {
  await build({ root, logLevel: 'warn' });
  const server = await preview({ root, preview: { port: 4178, strictPort: false } });
  const url = server.resolvedUrls.local[0];
  const browser = await chromium.launch();
  const inPublic = join(root, 'public');
  rmSync(join(inPublic, 'screenshots'), { recursive: true, force: true });
  mkdirSync(join(inPublic, 'screenshots'));
  try {
    for (const shot of SHOTS) writeFileSync(join(inPublic, shot.file), await take(browser, url, shot));
    const pictures = [];
    for (const shot of STRIP) pictures.push(await take(browser, url, { screen: SMALL, ...shot }));
    const file = join(root, 'docs/pictures/screens.jpg');
    mkdirSync(dirname(file), { recursive: true });
    await strip(browser, pictures, file);
  } finally {
    await browser.close();
    await server.close();
  }
  return SHOTS.length;
}
