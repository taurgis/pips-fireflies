# TR: Sixteen languages

Status: done. Every text of the game is there in all 16 languages. No native speaker has read the fourteen new ones.

Also in this package: Pip's bubble is named "Read to me" only when the device can read (`ui/play/{hud,index}.js`, with a test).

## Where the texts are

| Texts | Dutch and English | The other fourteen |
| --- | --- | --- |
| Play screen | `ui/play/messages.js` | `ui/play/messages-{west,middle,asia}.js` |
| Pip's common lines | `ui/play/coach-messages.js` | `ui/play/coach-messages-{west,middle,asia}.js` |
| Pip's lines per idea | `ui/play/ideas/<idea>.js` | `ui/play/ideas/messages-{west,middle,asia}.js`, merged in `ideas/index.js` |
| Start screen, night map | `ui/home/messages.js` | in the same file |
| Light jars | `ui/base/messages-jar.js` | in the same file |

Settings, the questions and the shared texts had all sixteen already, and `public/unsupported.js` too.

## Word list

| | light | lantern | together | line | Go |
| --- | --- | --- | --- | --- | --- |
| nl | lichtje | lantaarn | samen | lijn | Start |
| en | light | lantern | together | line | Go |
| de | Licht | Laterne | zusammen | Linie | Los |
| fr | lumière | lanterne | ensemble | trait | Partez |
| es | luz | farolillo | juntos | línea | ¡Ya! |
| pt | luz | lanterna | juntos | linha | Já! |
| it | lucina | lanterna | insieme | linea | Via! |
| pl | światełko | latarenka | razem | linia | Start |
| tr | ışık | fener | birlikte | çizgi | Başla |
| id | cahaya | lentera | bersama | garis | Mulai |
| ru | огонёк | фонарик | вместе | линия | Пуск |
| ar | ضوء | فانوس | معًا | خط | انطلق |
| hi | रोशनी | लालटेन | साथ | लकीर | चलो |
| zh-Hans | 光点 | 灯笼 | 一起 | 线 | 出发 |
| ja | ひかり | ランタン | いっしょ | せん | ゴー！ |
| ko | 불빛 | 등 | 함께 | 선 | 출발 |

Pip is written as in the settings (Пип, بيب, पिप, ピップ, else Pip). Buttons that Pip's Wind-Ups has too use its words; but for a few that break badly on a small button: German "Noch mal" is written apart, Again is "Znów", "再来" and "また", and Japanese Done for now is "ここまで".

A colour is the name of a light. Where a name alone would need another ending or gender in a sentence, the lines say "light" beside it and the ending goes on that word (pl, tr, ru, ar, hi, zh-Hans, ko, and most lines in ja). Keep that in a new line.

## Done when

| Line | How checked |
| --- | --- |
| A test refuses a missing or extra key in any language | `tests/i18n/i18n.test.js`: every `messages.js`, `messages-jar.js` and idea has exactly the sixteen languages, the keys of the English text, no empty text, and the same `{names}` in every language |
| Screenshots of play, solved and settings in German, Arabic, Hindi and Japanese at 375x667 without cut-off text | Taken of the built game and looked at, with the start screen, night map and jars. The same four at 1024x768 (start, play, solved). The other twelve languages at 375x667 (start, play, solved, settings), checked by a script for cut or off-screen text. Start, play and solved at 320x568 in the fourteen new languages. Nothing cut; the only hit is the drawn name, whose words are hidden for screen readers. On the small Again button at 320 wide, French and Italian break with a hyphen |
| The report says which languages no native speaker has read | de, fr, es, pt, it, pl, tr, id, ru, ar, hi, zh-Hans, ja, ko |

`npm run verify` is green. `npm run e2e`: 71 of 71, run before the last few one-word changes (Japanese, German, Polish and Chinese button words).

## Lessons

`docs/lessons.md` has no line for TR.

## Not checked

- No native speaker has read the fourteen languages. Most doubtful: the short praise lines, the light's names, "Go" in French, Spanish and Portuguese, and the numbered-lantern lines.
- Reading aloud with a voice of any language, and how the lines sound.
- A real phone or tablet, and the fonts that iOS has for Arabic, Hindi, Chinese, Japanese and Korean. The pictures used the fonts of the build machine.
- Lines that come after a miss or with help were not seen on the screen in the new languages; the test only proves they are there and fill in their names.
- The six-word limit is tested for Dutch and English only.

## Changes needed in files of others

- `ui/play/index.js` (Z1): on levels without the help sign, Pip's button is still named "Read to me" without a voice. `tests/ui/play/screen.test.js` expects that name, so it is a choice to make and not part of this fix.
- Settings, Japanese (Z1): "おだやかなうごき" wraps with one letter on the second line.

## For the other Pip games

The test that compares `{names}` across languages finds a translation that lost a light's name; it can be copied as it is.
