import test from 'node:test';
import { LANDSCAPE, serveGame } from './game.mjs';
import { PART_ONE, playThrough } from './levels.mjs';

const game = serveGame();

test('on its side: levels 1 to 10 from start to finish', { timeout: 1_200_000 }, () => playThrough(game, { name: 'landscape', viewport: LANDSCAPE, levels: PART_ONE }));
