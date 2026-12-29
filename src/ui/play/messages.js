/**
 * The play screen: buttons, the light bar and the cards. Dutch and English are
 * here, the other languages in the files beside this one. Pip's lines belong to
 * the coach. A colour is the light's name; some languages say "light" around it.
 */
import shared from 'pips-engine/ui/play/messages.js';
import { mergeMessages } from '../../i18n/index.js';
import asia from './messages-asia.js';
import middle from './messages-middle.js';
import west from './messages-west.js';

export default mergeMessages(shared, {
  nl: {
    level: 'Level {n}',
    go: 'Start',
    redo: 'Stapje vooruit',
    clear: 'Wissen',
    help: 'Vraag Pip',
    light: 'Licht voor deze lijn',
    together: 'Samen!',
    hooray: 'Hoera!',
    again: 'Nog eens',
    map: 'Nachtkaart',
    partDone: 'Dit stuk van de nacht straalt!',
    onward: 'Verder de nacht in',
    enough: 'Klaar voor nu',
    allDone: 'De hele nacht geeft licht!',
    color: { yellow: 'Geel', blue: 'Blauw', red: 'Rood', green: 'Groen' },
  },
  en: {
    level: 'Level {n}',
    go: 'Go',
    redo: 'Step forward',
    clear: 'Wipe',
    help: 'Ask Pip',
    light: 'Light for this line',
    together: 'Together!',
    hooray: 'Hooray!',
    again: 'Again',
    map: 'Night map',
    partDone: 'This part of the night glows!',
    onward: 'On through the night',
    enough: 'Done for now',
    allDone: 'The whole night is glowing!',
    color: { yellow: 'Yellow', blue: 'Blue', red: 'Red', green: 'Green' },
  },
  ...west,
  ...middle,
  ...asia,
});
