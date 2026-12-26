# Fences and ticklish lights, P2: the level tools

Status: done. No level uses the two ideas yet, so nothing a child sees has changed.

## What was added
- `ideas.js`: the two ideas, their first parts (16 and 18), the clashes, `bump` as the miss of Pip's try, and the 24 planned places.
- `flights.js`: with fences the lines of the plan neither cross nor come within 0.4 away from a lantern, Pip's try ends against a fence, and the shaky finger draws through the real session.
- `route.js`, `fenced.js`: a plan of the solver is drawn on the real rules. With fences one line after another, around the others. With ticklish lights with small bends where two would bump. The simulated child and rule 4 use the result.
- `find`: makes boards for both, and keeps those whose first plan meets the idea (not for a feast).
- Clashes beyond the design: fences with the mirror (found in P1) and with limited light.
- A level in place 151 or 171 is asked for a lesson only once it has the new idea, so the old levels there still pass.

## Done when
| Line | How it was checked |
| --- | --- |
| Each new fault has a test | `tests/tools/later.test.js`: one level for each fault |
| The ten trial levels go through the check | Run at the places the plan would give them; see the table below |
| The 200 levels pass as before | `npm run levels check`: 200 of 200, with the same one note (level 31) |
| `levels find 153 -- --count 5` within a minute | Five boards in 27 s on the build machine (4 cores). 172 (ticklish) takes 5 s, 157 (fences and three colours) 15 s |

| Trial level | As | Result |
| --- | --- | --- |
| 1, 2, 4, 6, 8, 9, 10 | 151, 152, 155, 171, 176, 174, 180 | pass |
| 3 | 156, twist | one try, a twist in part 16 asks for more; the shaky finger wins 10 of 12 |
| 5 | 154, stretch | two lines of the plan are 0.385 apart just outside a lantern |
| 7 | 172, use | four lights, a "use" has two or three; the shaky finger wins 10 of 12 |

The trial levels were made to be tried, not for these places. P3 and P4 start from them and change what the check refuses.

## Lessons
- The solver knows nothing of fences or bumps. Drawing each of its plans on the real rules keeps one simulated child for every idea, so the tries of the new levels compare with the old ones.
- A bend that avoids a crossing is rare in a random board. `find` tries fewer bends for these two ideas.

## Not checked
- Whether the simulated child is like a real one with fences or giggles.
- Rule 3 (every light is needed) is still judged without fences. It can refuse a level whose other plan a fence would block, never the other way round.
- Parts of the plan's table that name a stone, a gate or "the order matters": the tool does not ask for them.

## For the other Pip games
Nothing.
