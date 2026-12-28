/**
 * @file Pictures of the game itself: the ones a browser shows before it installs
 * the game (`screenshots` in the manifest, vite.config.js) and the strip in the
 * README. Builds the game and plays it in a browser, so they show it as it is.
 */
import { mkdirSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { picture, strip, withGame, writePicture } from 'pips-engine/brand/pictures.mjs';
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

/**
 * A picture of the game for a child that is at level `next`. The figures arrive, Pip
 * settles and the card is up.
 */
const take = (browser, url, { screen, next, go }) => picture(browser, url, {
  screen, go, saveKey: 'pip-fireflies.v1', settle: 6000,
  save: exportSave({ solved: LEVELS.filter((level) => level.id < next).map((level) => level.id), feats: ['flash', 'own'], soundChosen: true, muted: false, quality: 'high' }),
});

/** @param {string} root the folder of the game @returns {Promise<number>} pictures for the manifest */
export async function takeScreenshots(root) {
  const inPublic = join(root, 'public');
  await withGame(root, async (browser, url) => {
    rmSync(join(inPublic, 'screenshots'), { recursive: true, force: true });
    mkdirSync(join(inPublic, 'screenshots'));
    for (const shot of SHOTS) writePicture(join(inPublic, shot.file), await take(browser, url, shot));
    const pictures = [];
    for (const shot of STRIP) pictures.push(await take(browser, url, { screen: SMALL, ...shot }));
    await strip(browser, pictures, join(root, 'docs/pictures/screens.jpg'), '#1b2a4c');
  });
  return SHOTS.length;
}
