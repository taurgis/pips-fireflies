import test from 'node:test';
import { PORTRAIT, serveGame } from './game.mjs';
import { PART_ONE, playThrough } from './levels.mjs';

const game = serveGame();

test('upright: levels 1 to 10 from start to finish', { timeout: 1_200_000 }, () => playThrough(game, { name: 'portrait', viewport: PORTRAIT, levels: PART_ONE }));
