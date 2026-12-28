/**
 * @file The screens before a level: start, night map and light jars. The map and
 * the jars sit on the device's back button, which leads to the start screen.
 */

import './home.css';
import 'pips-engine/ui/update/update.css';
import { registerMessages, t } from '../../i18n/index.js';
import { isDialogOpen } from '../base/dialog.js';
import { el } from '../base/dom.js';
import { icon } from '../base/icons.js';
import { createJarShelf } from './jars.js';
import { createMap } from './map.js';
import messages from './messages.js';
import { createStageHost } from './stage.js';
import { createStart } from './start.js';

registerMessages('home', messages);

/** @typedef {'start'|'map'|'jars'} ScreenName */

/**
 * @param {HTMLElement} root
 * @param {import('../../contracts.js').HomeCallbacks} callbacks
 */
export function createHome(root, callbacks) {
  const stage = createStageHost(callbacks.createStage, callbacks.onSettled);
  let screen = null;
  /** @type {ScreenName|null} */
  let showing = null;
  let leaveLayer = null;

  function clear() {
    screen?.close?.();
    stage.stop();
    screen?.node.remove();
    screen = null;
    showing = null;
  }

  function leave() {
    leaveLayer?.();
    leaveLayer = null;
  }

  function backButton(from) {
    return el('button', {
      class: 'btn home-back', 'data-key': 'back', 'aria-label': t('home.back'),
      // A screen with a page of its own goes back to itself first.
      onClick: () => {
        if (!screen.back?.()) open('start', from);
      },
    }, [icon('back', 'home')]);
  }

  /** Pip in the canvas of the start screen, which is all of it: a tap on him makes him jump. */
  function showPip() {
    const { stage: area, open: whole, name, quality, figures } = screen;
    if (!stage.mount(whole, (view) => view.showPip(...figures), { room: area, name, quality })) return;
    area.onclick = () => {
      stage.dance();
      // The note of a firefly; with calm motion there is still this.
      callbacks.onSfx('pick');
    };
  }

  /** @param {ScreenName} [name] @param {ScreenName|null} [from] the screen that was left */
  function open(name = 'start', from = null) {
    clear();
    // A start screen that is only drawn again keeps what it has.
    if (name !== 'start') stage.leave();
    if (name === 'start') leave();
    else if (!leaveLayer) {
      leaveLayer = callbacks.onLayer(name, () => {
        leaveLayer = null;
        open('start', name);
      });
    }

    if (name === 'map') screen = createMap({ callbacks, back: backButton(name) });
    else if (name === 'jars') screen = createJarShelf({ callbacks, back: backButton(name), stage });
    else screen = createStart({ callbacks, go: open });
    root.append(screen.node);
    showing = name;

    let focus;
    if (name === 'start') {
      showPip();
      focus = screen.focus[from] ?? screen.focus.play;
    } else {
      focus = screen.draw();
      if (name === 'map') stage.none();
    }
    // Behind a dialog the focus stays where it is.
    if (!isDialogOpen()) focus.focus({ preventScroll: true });
  }

  return {
    open,
    /** Draw again, after a choice or a new save. Where the child is on the other screens stays. */
    refresh() {
      if (showing === 'start') open('start');
    },
    close() {
      leave();
      clear();
      stage.leave();
      stage.rest();
    },
  };
}
