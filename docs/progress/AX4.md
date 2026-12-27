# AX4 Drawing lines with taps

## Status
Built and tested in Chromium. Not tried on a device or with a child.

A tap on a light chooses her; each further tap takes her line straight on. A tap on the end of a line takes it further. Dragging is as it was. The rules are in design.md section 5, the code in `core/session/tap.js` and `app/tap-draw.js`. The buttons over the board (AX3) now draw the same way, with points on a grid while a light is chosen, which closes the gap AX3 left.

## Choices that go beyond the plan
- A tap on a sleeping light takes the chosen line there while the line is still on its way. Without this, "fly to the sleeper to wake her" chose her instead.
- With a light chosen, another light takes a tap only near her (0.62 units, a fingertip), and the end of the line takes 0.45: a line often has to pass close by.
- A finger that rests longer than 1.5 s has not tapped (a resting hand).
- A light chosen again within 0.4 s stays chosen (a double tap).
- The pale line of help stays while it is followed by taps.
- A light that is chosen by herself draws her line anew at the first tap, as a drag from her does, and the end of a line takes it further. Going on from the end after a tap on the light would leave no way to mend a wrong line by taps, and a line whose light has run out could not grow.

## "Done when"

| Line | How it was checked |
| --- | --- |
| Straight pieces can solve all 200 | `tests/core/tap.test.js` taps along the plan of every level with the rules of a tap: all 200 solve |
| The buttons can too | By a search, not a test: with the points 1.5 units apart, the lanterns and flowers, a solution was found for all 200 (level 127 only with a second run of the search). With points 2 apart it found 191 |
| Dragging stays as it was | The finger tests of `tests/input/draw-input.test.js` and the browser tests that drag |
| A tap with no light chosen does nothing | `tests/app/tap-draw.test.js`, and in the browser |
| Tab and Enter, one level of every idea | `tests/e2e/buttons.e2e.mjs`, now with level 3 |

## Lessons
A plan drawn for a finger passes close by lights and beds; drawing by taps has to leave room for that, so it was checked on every level before the screen was built.

## Not checked
A real iPad or iPhone, Switch Control, VoiceOver, Safari. A child, also whether the ring is understood. The new names and sentences were not read by native speakers. Switch scanning with up to 35 points is long; no one has tried it.

## For the other games
Only Fireflies draws lines.
