/**
 * From every part after the first: its show, its peak and its feast, each solved
 * by drawing, from the save of a child that got that far (docs/level-plan.md
 * section 5). Every level is solved the same way in every-level.hand.mjs.
 *
 * One file of tests per five parts: the workflow shares the files out over
 * several runners.
 */
import test from 'node:test';
import { LEVELS } from '../../src/levels/index.js';
import { LEVELS_PER_PART, partOf } from '../../src/shared/campaign.js';
import { PORTRAIT, serveGame } from './game.mjs';
import { playThrough } from './levels.mjs';

/** @param {number} first @param {number} last the parts, both counted */
export function playParts(first, last) {
  const game = serveGame();
  const run = (name, levels) => playThrough(game, { name, viewport: PORTRAIT, levels });

  for (const level of LEVELS.filter((each) => partOf(each.id) >= first && partOf(each.id) <= last)) {
    if (!['show', 'peak', 'feast'].includes(level.role)) continue;
    test(`level ${level.id}, the ${level.role} of its part`, { timeout: 600_000 }, () => run(`${level.role}-${level.id}`, [level]));
  }

  // Where one part goes over into another place: the last level before it, then its first.
  for (let part = first; part <= last; part++) {
    const at = (part - 1) * LEVELS_PER_PART;
    const pair = LEVELS.slice(at - 1, at + 1);
    if (pair.length < 2 || pair[0].place === pair[1].place) continue;
    test(`from the ${pair[0].place} to the ${pair[1].place}: level ${at}, then level ${at + 1}`, { timeout: 600_000 }, () => run(`to-the-${pair[1].place}`, pair));
  }
}
