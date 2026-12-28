/**
 * Every live level, solved by drawing. It takes a quarter of an hour, so it is
 * not part of `npm run e2e`; start it by hand after `npm run build`:
 *
 *   node --import pips-engine/testing/register.mjs --test tests/e2e/every-level.hand.mjs
 *
 * PIP_FROM and PIP_TO choose the levels, PIP_SIDE=1 turns the screen on its side.
 */
import test from 'node:test';
import { LEVELS } from '../../src/levels/index.js';
import { LANDSCAPE, PORTRAIT, serveGame } from './game.mjs';
import { playThrough } from './levels.mjs';

const game = serveGame();
const from = Number(process.env.PIP_FROM) || 1;
const to = Math.min(Number(process.env.PIP_TO) || LEVELS.length, LEVELS.length);
const side = process.env.PIP_SIDE === '1';

// A part at a time: one that fails does not hide the parts after it.
for (let first = from; first <= to; first = Math.ceil(first / 10) * 10 + 1) {
  const levels = LEVELS.filter((level) => level.id >= first && level.id <= Math.min(Math.ceil(first / 10) * 10, to));
  test(`levels ${first} to ${levels[levels.length - 1].id}`, { timeout: 1_200_000 }, () => playThrough(game, {
    name: side ? 'side' : 'upright', viewport: side ? LANDSCAPE : PORTRAIT, levels,
  }));
}
