/**
 * @file A tap on a button is answered with one soft sound, on every screen.
 *
 * Left out, so that no tap gives two: the buttons that have a sound of their own
 * (Go, Step back, Step forward, Wipe, the switches for sound), the ones that read aloud, and
 * the sum for grown-ups, which stays quiet as a whole. With the sound off
 * `audio/` plays nothing.
 */

import { watchButtons as watch } from 'pips-engine/app/button-sound.js';

/** `data-key` of the buttons this leaves alone. */
const OWN_SOUND = ['go', 'undo', 'redo', 'clear', 'sound', 'unmute', 'read-aloud'];

/**
 * @param {Pick<Document, 'addEventListener'>} page
 * @param {() => void} onPress
 */
export const watchButtons = (page, onPress) => watch(page, onPress, { own: OWN_SOUND });
