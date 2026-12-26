/**
 * The play screen: buttons, the light bar and the cards. Dutch and English are
 * here, the other languages in the files beside this one. Pip's lines belong to
 * the coach. A colour is the light's name; some languages say "light" around it.
 */
import asia from './messages-asia.js';
import middle from './messages-middle.js';
import west from './messages-west.js';

export default {
  nl: {
    home: 'Naar het begin',
    level: 'Level {n}',
    go: 'Start',
    undo: 'Stapje terug',
    redo: 'Stapje vooruit',
    clear: 'Wissen',
    help: 'Vraag Pip',
    readAloud: 'Lees voor',
    soundOn: 'Geluid aan',
    light: 'Licht voor deze lijn',
    together: 'Samen!',
    hooray: 'Hoera!',
    next: 'Volgende',
    again: 'Nog eens',
    map: 'Nachtkaart',
    partDone: 'Dit stuk van de nacht straalt!',
    onward: 'Verder de nacht in',
    enough: 'Klaar voor nu',
    allDone: 'De hele nacht geeft licht!',
    tired: 'Pip is moe. Even rusten.',
    restBreak: 'Even rekken en wat water drinken!',
    lastOne: 'Nog deze, dan rusten we.',
    color: { yellow: 'Geel', blue: 'Blauw', red: 'Rood', green: 'Groen' },
  },
  en: {
    home: 'To the start',
    level: 'Level {n}',
    go: 'Go',
    undo: 'Step back',
    redo: 'Step forward',
    clear: 'Wipe',
    help: 'Ask Pip',
    readAloud: 'Read to me',
    soundOn: 'Sound on',
    light: 'Light for this line',
    together: 'Together!',
    hooray: 'Hooray!',
    next: 'Next',
    again: 'Again',
    map: 'Night map',
    partDone: 'This part of the night glows!',
    onward: 'On through the night',
    enough: 'Done for now',
    allDone: 'The whole night is glowing!',
    tired: 'Pip is tired. Rest now.',
    restBreak: 'Stretch and drink some water!',
    lastOne: 'This one, then we rest.',
    color: { yellow: 'Yellow', blue: 'Blue', red: 'Red', green: 'Green' },
  },
  ...west,
  ...middle,
  ...asia,
};
