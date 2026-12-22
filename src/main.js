/** @file Wiring only: build every module and connect the screens. */
import './polyfills.js';

// public/unsupported.js sets the flag on a browser that cannot run the game.
if (!window.__PIP_UNSUPPORTED__) {
  document.getElementById('loading')?.classList.add('is-done');
}
