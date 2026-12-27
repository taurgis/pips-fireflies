/** What the buttons over the board are called, for switches and screen readers: where a thing is, what
 *  it is, and what a press did. Short, and with colons, so that no verb has to agree with a light. Dutch
 *  and English are here, the other languages in the files beside this one. */
import asia from './board-messages-asia.js';
import middle from './board-messages-middle.js';
import west from './board-messages-west.js';

export default {
  nl: {
    board: 'Speelveld', stop: '{where}: {what}', list: ', ',
    where: {
      topLeft: 'Linksboven', top: 'Boven', topRight: 'Rechtsboven', left: 'Links', middle: 'Midden', right: 'Rechts',
      bottomLeft: 'Linksonder', bottom: 'Onder', bottomRight: 'Rechtsonder',
    },
    light: { yellow: 'geel lichtje', blue: 'blauw lichtje', red: 'rood lichtje', green: 'groen lichtje' },
    noLine: 'nog geen lijn', line: 'lijn getekend', given: 'lijn ligt al klaar', asleep: 'slaapt',
    mirrors: 'spiegelt: {light}', round: 'vliegt altijd hetzelfde rondje', lamp: 'lantaarn voor {lights}',
    turn: 'nummer {n}', flower: 'bloem, maakt: {light}', nest: 'slapende egel',
    spot: 'Punt: kolom {col}, rij {row}', started: 'Gekozen: {light}. Kies een lantaarn of een punt.', done: 'Lijn klaar: {light}.',
    drawn: 'Lijn getekend: {light}.',
    short: 'De lijn haalt de lantaarn niet: {light}.', via: 'De lijn gaat tot hier: {light}.',
    first: 'Kies eerst een lichtje.', own: 'Dit lichtje teken je niet: {light}.',
  },
  en: {
    board: 'Play field', stop: '{where}: {what}', list: ', ',
    where: {
      topLeft: 'Upper left', top: 'Top', topRight: 'Upper right', left: 'Left', middle: 'Middle', right: 'Right',
      bottomLeft: 'Lower left', bottom: 'Bottom', bottomRight: 'Lower right',
    },
    light: { yellow: 'yellow light', blue: 'blue light', red: 'red light', green: 'green light' },
    noLine: 'no line yet', line: 'line drawn', given: 'line already there', asleep: 'asleep',
    mirrors: 'mirrors: {light}', round: 'always flies the same round', lamp: 'lantern for {lights}',
    turn: 'number {n}', flower: 'flower, makes: {light}', nest: 'sleeping hedgehog',
    spot: 'Point: column {col}, row {row}', started: 'Chosen: {light}. Choose a lantern or a point.', done: 'Line finished: {light}.',
    drawn: 'Line drawn: {light}.',
    short: 'The line does not reach the lantern: {light}.', via: 'The line goes to here: {light}.',
    first: 'Choose a light first.', own: 'You do not draw this one: {light}.',
  },
  ...west,
  ...middle,
  ...asia,
};
