# Fences and ticklish lights, P3: the levels with fences

**Status: done, and live since package P5 ([crossing-P5.md](crossing-P5.md)).** As [crossing-and-bumping.md](../crossing-and-bumping.md) section 4 says, the new levels waited on their branch until then.

## The twelve levels
Tries are those of the simulated child. "1 in 10" is what one child in ten needs at least.

| Level | Role | Ideas besides fences | Tries | 1 in 10 | Dots | What is special |
| --- | --- | --- | --- | --- | --- | --- |
| 151 | show | | 1.0 | 1 | 1 | Blue's line already lies across the cave: Yellow flies round its end. Pip tries first |
| 152 | use | | 1.0 | 1 | 1 | Two lines cross at the top lantern, where the fences are open, and part round two stones |
| 153 | sly | | 2.0 | 2 | 2 | Take the nearest lantern first, and somebody is fenced in |
| 154 | stretch | | 2.0 | 2 | 2 | A light in every corner and a small stone in the middle: each line leaves a way for the next |
| 156 | twist | | 2.0 | 2 | 2 | Two great stones make a gate: one light goes through, the other the long way round |
| 157 | mix | three colours | 2.0 | 2 | 2 | A lantern for three in the corner: each of the three needs a way in of its own |
| 159 | peak | | 5.8 | 11 | 3 | Four lanterns round a tall stone: who is drawn first decides what is left |
| 160 | feast | | 1.0 | 1 | 1 | A heap of stones looks like a maze, and every line has a way of its own |
| 163 | twist | old firefly | 2.0 | 2 | 2 | The old firefly's round is a fence too: go round it and meet it at the lanterns |
| 169 | peak | hedgehog | 5.1 | 10 | 3 | Four lines find their way round a hedgehog, a stone and each other |
| 183 | twist | two yellows | 2.4 | 3 | 2 | Two yellows meet between two stones, and Blue needs a way past them |
| 193 | sly | hedgehog | 3.6 | 6 | 3 | A doorway of stones with a hedgehog in it: one flies through, one round the outside |

151 starts from trial level 1 and 152 from trial level 2. The others are new boards, found with `npm run levels find` and chosen by eye. 152 and 153 have the lesson without Pip's own try, for the help.

**Where this differs from the plan in section 3.** 156 makes its gate from two stones rather than one. 159 has three lights, not four: no board with four lights passed as a peak. 163 takes the old firefly, 169 and 193 the hedgehog, and 183 the two yellows as "something from before".

## Done when
| Line | How it was checked |
| --- | --- |
| `npm run levels check` passes for all 200 | 200 of 200, with the same one note as before (level 31) |
| A table with number, ideas, tries, dots and the sentence, the boards shown | The table above. All twelve were looked at as plan pictures and in the game, upright at 375x667 and on its side at 1024x768 |
| Not two fences in a row that ask the same thought | Each row of the table asks something else. Read by eye; no test measures it |
| The plans can be drawn with a finger | All twelve solved in the built game by drawing with a pointer, upright and on its side. In the shaky-finger check 157 and 183 win 11 of 12, the others 12 |

`npm run verify` and `npm run e2e` are green.

**Together with the ticklish levels (package P4).** `npm run levels check` was run with both sets merged: none of these twelve is too alike, and all 200 pass after P4 moved its level 171, which looked like 151. P5 runs the check again on the merged files.

## Lessons
No lines of [lessons.md](../lessons.md) name this package. Every board was chosen by eye, as for the earlier level packages. A search for boards with a shape drawn beforehand found almost nothing: with fences, most hand-placed boards have no plan that waits little enough.

## Not checked
- A child. Whether a child of seven sees why a line stops, and whether 159 and 169 are too hard.
- A real phone or iPad.

## For the other Pip games
Nothing.
