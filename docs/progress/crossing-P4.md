# Fences and ticklish lights, P4: the levels with ticklish lights

**Status: done, and live since package P5 ([crossing-P5.md](crossing-P5.md)).** As [crossing-and-bumping.md](../crossing-and-bumping.md) section 4 says, the new levels waited on their branch until then.

## The twelve levels
Tries are those of the simulated child. "1 in 10" is what one child in ten needs at least.

| Level | Role | Ideas besides ticklish lights | Tries | 1 in 10 | Dots | What is special |
| --- | --- | --- | --- | --- | --- | --- |
| 171 | show | | 2.0 | 2 | 1 | Red's line already lies across the way Yellow would like to fly. Pip tries first |
| 172 | use | | 2.0 | 2 | 2 | Blue goes from one lantern to the other, and Red has to get past |
| 173 | sly | | 2.8 | 4 | 2 | The first plan bumps between two posts, and Yellow has to pick which lantern comes first |
| 174 | stretch | | 3.3 | 5 | 2 | Three lanterns, and two lights that start so close that they can tickle at once |
| 176 | twist | | 2.0 | 2 | 2 | A face of stones and hedges: two lights would meet just before the lantern on its chin |
| 177 | mix | flower | 2.0 | 2 | 2 | Two lights would tickle between the stones on the way to the flower |
| 179 | peak | old firefly | 5.3 | 9 | 3 | The old firefly flies along the top, and Yellow must not fly into it on the way out |
| 180 | feast | | 1.0 | 1 | 1 | It looks full, and every light can keep to its own side |
| 186 | sly | sleepyhead | 4.2 | 6 | 3 | Wake the sleeper, and then the two must not meet on the way up |
| 189 | peak | three colours | 4.5 | 7 | 3 | Three lanterns close together between two big stones: it gets busy |
| 196 | twist | hedgehog | 4.2 | 7 | 3 | Both lights would like to pass close by the hedgehog, and there they would tickle |
| 199 | peak | old firefly | 4.5 | 7 | 3 | Red starts next to the old firefly and must not tickle it |

172 and 173 have the lesson without Pip's own try, for the help. The boards are new ones, found with `npm run levels find` and chosen by eye. 171 starts from trial level 6, moved so that it is not the picture of level 151.

**Where this differs from the plan in section 3.** The three peaks, 179, 189 and 199, have three lights, not four: no board with four lights and three lanterns passed as a peak. 179 and 199 take the old firefly, which flies to one lantern and stays. 199 no longer has limited light. 171 has one dot although the simulated child needs two tries, as level 31 does.

## Done when
| Line | How it was checked |
| --- | --- |
| `npm run levels check` passes for all 200 | 200 of 200, with the note of level 31 and the same note for level 171. Also 200 of 200 with the twelve levels of package P3 put beside them |
| A table with number, ideas, tries, dots and the sentence, the boards shown | The table above; the sentences stand above the levels. All twelve were looked at in the game, upright at 375x667 and on its side at 1024x768 |
| Not two bumps in a row that ask the same thought | Each row of the table asks something else. Read by eye; no test measures it. 176 and 177 are the closest pair: in both, one light takes a longer way, and in 177 the flower is most of the thought |
| The plans can be drawn with a finger | Levels 171 to 200 solved in the built game by drawing with a pointer, upright and on its side; 171 again upright and on its side after it moved. In the shaky-finger check no level of the twelve wins fewer than 11 of 12 |

`npm run verify` is green.

## Lessons
No lines of [lessons.md](../lessons.md) name this package. Every board was chosen by eye, as for the earlier level packages.

## Not checked
- A child. Whether a child of seven sees why two lights bumped, and whether 179 and 186 are too hard.
- A real phone or iPad, and the giggle by ear.
- `npm run e2e` on this machine; GitHub runs it on the pull request.
- Levels 1 to 170 were not drawn again: they did not change.

## For the other Pip games
Nothing.
