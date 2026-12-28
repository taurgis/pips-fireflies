/** The play screen on the fake page, with a record of everything it asks the game. */
import { setLocale } from '../../../src/i18n/index.js';
import { createPlayUi } from '../../../src/ui/play/index.js';
import { installBrowser } from 'pips-engine/testing/fake-browser.js';

/** What the fake page lacks: sizes, all nothing unless a test sets them. */
function addSizes(node) {
  const proto = Object.getPrototypeOf(node);
  if ('getBoundingClientRect' in proto) return;
  proto.getBoundingClientRect = function box() { return { top: this.offsetTop, left: 0, width: 0, height: 0 }; };
  for (const name of ['clientWidth', 'clientHeight', 'offsetHeight', 'offsetWidth', 'offsetLeft']) {
    Object.defineProperty(proto, name, { writable: true, configurable: true, value: 0 });
  }
}

export const level = (id = 7, extra = {}) => ({
  id, place: 'garden', w: 8, h: 10.4, rocks: [], lamps: [{ at: [0, 0], needs: ['yellow', 'blue'] }],
  flies: [{ at: [-2, 3], color: 'yellow' }, { at: [2, 3], color: 'blue' }],
  plan: [[], []], role: 'show', dots: 1, ...extra,
});

export const result = (extra = {}) => ({ isNew: true, last: false, rest: null, earned: null, other: null, ...extra });

/**
 * @param {{ read?: boolean, silenced?: boolean, leftHanded?: boolean,
 *   coach?: Parameters<typeof createPlayUi>[2]['coach'] }} [options]
 */
export function open({ read = false, silenced = false, leftHanded = false, coach } = {}) {
  const browser = installBrowser();
  addSizes(browser.document.body);
  setLocale('en');
  /** Every call to the game, as `[name, ...arguments]`. */
  const calls = [];
  const record = (name) => (...args) => { calls.push([name, ...args]); };
  let step = 0;
  const callbacks = {
    onGo: record('go'), onUndo: record('undo'), onRedo: record('redo'), onClear: record('clear'),
    onHelp() { calls.push(['help']); step = Math.min(3, step + 1); return step; },
    onNext: record('next'), onOther: record('other'), onAgain: record('again'),
    onHome: record('home'), onMap: record('map'), onMoreTime: record('moreTime'),
    known: () => 0, onKnown: record('known'),
    onReadAloud: record('read'), canReadAloud: () => read, readingSilenced: () => silenced,
    leftHanded: () => leftHanded, locate: () => ({ x: 0, y: 0 }), onPipSay: record('say'),
  };
  const ui = createPlayUi(browser.document.body, callbacks, coach ? { coach } : {});
  const all = () => [...browser.document.body.walk()];
  return {
    browser,
    ui,
    calls,
    /** @param {string} name the arguments of each call */
    called: (name) => calls.filter(([n]) => n === name).map(([, ...args]) => args),
    find: browser.find,
    byClass: browser.byClass,
    /** The words under a node, in order. */
    words: (node) => [node, ...node.walk()].map((child) => child.textContent).filter(Boolean).join(''),
    keys: () => all().map((node) => node.getAttribute('data-key')).filter(Boolean),
  };
}
