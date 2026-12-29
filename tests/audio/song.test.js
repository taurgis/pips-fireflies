/** The themes with a tune: it sings, the band keeps moving, nothing rubs, and it takes long to come back. */
import { songRules } from 'pips-engine/testing/sound-rules.js';
import { createAudio } from '../../src/audio/index.js';
import { THEMES } from '../../src/audio/music/themes.js';

songRules({ themes: THEMES, createAudio, changes: ['pond', 'snow'], starts: [16, 28], restart: [['menu', true], ['garden', true]] });
