/**
 * From every part after the first: its show, its peak and its feast, each solved
 * by drawing, from the save of a child that got that far (docs/level-plan.md
 * section 5). Every level is solved the same way in every-level.hand.mjs.
 */
import test from 'node:test';
import { LEVELS } from '../../src/levels/index.js';
import { PORTRAIT, serveGame } from './game.mjs';
import { playThrough } from './levels.mjs';

const game = serveGame();
const run = (name, levels) => playThrough(game, { name, viewport: PORTRAIT, levels });

// Level 11 is also what a save with the first part solved goes on at.
for (const level of LEVELS.slice(10).filter(({ role }) => ['show', 'peak', 'feast'].includes(role))) {
  test(`level ${level.id}, the ${level.role} of its part`, { timeout: 600_000 }, () => run(`${level.role}-${level.id}`, [level]));
}

test('from the garden to the pond: level 20, then level 21', { timeout: 600_000 }, () => run('to-the-pond', LEVELS.slice(19, 21)));
