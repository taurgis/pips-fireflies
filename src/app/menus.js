/**
 * @file The screens around a level: the start screen, the settings and the cards
 * over them (pips-engine's `app/menus.js`).
 */

import { createMenus as createScreens } from 'pips-engine/app/menus.js';
import { levelLimits } from 'pips-engine/platform/play-limits.js';
import { crashReportsAvailable } from '../platform/crash-reports.js';
import { exportSave, importSave, resetProgress, storageWorks } from '../platform/store.js';
import { progressOf } from './progress.js';
import { createHome } from '../ui/home/index.js';
import { createPrompts } from '../ui/prompts/index.js';
import { createSettings } from '../ui/settings/index.js';

/** The screens as they are; a test passes its own, so that it needs no page. */
const SCREENS = { createHome, createPrompts, createSettings };

/** Built into the game by tools/privacy/: the page about what is kept and sent. */
const privacyPage = () => './privacy.html';

/**
 * @param {Object} deps
 * @param {HTMLElement} deps.root
 * @param {{ push(kind: string, onBack: () => void): () => void }} deps.back
 * @param {import('../contracts-sound.js').Reader} deps.reader
 * @param {ReturnType<typeof import('pips-engine/platform/shell.js').createInstall>} deps.install
 * @param {readonly import('../contracts.js').Level[]} deps.levels
 * @param {() => ReturnType<typeof import('./state.js').createState>} deps.state
 * @param {(levelId: number) => void} deps.onPlay
 * @param {(swap: () => void) => void} [deps.pass] makes the level behind the wave
 * @param {() => boolean} deps.playing a level is on the screen
 * @param {() => void} deps.onUpdate
 * @param {() => void} deps.onSettled the start screen is all there: heavy work may begin
 * @param {() => void} deps.onForget progress was reset or restored
 * @param {import('../contracts-sound.js').Audio['sfx']} deps.sfx
 * @param {(canvas: HTMLCanvasElement) => import('../contracts.js').StageView} deps.createStage
 * @param {typeof SCREENS} [deps.screens]
 */
export function createMenus({ root, screens = SCREENS, ...deps }) {
  return createScreens({
    ...deps,
    createPrompts: screens.createPrompts,
    createHome: (callbacks) => screens.createHome(root, callbacks),
    createSettings: (callbacks) => screens.createSettings(root, callbacks),
    limits: levelLimits,
    store: { exportSave, importSave, resetProgress, storageWorks },
    crashAvailable: crashReportsAvailable,
    privacyPage,
    more: { progress: () => progressOf(deps.state().save) },
    homeState: () => ({ evening: false }),
  });
}
