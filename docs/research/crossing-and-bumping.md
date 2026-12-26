# Lines that may not cross, and lights that may not bump

Researched and measured on 2026-12-26, for two ideas in later levels. What we do with it: [crossing-and-bumping.md](../crossing-and-bumping.md). Tools: [`reference/apart-ticklish/`](../reference/apart-ticklish/README.md).

**How to read this.** *Source* has a link. *Measured* was run here. *Inferred* is our own conclusion. Web pages were read as a machine summary, so details can differ slightly from the original.

## 1. In short

1. **Not crossing is the easier of the two.** It is about places, it stands still, and a child sees it before anything flies. Not bumping is about places *and* moments.
2. So not crossing comes first, not bumping later, and never both in one level: together they are hardly harder than bumping alone, but there are two rules to remember.
3. Both ideas bite on their own. On random boards the first plan you think of crosses or bumps in about half of the smallest ones. No trick is needed to make levels for them.
4. They may not hold in the levels there are: Pip's own plan has crossing lines in 65 of the 200 and bumping lights in 79.
5. A rule that cannot be broken needs no failure. A line that slides along a fence teaches the rule while drawing.

## 2. Sources

| Finding | Source | What it means here |
| --- | --- | --- |
| A line-drawing puzzle in which lines may not cross is "very easy to understand". Reviewers put it at 8 and up, parents at 7 and up. It gets harder with a larger board, more colours and other layouts | [Common Sense Media on Flow Free](https://www.commonsensemedia.org/app-reviews/flow-free) | Seven is young but possible. Start with two or three lines |
| Over 40 such puzzles and 86 mostly adult players, board size went best with difficulty, then turns, colours and distance | [CIG 2015](https://ics-websites.science.uu.nl/docs/vakken/mscip/assignments/CIG2015-AutomatedPuzzleDifficultyEstimation.pdf) | Build up in lines and bends. Our board does not grow |
| Children of 4 to 7 recognise which networks are the same well above chance. Not tested: lines that cross | [three experiments, 336 children](https://pmc.ncbi.nlm.nih.gov/articles/PMC11964115/) | *Inferred:* "is this line in the way of that one" is within reach |
| At 10 and 12, children still leave less time to spare than adults when they cross between moving things, and hit them more often: 22 and 24 times against 0 and 1 | [crossing study](https://pmc.ncbi.nlm.nih.gov/articles/PMC3217338) | Judging a bump beforehand is hard at 7. Show it while drawing, and make it funny |
| At 6 to 8, which of two arrives first is judged mostly by distance | Keshavarz 2010, in [levels.md](levels.md) section 3 | The same |
| One element at a time; a combination is a new element; easier ones after hard ones; instructions in plain text did not work | [Trainyard, a look back by its maker](https://www.sambuz.com/doc/trainyard-a-level-design-post-mortem-ppt-presentation-991230) | Pip shows it, in a level with nothing else new |
| Half of the tries failing is about 2 tries for a level, 80% about 5 | [SayGames](https://blog.say.games/posts/how-to-work-with-difficulty-in-hybrid-puzzles-so-players-dont-leave--but-stay-and-pay) | Our ranges per role stay as they are |

From our own games: a new thing comes as show, use, twist, breather, stretch ([level-plan.md](../level-plan.md) section 2). In the research for Pip's Penguins, puzzles that people solved 63% of the time were played a third longer than those solved 29% of the time.

## 3. Measured

**The 200 levels, flown with Pip's plan.** A bump is two lights closer than 0.5, unless both are within 1.3 of the same lantern or bed. A crossing counts more than 1.0 from a lantern.

| | Levels |
| --- | --- |
| Lights bump | 79 |
| The same with a stricter 0.8 | 127 |
| Lines cross | 65 |
| A line crosses itself | 20 |

So neither rule can be switched on for all levels. A line that crosses itself is used by good plans, as a way to wait. It stays allowed.

**The same 40 random boards under four rules**, average number of flights of a simulated child:

| Board | The first plan crosses / bumps | Plain | Apart | Ticklish | Both |
| --- | --- | --- | --- | --- | --- |
| 2 lights, 2 lanterns | 18 / 18 of 40 | 4.1 | 5.8 | 6.9 | 6.7 |
| 3 lights, 2 lanterns | 10 / 9 of 40 | 10.1 | 10.4 | 11.0 | 11.2 |

The second row is weak evidence: this simple child never solved many of those boards. Larger boards were not finished.

**For comparison**, the ideas in the game with the same child: old firefly 2.1, hedgehog 4.6, plain 4.9, in turn 4.9, mirror 5.0, sleepyhead 6.6, three colours 7.8, twins 9.2, flower 11.7. The two new ones are no harder than what a child has met by level 150.

**Fences under a wild finger.** Hundreds of boards, scribbled over at random: no two lines crossed. One did, once, in a level with limited light, where the end of a line is cut off when a line grows too long. Hence: no limited light together with fences. One step of a line costs 0.4 ms on average, 9 to 30 ms at worst, on a fast computer.

**Room.** A plan reads well when lines stay 0.4 or more apart away from the lanterns. Closer, and two fences look like one.

## 4. Considered and dropped

| Idea | Why not |
| --- | --- |
| Crossing is a miss, shown after Go | A punishment for something the game could have shown at once |
| The line stops dead at a fence | Feels broken. Sliding along it shows the way round |
| Fences closed at lanterns too | Two lights have to meet there. Most boards became impossible |
| A bump sends the lights home and wipes all lines | Takes away good work. Only the two lines that bumped are asked again |
| Bumping in all levels | 79 levels would need another plan, and the first ten have to stay simple |
| Both rules in one level | Hardly harder, twice as much to remember |

## 5. Not proven

- No child has played either idea.
- That a child of 7 sees beforehand that two lights will bump. The preview while drawing has to carry that.
- That giggling does not become the goal. A child may bump them on purpose, for fun. That is fine as long as redrawing one line is quick.
- The mirror and the old firefly together with either idea. Not measured. *Added by package P1:* the round of the old firefly is now a fence as well. Wild scribbles on the 26 levels with an old firefly, three times 300 tries, gave no crossing. A light whose bed lies close to the round can hardly be moved, so a level has to be made for it. The mirror does not go with fences: the reflection of a line that crosses the middle crosses that line.
- The speed of fences on an old iPad.
