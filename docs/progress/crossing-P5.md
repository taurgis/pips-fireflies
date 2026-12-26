# Fences and ticklish lights, P5: going live

**Status: done.** The owner played a copy of levels 151 to 200 and said yes on 2026-12-26. The merge of this package publishes the game.

## Done when
The line of the plan is "green on `main`, published, and looked at there". That happens after this report is merged, so it is on the pull request and not here. Before the merge:

| Asked | How it was checked |
| --- | --- |
| P3 and P4 brought together | One branch. The four documents that both changed are joined by hand. `npm run levels check` passes for all 200, with the notes of levels 31 and 171 (one dot, two tries) |
| A fence that stops a finger, a bump and the redraw, upright and on its side | `tests/e2e/ideas.e2e.mjs`, levels 151 and 171 |
| All 200 levels in the browser | `tests/e2e/every-level.hand.mjs`, upright, all pass. Levels 151 to 200 also on their side, before the two sets were joined |
| `level-plan.md`, `playtest.md`, the status line | Updated: the table of parts, the pairs that never meet, the one exception to "a level number never changes its level", and two rows to watch for each idea |
| The words in 16 languages against the shared glossary | Every line of the two ideas was read: informal "you", neutral Spanish, Brazilian Portuguese, the same words for light and lantern as elsewhere. Nothing changed. The browser tests already put every line in Pip's bubble |
| A save from before with 151 to 200 solved, and one left half way in 153 | A test in `ideas.e2e.mjs`: everything stays solved, and level 153 opens without the line of the old board |

## Lessons
No lines of [lessons.md](../lessons.md) name this package.

## Not checked
- A child.
- A real phone or iPad. The giggle was not heard on this machine.
- No native speaker has read the fourteen languages besides Dutch and English.

## For the other Pip games
Nothing.
