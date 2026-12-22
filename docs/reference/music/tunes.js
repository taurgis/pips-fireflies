// The tunes of Pip's Fireflies. To correct a note, change it here.
//
// Tunes taken from music generated with Google Flow Music (AI), cleaned up with
// software and by AI. No recording is used: the game plays these notes itself.
// We claim no rights in the tunes (public/THIRD_PARTY_NOTICES.txt).
//
// Each theme has eight bars: a question of four bars that stays open on the V,
// and an answer of four bars that comes home to the I. A bar is written as
// "step:note" pairs; a bar has 16 steps (12 in three quarter time). A note
// lasts until the next one, also over the bar line. "14:-" is a breath.
// `chords` are degrees of the major scale (0 = I, 4 = V), two for each bar:
// before step 8 and from step 8 on.

const PITCH = { C: 0, 'C#': 1, D: 2, Eb: 3, E: 4, F: 5, 'F#': 6, G: 7, Ab: 8, A: 9, Bb: 10, B: 11 };

const midiOf = (name) => {
  const [, pitch, octave] = /^([A-G][b#]?)(\d)$/.exec(name);
  return PITCH[pitch] + 12 * (Number(octave) + 1);
};

/** The written bars as notes `[step from the start, midi, length in steps]`. */
function notesOf(bars, stepsPerBar) {
  const written = bars.flatMap((bar, i) => bar.split(' ').map((token) => {
    const [step, name] = token.split(':');
    return [i * stepsPerBar + Number(step), name === '-' ? null : midiOf(name)];
  }));
  const end = bars.length * stepsPerBar;
  return written
    .map(([step, midi], i) => [step, midi, (written[i + 1]?.[0] ?? end) - step])
    .filter(([, midi]) => midi !== null);
}

const tune = ({ tonic, bpm, beats = 4, chords, bars }) => ({ tonic, bpm, beats, chords, tune: notesOf(bars, beats * 4) });

export const TUNES = {
  // Twilight Lullaby
  menu: tune({
    tonic: 60, bpm: 84,
    chords: [[0, 0], [4, 4], [5, 4], [3, 4], [0, 0], [4, 2], [5, 4], [0, 0]],
    bars: [
      '0:E5 8:E5 10:F5 12:E5 14:C5', '0:D5 8:D5 12:G5 14:D5', '0:C5 4:E5 8:D5 12:E5 14:G5', '0:A5 8:G5 14:-',
      '0:E5 8:E5 10:F5 12:E5 14:C5', '0:D5 6:D5 8:B4 14:G5', '0:C5 4:C5 6:E5 8:D5 12:B4 14:D5', '0:C5 8:- 10:C5 12:G5 14:C5',
    ],
  }),
  // Playful Puzzles
  forest: tune({
    tonic: 67, bpm: 80,
    chords: [[0, 0], [5, 5], [3, 1], [4, 4], [5, 1], [2, 2], [1, 4], [0, 0]],
    bars: [
      '0:D5 4:D5 8:D5 12:E5 14:G5', '0:B5 2:A5 3:G5 8:G5 12:E5 14:F#5', '0:G5 6:G5 8:A5 12:B5', '0:A5 2:G5 3:F#5 14:-',
      '0:E5 4:G5 8:C6 12:B5 14:A5', '0:B5 6:F#5 7:E5 8:D5 14:A5 15:B5', '0:D6 2:C6 6:B5 8:A5 14:F#5', '0:G5 8:G5 14:-',
    ],
  }),
  // Water Ripples
  pond: tune({
    tonic: 65, bpm: 80, beats: 3,
    chords: [[0, 0], [4, 4], [2, 5], [4, 4], [5, 0], [4, 4], [3, 4], [0, 0]],
    bars: [
      '0:A5 8:C6', '0:Bb5 4:A5 6:G5 8:E5', '0:E5 6:D5 8:A4', '0:C5 4:G5 10:-',
      '0:A5 8:C6', '0:E5 6:F5 8:G5', '0:D5 6:Bb5 8:A5 10:G5', '0:F5 8:F5 10:G5',
    ],
  }),
  // Night Market
  village: tune({
    tonic: 62, bpm: 100,
    chords: [[0, 4], [5, 4], [0, 4], [3, 4], [3, 0], [2, 5], [1, 4], [0, 0]],
    bars: [
      '0:F#5 4:F#5 8:E5 12:D5 14:C#5', '0:B4 4:C#5 6:B4 8:A4 14:D5 15:E5', '0:F#5 4:D5 8:E5 12:A5', '0:G5 4:F#5 8:E5 14:-',
      '0:B5 4:G5 8:A5 12:F#5', '0:F#5 4:E5 8:D5 12:F#5', '0:G5 4:B5 8:F#5 12:E5', '0:D5 4:A4 8:D5 14:-',
    ],
  }),
  // Golden Hour
  field: tune({
    tonic: 62, bpm: 88,
    chords: [[0, 0], [4, 5], [3, 2], [3, 4], [0, 0], [4, 5], [3, 4], [0, 0]],
    bars: [
      '0:D5 6:E5 8:F#5 14:A5', '0:E5 6:E5 8:D5 12:B4 14:C#5', '0:D5 6:E5 8:E5 12:D5 14:C#5', '0:B4 8:C#5 14:-',
      '0:D5 6:E5 8:F#5 14:A5', '0:E5 6:D5 7:C#5 8:D5 12:F#5', '0:G5 2:A5 4:B5 8:A5 12:G5 14:E5', '0:F#5 4:E5 8:D5 14:-',
    ],
  }),
  // Crystal Cavern
  cave: tune({
    tonic: 59, bpm: 85,
    chords: [[3, 3], [0, 0], [1, 1], [4, 4], [3, 3], [0, 0], [1, 4], [0, 0]],
    bars: [
      '0:Ab5 6:Eb5 8:E5 12:Ab5 14:E5', '0:F#5 6:C#5 8:Eb5 10:F#5 14:F#5', '0:C#5 4:E5 8:F#5 12:Ab5 14:E5', '0:C#5 6:Bb4 8:C#5 14:-',
      '0:Ab5 6:Eb5 8:E5 12:Ab5 14:B5', '0:F#5 6:C#5 8:Eb5 12:F#5', '0:Ab5 4:E5 8:F#5 12:E5 14:C#5', '0:Eb5 4:C#5 8:B4 14:-',
    ],
  }),
  // Winter Glint
  snow: tune({
    tonic: 59, bpm: 79,
    chords: [[0, 0], [4, 4], [3, 3], [5, 4], [0, 0], [4, 5], [3, 4], [0, 0]],
    bars: [
      '0:F#5 6:F#5 8:C#6 12:Eb6 14:B5', '0:Bb5 8:B5 12:Bb5 14:F#5', '0:Ab5 6:F#5 8:Ab5 12:B5 14:Ab5', '0:Eb6 4:B5 8:C#6 14:-',
      '0:F#5 4:B5 8:F#6 12:Eb6 14:B5 15:C#6', '0:Bb5 8:B5 10:Bb5 12:Ab5 14:F#5', '0:Ab5 6:B5 8:Eb6 12:C#6 14:Bb5', '0:B5 6:F#5 8:B5 14:-',
    ],
  }),
  // Garden After Rain
  garden: tune({
    tonic: 62, bpm: 96,
    chords: [[0, 2], [0, 4], [0, 2], [0, 4], [3, 5], [4, 0], [2, 5], [4, 0]],
    bars: [
      '0:F#5 3:G5 6:A5 8:F#5 11:E5 14:D5', '0:D5 3:A4 8:A4 12:D5 14:E5', '0:F#5 3:G5 6:A5 8:F#5 11:E5 14:D5', '0:A5 6:F#5 8:E5 14:-',
      '0:B4 4:G5 6:F#5 7:E5 8:D5', '0:E5 2:C#5 5:A5 8:F#5 12:E5 14:F#5 15:G5', '0:A5 4:F#5 6:E5 8:D5 10:F#5', '0:B5 4:A5 8:D5 14:E5',
    ],
  }),
};
