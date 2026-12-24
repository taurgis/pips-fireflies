/**
 * @file The start screen: Pip with fireflies in the place the child is in, under
 * its sky, the name, one large Play button and the two small ones. The top row is
 * the same as in the other Pip games: the language, then sound and settings.
 * Until it is answered, the sound button asks about sound.
 */

import { getLocale, t } from '../../i18n/index.js';
import { LOCALES } from '../../i18n/locale-list.js';
import { wordmark } from '../base/brand.js';
import { el } from '../base/dom.js';
import { icon } from '../base/icons.js';
import { jarSign, mapSign, placeSign } from './art.js';
import { nextLevel } from '../../shared/campaign.js';
import { jarsBeside } from './progress.js';

/**
 * @param {Object} deps
 * @param {import('../../contracts.js').HomeCallbacks} deps.callbacks
 * @param {(name: 'map'|'jars') => void} deps.go
 */
export function createStart({ callbacks, go }) {
  const { levels, solved, feats, newest, updateReady } = callbacks.getState();
  // With every level solved, the night starts again at level 1.
  const next = nextLevel(solved, levels.length);
  const { place } = levels.find((level) => level.id === next);

  const play = el('button', {
    class: 'btn btn--primary home-play', 'data-key': 'play',
    onClick: () => callbacks.onPlay(next),
  }, [
    icon('play', 'home'),
    el('span', { class: 'home-play-text' }, [
      el('span', { text: t('home.play') }),
      el('span', { class: 'home-play-level' }, [placeSign(place), el('span', { text: t('home.level', { number: next }) })]),
    ]),
  ]);
  const small = (name, sign) => el('button', {
    class: `btn home-place home-place--${name}`, 'data-key': name, onClick: () => go(name),
  }, [sign, el('span', { text: t(`home.${name}`) })]);
  const places = { map: small('map', mapSign()), jars: small('jars', jarSign()) };

  // The language in its own name, so that it is found by someone who reads no other.
  const language = LOCALES.find((locale) => locale.id === getLocale())?.name ?? '';
  const globe = el('button', {
    class: 'btn home-lang', 'data-key': 'language',
    'aria-label': `${t('home.language')}: ${language}`, onClick: () => callbacks.onLanguage(),
  }, [icon('globe', 'home'), el('span', { class: 'home-lang-name', text: language })]);

  const sound = el('button', { class: 'btn home-sound', 'data-key': 'sound' });
  function syncSound() {
    const { muted, soundChosen } = callbacks.getState();
    const asking = !soundChosen;
    sound.classList.toggle('is-asking', asking);
    if (asking) {
      sound.removeAttribute('aria-pressed');
      sound.removeAttribute('aria-label');
      sound.replaceChildren(icon('soundOn', 'home'), el('span', { text: t('home.askSound') }));
    } else {
      // A switch keeps its name; the drawing and `aria-pressed` show how it stands.
      sound.setAttribute('aria-pressed', String(!muted));
      sound.setAttribute('aria-label', t('home.soundOn'));
      sound.replaceChildren(icon(muted ? 'soundOff' : 'soundOn', 'home'));
    }
  }
  sound.addEventListener('click', () => {
    const { muted, soundChosen } = callbacks.getState();
    // A tap on the question is a yes.
    const silent = soundChosen ? !muted : false;
    callbacks.onSound(silent);
    // A hello, so that the child hears that it works.
    if (!silent) callbacks.onSfx('button');
    syncSound();
  });
  syncSound();

  const settings = el('button', {
    class: 'btn home-settings', 'data-key': 'settings', 'aria-label': t('home.settings'), onClick: () => callbacks.onSettings(),
  }, [icon('settings', 'home')]);

  const actions = [play, el('div', { class: 'home-places' }, [places.map, places.jars])];
  if (updateReady) {
    actions.push(el('button', { class: 'btn btn--small home-update', 'data-key': 'update', onClick: () => callbacks.onUpdate() }, [
      icon('restart', 'home'), el('span', { text: t('home.update') }),
    ]));
  }

  const stage = el('div', { class: 'home-stage' });
  // The whole screen, behind all the rest: the canvas with Pip and his place.
  const whole = el('div', { class: 'home-open', 'aria-hidden': 'true' });
  const name = wordmark();
  const node = el('main', { class: `home home--start home-at--${place}` }, [
    el('div', { class: 'home-land', 'aria-hidden': 'true' }),
    whole,
    el('div', { class: 'home-top' }, [globe, el('div', { class: 'home-tools' }, [sound, settings])]),
    // The name is a drawing; its words are there for a screen reader.
    el('h1', { class: 'home-title', dir: 'ltr' }, [el('span', { class: 'brand-words', text: t('home.name') }), name]),
    stage,
    el('div', { class: 'home-actions' }, actions),
  ]);
  return {
    node,
    stage,
    open: whole,
    name,
    quality: callbacks.getState().quality,
    focus: { play, ...places },
    syncSound,
    /** Behind Pip and beside him: what `StageView.showPip` takes. */
    figures: /** @type {const} */ ([place, jarsBeside(feats, newest)]),
  };
}
