/**
 * @file The screens before a level: start, night map and light jars. The screens
 * and the way back are pips-engine's; what is on them is here.
 */

import './home.css';
import 'pips-engine/ui/update/update.css';
import { createHome as createScreens } from 'pips-engine/ui/home/index.js';
import { registerMessages } from '../../i18n/index.js';
import { createJarShelf } from './jars.js';
import { createMap } from './map.js';
import messages from './messages.js';
import { createStart } from './start.js';

registerMessages('home', messages);

/** @typedef {'start'|'map'|'jars'} ScreenName */

/**
 * @param {HTMLElement} root
 * @param {import('../../contracts.js').HomeCallbacks} callbacks
 */
export function createHome(root, callbacks) {
  return createScreens(root, callbacks, { start: createStart, map: createMap, more: { name: 'jars', create: createJarShelf }, backSound: false });
}
