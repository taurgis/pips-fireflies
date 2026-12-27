# AX3 The board as buttons

## Status
Done for names and keys, with a known gap: most levels cannot be drawn with a switch or a screen reader alone. Not tried on a device.

A real, named button lies over every light, lantern, flower and hedgehog on the board, from `ui/board-buttons` of pips-engine (architecture.md). A press on a light puts the keyboard's pen down there; a press on a lantern or a flower draws straight on to it. A child who plays with a finger sees and feels nothing of it.

Straight lines solve 19 of the 200 levels (tried with the rules, from each light to a lantern, by a flower or not). For the others a player without arrows or dragging takes Pip's help, which lays the lines; from level 4 on Pip has it. **Level 3 is the gap:** it needs a bend, and Pip offers no help on it the first time. A grid of points to draw by is the next package (AX4).

Changed beside the buttons: the keyboard's pen stays down when the window loses the focus, because Tab leaves the page at its end on the way from a light to a lantern above it.

## "Done when"

| Line | How it was checked |
| --- | --- |
| One level of every idea with Tab and Enter | `tests/e2e/buttons.e2e.mjs`, on the built game in Chromium: straight lines where they solve the level, else Pip's help and Go. Level 3 is left out, see above |
| Names in 16 languages, no two alike | `tests/ui/play/board-names.test.js` builds the names of every level in every language. No native speaker has read them |
| axe is clean | No WCAG or best-practice finding on a play screen at 375 × 667, 1024 × 768 and 667 × 375, with the focus on a button and a line drawn. Run by hand; it is not a lasting test |
| Focus says only the name | Read out by hand on the same screens: nothing else is announced when the focus moves |
| A finger plays as before | The browser test checks that what lies under a finger on a button is the canvas, and the other browser tests play by finger as before |

## Lessons
The browser tests find buttons on the screen by `data-key`, and the board's buttons by where their thing is, not by their order.

## Not checked
A real iPad or iPhone, Switch Control, VoiceOver, Voice Control, Safari. A child. Bushes, stones and hedges are not named.

## For the other games
The ring of a button must be taken away when the press is done: a button that goes away while the board is busy never takes it away itself.
