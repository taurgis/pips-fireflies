/**
 * @file Everything you hear: music, effects and Pip's voice, all made by code.
 * The sound itself is the engine's (`pips-engine/audio/sound.js`, which says when
 * it may sound and who goes first). Here is what is this game's own: the pieces
 * of its places (music/themes.js), its effects (effects.js) and the volumes it
 * starts with.
 */

import { createSound } from 'pips-engine/audio/sound.js';
import { THEMES, themeForScene } from './music/themes.js';
import { SOUNDS } from './effects.js';
import { DEFAULT_VOLUMES } from '../shared/settings.js';

/** A button, Step back or Step forward ends what Pip was about to say. */
const HUSHES = Object.freeze(['button', 'undo', 'redo']);

/**
 * @param {{ window?: any, document?: any, seed?: number, now?: () => number }} [env] injectable for
 *   tests; `now` is a clock in milliseconds that runs while the audio clock does not
 * @returns {import('../contracts-sound.js').Audio}
 */
export function createAudio(env = {}) {
  return createSound({
    themes: THEMES, themeForScene, sounds: SOUNDS, volumes: DEFAULT_VOLUMES, hushes: HUSHES, env,
  });
}
