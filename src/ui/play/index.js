/**
 * @file The play screen: Home, the level and the light bar at the top; Step back,
 * Go and Wipe at the bottom; Pip as the button for help, his bubble, and the card
 * after a level. A button appears when it is first of use; a level that was
 * solved before shows them all. What Pip says is the coach's business
 * (`coach.js`): this file only shows it.
 */

import './play.css';
import './card.css';
import { localeDir, getLocale, registerMessages, t } from '../../i18n/index.js';
import { readSafe } from '../base/layout.js';
import { createCard } from './card.js';
import { jarWords } from './card-jar.js';
import { createCoach } from './coach.js';
import { createHud } from './hud.js';
import { readLine } from './line.js';
import messages from './messages.js';
import { bubbleSpot, cardSpot, pipButton, pipSpot, sideways } from './place.js';
import { createSettle } from 'pips-engine/ui/play/settle.js';
import { overlap, setSpot, wrapped } from './spots.js';
import 'pips-engine/ui/play/sound-offer.css';
import { createSoundOffer } from 'pips-engine/ui/play/sound-offer.js';
// Last, so that its rules win.
import 'pips-engine/ui/play/words.css';

registerMessages('play', messages);

/** The last level of the first part, whose heading says the game's secret. */
const FIRST_PART = 10;

/**
 * @param {import('../../contracts.js').Level} level
 * @param {boolean} isNew never solved before
 * @param {boolean} resumed it goes on where it was
 * @returns which buttons are on the screen (docs/onboarding.md section 2)
 */
export function buttonsFor(level, isNew, resumed) {
  return {
    // A level that flies by itself needs no Go, until lines can already be there.
    go: !isNew || resumed || !level.lesson?.auto,
    help: !isNew || level.id >= 4,
    history: !isNew || level.id >= 5,
  };
}

/**
 * @param {HTMLElement} root
 * @param {import('../../contracts.js').PlayCallbacks} callbacks
 * @param {{ coach?: typeof createCoach }} [parts] a test passes its own coach
 * @returns {import('../../contracts.js').PlayUi}
 */
