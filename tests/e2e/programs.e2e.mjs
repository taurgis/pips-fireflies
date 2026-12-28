/**
 * No picture may wait for a new shader program while a child plays: making one
 * holds up the screen, on an old tablet for a visible moment. Play is tapped at
 * once, as a child does it. Counted is every program that the browser links for
 * the board after the level is on the screen and then draws with, up to and
 * behind its end card. What is only made ahead for the next level is not drawn
 * with yet. The quality is fixed: a step down, which a slow runner brings about
 * by itself, takes the shadows away and needs other programs.
 *
 * The test is pips-engine's test kit.
 */
import { programsTests } from 'pips-engine/testing/browser/programs.mjs';
import { LEVELS } from '../../src/levels/index.js';
import { arrived, key, PORTRAIT, serveGame } from './game.mjs';
import { solveLevel } from './levels.mjs';

const game = serveGame();

programsTests(game, {
  levels: LEVELS,
  ids: [1, 12, 60, 150],
  device: (before) => game.open(PORTRAIT, { quality: 'balanced', solved: before }),
  async enter(page, id) {
    await page.click(key('play'));
    await arrived(page, id);
  },
  play: (page, level) => solveLevel(page, level, 'programs'),
});
