/** A row of levels from start to finish, each one drawn as its plan says. */
import assert from 'node:assert/strict';
import { LEVELS } from '../../src/levels/index.js';
import { arrived, busy, draw, key, quiet, shot, solved } from './game.mjs';

/** The first part: what a child meets first, played by every run of the browser tests. */
export const PART_ONE = LEVELS.slice(0, 10);

/**
 * Solve the level on the screen as its plan says, up to its card.
 * @param {import('playwright').Page} page @param {(typeof LEVELS)[number]} level @param {string} name for the pictures
 */
export async function solveLevel(page, level, name) {
  if (level.lesson?.demo) {
    // Pip tries first.
    await busy(page);
    await shot(page, `${name}-${level.id}-pip-tries`);
    await quiet(page);
  }
  await shot(page, `${name}-${level.id}`);
  for (const [fly, points] of level.plan.entries()) {
    // A given line is there, and after his own try all but one of Pip's lines fit already,
    // unless he took them away again.
    if (level.flies[fly].given || level.flies[fly].route || level.flies[fly].mirrors !== undefined) continue;
    if (level.lesson?.demo && !level.lesson.demo.wipe && level.lesson.demo.redo !== fly) continue;
    await draw(page, fly, points);
  }
  await shot(page, `${name}-${level.id}-drawn`);
  if (!level.lesson?.auto) await page.click(key('go'));
  // The card of a level has Next; the end of a part asks whether to go on.
  await page.waitForSelector(level.id % 10 === 0 ? key('enough') : key('next'), { timeout: 90_000 });
  await shot(page, `${name}-${level.id}-solved`);
}

/**
 * Press Play on the device as it is kept and solve these levels one after the other.
 *
 * @param {ReturnType<typeof import('./game.mjs').serveGame>} game
 * @param {{ name: string, viewport: { width: number, height: number }, levels: typeof LEVELS }} run
 */
export async function playThrough(game, { name, viewport, levels }) {
  // Everything before the first of them is solved, as a child that got this far has it.
  const before = LEVELS.filter((level) => level.id < levels[0].id).map((level) => level.id);
  const { context, page, problems } = await game.open(viewport, before.length ? { solved: before } : undefined);
  await shot(page, `${name}-start`);
  await page.click(key('play'));
  for (const level of levels) {
    await arrived(page, level.id);
    await solveLevel(page, level, name);
    assert.ok((await solved(page)).includes(level.id), `level ${level.id} is solved`);
    if (level !== levels[levels.length - 1]) await page.click(key('next'));
  }
  assert.deepEqual(await solved(page), [...before, ...levels.map((level) => level.id)]);
  assert.deepEqual(problems, []);
  await context.close();
}
