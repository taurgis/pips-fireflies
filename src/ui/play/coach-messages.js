/**
 * Pip's own lines: the common ones and those of levels 1 to 10 (docs/onboarding.md
 * sections 2, 4 and 5). Dutch leads. At most six words; after a miss (`ask`,
 * `miss`, `help`) at most twelve. `{yellow}` and its like fill in the name of a
 * light, with its shape beside it. Dutch and English are here, the other
 * languages in the files beside this one.
 */
import asia from './coach-messages-asia.js';
import middle from './coach-messages-middle.js';
import west from './coach-messages-west.js';

export default {
  nl: {
    demo: 'Kijk, Pip probeert het.',
    ask: 'Nu jij. Maak het beter!',
    level1: { say: 'Sleep {yellow} naar de lantaarn!', win: 'Dat is het geheim: samen aankomen.' },
    level2: { say: 'Nu allebei. Dan Start!', win: 'Twee lichtjes, één lantaarn.' },
    level3: { ask: 'Geef {redo} een langere weg.', win: '{yellow} kwam net op tijd.' },
    level4: { say: 'Kom samen aan!', win: 'Goed gekeken!' },
    level5: { say: '{yellow} mag langs allebei.', win: 'Twee lantaarns met één lijn!' },
    level6: { say: 'Waar vliegt {yellow} eerst heen?', win: 'Slim! Onderweg al één aangestoken.' },
    level7: { say: 'Samen op stap!', win: 'Wat een mooi stel.' },
    level8: { say: 'Welke lantaarn kan eerst?', win: 'Dat was goed bedacht.' },
    level9: { say: 'Drie lichtjes. Wie gaat waarheen?', win: 'Wauw, alle drie!' },
    level10: { say: 'Feest! Iedereen doet mee.', win: 'De hele tuin geeft licht!' },
    while: {
      nice: 'Mooi! Nu het andere lichtje.',
      ready: 'Klaar? Druk op Start!',
      further: 'Nog een stukje naar de lantaarn!',
      off: 'Daar gaan ze!',
    },
    miss: {
      late: '{first} was er al. {other} was nog hier.',
      two: 'Hier kwam geen {other}. De lantaarn wil er twee.',
      three: 'Hier kwam geen {other}. De lantaarn wil er drie.',
      detour: '{far} maakt een grote omweg. Kan het korter?',
      abed: 'Eén lichtje sliep nog.',
      order: 'Een andere lantaarn was eerst aan de beurt.',
    },
    help: {
      here: 'Begin eens bij deze lantaarn.',
      first: 'Deze lantaarn kan als eerste aan.',
      longer: '{first} is te vroeg. Een langere weg?',
      line: 'Teken {one} maar over mijn lijn.',
      lineAny: 'Teken maar over mijn lijn.',
      all: 'Zo kan het. Druk op Start!',
    },
  },
  en: {
    demo: 'Look, Pip is trying.',
    ask: 'Your turn. Make it work!',
    level1: { say: 'Drag {yellow} to the lantern!', win: "That's the secret: arrive together." },
    level2: { say: 'Now both. Then Go!', win: 'Two lights, one lantern.' },
    level3: { ask: 'Give {redo} a longer way.', win: '{yellow} came just in time.' },
    level4: { say: 'Arrive together!', win: 'Well spotted!' },
    level5: { say: '{yellow} may visit both.', win: 'Two lanterns with one line!' },
    level6: { say: 'Where does {yellow} go first?', win: 'Clever! One lit on the way.' },
    level7: { say: 'Off together!', win: 'What a lovely pair.' },
    level8: { say: 'Which lantern can be first?', win: 'That was well planned.' },
    level9: { say: 'Three lights. Who goes where?', win: 'Wow, all three!' },
    level10: { say: 'Party! Everybody joins in.', win: 'The whole garden is glowing!' },
    while: {
      nice: 'Nice! Now the other light.',
      ready: 'Ready? Tap Go!',
      further: 'A bit further, to the lantern!',
      off: 'Off they go!',
    },
    miss: {
      late: '{first} was there. {other} was still here.',
      two: 'No {other} came here. The lantern wants two.',
      three: 'No {other} came here. The lantern wants three.',
      detour: '{far} takes a big detour. Shorter, perhaps?',
      abed: 'One light was still asleep.',
      order: 'Another lantern had to go first.',
    },
    help: {
      here: 'Try this lantern first.',
      first: 'This lantern can go first.',
      longer: '{first} is early. A longer way?',
      line: 'Draw {one} over my line.',
      lineAny: 'Draw over my line.',
      all: 'This works. Tap Go!',
    },
  },
  ...west,
  ...middle,
  ...asia,
};