export function createPlayUi(root, callbacks, { coach: makeCoach = createCoach } = {}) {
  const coach = makeCoach(callbacks);
  const settle = createSettle(document);
  /** @type {ReturnType<typeof createHud> | null} */
  let hud = null;
  /** @type {ReturnType<typeof createSoundOffer>} */
  let soundOffer;
  /** @type {{ node: HTMLElement, primary: HTMLElement } | null} */
  let card = null;
  /** @type {import('../../contracts.js').Level | null} */
  let level = null;
  /** @type {import('../../contracts.js').ScreenPoint | null} */
  let pip = null;
  let shows = { go: true, help: true, history: true };
  let ready = false;
  /** Level 2, the first with a Go: it comes when both lines are there (onboarding.md section 2). */
  let goToCome = false;
  let canUndo = false;
  let canRedo = false;
  let flying = false;
  let drawing = false;
  let held = false;
  /** A level is solved and its card is coming: the buttons are away. */
  let party = false;
  /** After a miss Go is quiet until a line has changed. */
  let missed = false;
  /** The line Pip last said aloud, so that he says it once. */
  let said = '';
  let text = '';
  /** What a camera or a rounded corner take, read when the screen is laid out. */
  let safe = { top: 0, right: 0, bottom: 0, left: 0 };

  const size = () => {
    const { clientWidth: width, clientHeight: height } = hud.node;
    return {
      width,
      height,
      sides: sideways(width, height),
      tablet: width >= 700 && height >= 600,
      leftHanded: callbacks.leftHanded(),
      safe,
    };
  };

  /** The top of the row of buttons under the board; the screen's edge where they stand aside.
   * `over`: what stands on that row as well. */
  const floor = ({ sides, height }, over = null) => {
    const { bar, node } = hud;
    if (sides || bar.hidden || bar.offsetHeight === 0) return height;
    const highest = over && !over.hidden && over.offsetHeight > 0 ? over : bar;
    return highest.getBoundingClientRect().top - node.getBoundingClientRect().top;
  };

  function placePip() {
    hud.help.hidden = !pip || Boolean(card) || party;
    if (!pip) return;
    const at = size();
    const lights = level.flies.map((_, fly) => callbacks.locate({ fly }));
    const spot = pipSpot({ ...at, pip, lights, floor: floor(at) });
    const { above, below } = pipButton(at.tablet);
    hud.help.style.left = `${spot.x}px`;
    hud.help.style.top = `${spot.y}px`;
    // Cut off at the top where a light lies (place.js).
    hud.help.style.marginTop = spot.cut ? `${spot.cut - above}px` : '';
    hud.help.style.height = spot.cut ? `${above + below - spot.cut}px` : '';
    Object.assign(hud.sign.style, spot.sign
      ? { left: `${spot.sign.left}px`, top: `${spot.sign.top}px`, bottom: 'auto' }
      : { left: '', top: '', bottom: '' });
  }

  function placeBubble() {
    const { bubble, light } = hud;
    if (!bubble.hidden) {
      const at = size();
      setSpot(bubble, bubbleSpot({
        ...at, pip, floor: floor(at, hud.redo), rtl: localeDir(getLocale()) === 'rtl',
        measure(maxWidth, stacked) {
          setSpot(bubble, { left: 0, right: null, top: 0, maxWidth, stacked });
          return bubble.offsetHeight;
        },
      }));
    }
    // The light bar would stick out from under the bubble: it makes way, as the line is read.
    if (light) light.node.style.visibility = !bubble.hidden && overlap(bubble, light.node) ? 'hidden' : '';
  }

  function placeCard() {
    if (!card) return;
    // The end of a part stands where the style sheet puts it.
    if (card.node.classList.contains('play-end')) return;
    const spot = cardSpot({ ...size(), pip, wraps: (tried) => {
      setSpot(card.node, tried);
      return wrapped(card.node);
    } });
    setSpot(card.node, spot);
  }

  /** The buttons and the bubble as things are now. */
  function render() {
    if (!hud) return;
    const { go, undo, redo, clear, help, sign, bubble, line, speaker, speakerOff, bar } = hud;
    const busy = flying;
    go.hidden = !shows.go || goToCome;
    // Not `disabled`: a tap on it while a light has no line still gets an answer.
    go.setAttribute('aria-disabled', String(busy || !ready));
    go.classList.toggle('is-glowing', ready && !busy && (coach.pulse === 'go' || !missed));
    undo.hidden = !shows.history;
    undo.disabled = !canUndo;
    // Only there when there is a step to go forward to.
    redo.hidden = !shows.history || !canRedo;
    clear.hidden = !shows.history;
    clear.disabled = busy || !canUndo;
    bar.hidden = Boolean(card) || party;
    help.disabled = busy;
    // Without help a tap on him says the line again, and only a voice makes that "Read to me".
    help.setAttribute('aria-label', t(shows.help || !callbacks.canReadAloud() ? 'play.help' : 'play.readAloud'));
    sign.hidden = !shows.help || party;
    sign.classList.toggle('is-glowing', coach.pulse === 'help');

    const next = card || party ? null : coach.line;
    const read = next ? readLine(next) : null;
    if (!read) said = '';
    // Held and drawn over, a line waits: it is neither seen nor heard.
    const visible = Boolean(read) && !held && !drawing;
    if (read && read.text !== text) {
      text = read.text;
      line.replaceChildren(...read.nodes());
    }
    bubble.hidden = !visible;
    if (visible && said !== read.text) {
      said = read.text;
      callbacks.onPipSay(read.text, next.mood ?? 'talk');
    }
    const readable = callbacks.canReadAloud();
    // The bubble is named "Read to me" only when it can read.
    if (readable) bubble.setAttribute('title', t('play.readAloud'));
    else bubble.removeAttribute('title');
    speaker.style.display = readable ? '' : 'none';
    // Sound off: the speaker stays, struck through, until a tap offers the sound.
    const offered = soundOffer.show(bubble, read?.text ?? '');
    speakerOff.style.display = !readable && callbacks.readingSilenced() && !offered ? '' : 'none';
    placePip();
    placeBubble();
  }

  function askPip() {
    // Help changes lines, so not while they fly, are drawn or are still arriving.
    if (!hud || card) return;
    // While Pip shows something a tap on him goes on, like a tap anywhere.
    if (callbacks.skip?.()) return;
    if (flying || drawing || held) return;
    const before = said;
    coach.askPip();
    render();
    // A new line is heard by itself; a tap that changes nothing still gets an answer.
    if (said !== before) return;
    if (said) callbacks.onPipSay(said, coach.line?.mood ?? 'talk');
    else callbacks.onPipSay(t('play.hooray'), 'cheer');
  }

  function tapBubble() {
    soundOffer.tap(said, coach.line?.mood ?? 'talk');
    render();
  }

  /** A change the child asked for: the light bar is full again, Go may stand out. */
  function change(run) {
    missed = false;
    hud?.light?.set(1);
    run();
    render();
  }

  function removeCard() {
    card?.node.remove();
    card = null;
  }

  function close() {
    removeCard();
    hud?.node.remove();
    hud = null;
    level = null;
    said = '';
    text = '';
    coach.stop();
  }

  return {
    start(next, resumed = false, isNew = false) {
      close();
      level = next;
      shows = buttonsFor(next, isNew, resumed);
      ready = false;
      goToCome = isNew && !resumed && next.id === 2;
      canUndo = false;
      canRedo = false;
      flying = false;
      drawing = false;
      held = false;
      party = false;
      missed = false;
      pip = null;
      soundOffer = createSoundOffer(callbacks);
      hud = createHud(next, {
        onHome: () => callbacks.onHome(),
        onGo() {
          if (flying) return;
          if (!ready) coach.notReady();
          // The game answers a tap too early as well: the light without a line pulses.
          callbacks.onGo();
          render();
        },
        onUndo: () => change(() => callbacks.onUndo()),
        onRedo: () => change(() => callbacks.onRedo()),
        onClear: () => change(() => callbacks.onClear()),
        onPip: askPip,
        onBubble: tapBubble,
      });
      hud.bubble.append(soundOffer.node);
      hud.node.classList.toggle('play--left', callbacks.leftHanded());
      root.append(hud.node);
      safe = readSafe();
      coach.start(next, { resumed, isNew, canHelp: shows.help });
      render();
      // After the first drawing: Go has said by then whether it is ready.
      settle.guard(hud.node);
      settle.wait([hud.go, hud.undo, hud.redo, hud.clear, hud.help, hud.bubble]);
    },
    sync(state) {
      if (!hud) return;
      // A change after the card means the level is being played again.
      removeCard();
      ready = state.ready;
      goToCome &&= !ready;
      canUndo = state.canUndo;
      canRedo = state.canRedo;
      coach.sync(state);
      render();
    },
    drawing(state) {
      if (!hud) return;
      drawing = Boolean(state);
      if (state) {
        missed = false;
        if (state.spent !== null) hud.light?.set(1 - state.spent, state.color);
      }
      coach.drawing(state);
      render();
    },
    blocked(fly, other) {
      if (!hud) return;
      coach.blocked(fly, other);
      render();
    },
    flying(on) {
      flying = on;
      if (!hud) return;
      coach.flying(on);
      render();
    },
    missed(miss, attempts) {
      if (!hud) return;
      missed = true;
      flying = false;
      // The same words as last time are said again: it is a new miss.
      said = '';
      coach.missed(miss, attempts);
      render();
    },
    partying(on) {
      party = on;
      if (hud) render();
    },
    solved(result) {
      if (!hud) return;
      removeCard();
      flying = false;
      party = false;
      const extra = coach.solved(result);
      const jar = result.earned && 'feat' in result.earned ? jarWords(result.earned.feat) : null;
      const words = jar ?? {
        title: t(extra.title ?? (level.id <= FIRST_PART ? 'play.together' : 'play.hooray')),
        line: extra.line ? readLine(extra.line) : null,
      };
      // More time changes what the card holds, so it has to find its place again.
      const made = createCard(result, words, callbacks, (primary) => {
        if (card !== made) return;
        placeCard();
        primary.focus();
      });
      card = made;
      render();
      hud.node.append(made.node);
      settle.wait(made.node.querySelectorAll('button'), { card: true });
      placeCard();
      made.primary.focus();
      if (result.rest === 'limit') callbacks.onPipSay(t('play.tired'), 'tired');
      else if (words.line) callbacks.onPipSay(words.line.text, jar ? 'cheer' : extra.line.mood ?? 'cheer');
      else callbacks.onPipSay(words.title, 'cheer');
    },
    pipSays(key, mood) {
      if (!hud) return;
      coach.say(key, mood);
      render();
    },
    pipSaysAfter(key, mood) {
      // It shows at the next frame that has room for it (`update`).
      if (hud) coach.sayAfter(key, mood);
    },
    pipAt(point) {
      pip = point;
      if (!hud) return;
      hud.node.classList.toggle('play--left', callbacks.leftHanded());
      safe = readSafe();
      placePip();
      placeBubble();
      placeCard();
    },
    hold(next) {
      held = next;
      if (!hud) return;
      coach.hold(next);
      render();
    },
    covers() {
      if (!card) return null;
      const { clientWidth, clientHeight } = hud.node;
      // The card of a level stands beside the board. The end of a part asks for room, and so does
      // a card with words about resting on an upright screen: it is higher than the others.
      const rests = card.node.classList.contains('play-card--rest') && clientHeight > clientWidth;
      if (!rests && !card.node.classList.contains('play-end')) return null;
      // Without the pop: offsets do not change while the card scales up.
      const { offsetLeft, offsetTop, offsetWidth } = card.node;
      const middle = clientWidth / 2;
      if (offsetLeft > middle) return { right: clientWidth - offsetLeft };
      if (offsetLeft + offsetWidth < middle) return { left: offsetLeft + offsetWidth };
      return { bottom: clientHeight - offsetTop };
    },
    update(dt) {
      if (hud && coach.update(dt)) render();
    },
    close,
  };
}
