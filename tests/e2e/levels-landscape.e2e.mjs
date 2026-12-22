import test from 'node:test';
import { LANDSCAPE, serveGame } from './game.mjs';
import { playThrough } from './levels.mjs';

const game = serveGame();

test('on its side: levels 1 to 10 from start to finish', { timeout: 600_000 }, () => playThrough(game, 'landscape', LANDSCAPE));
