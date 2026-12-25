# The first levels: teaching "together"

Written on 2026-12-22. Why it looks like this: [research/onboarding.md](research/onboarding.md). The rules: [design.md](design.md) section 3.

This document leads for levels 1 to 10, Pip's lines, what a miss shows, and when help comes. It was tried out in a playable version with simulated children and shaky fingers. **No child has played it yet.**

## 1. What a child should know afterwards

> A lantern lights up when both lights are there together. Is one too early? Give it a longer way, or let it light another lantern first.

Seven rules carry the whole opening:

1. **One new thing per level.** Level 1 asks for one line and nothing else.
2. **Show the gesture, not the solution.** A hand shows how to drag. It never drags the answer.
3. **Pip makes the mistake first.** The child mends it. So the first miss is not the child's.
4. **Picture first, words second.** With the sound off and nothing read, it still has to work.
5. **The child makes the last move.** Pip may draw a pale line. Only the child's finger makes it a real one, and only the child taps Go.
6. **Help fades and comes back,** counted per idea and not per level.
7. **"Together" is the good word.** Pip says it for lanterns only, never for the hedgehog (section 6).

All lights stay equally fast, always. Then the longer way takes longer, which children of this age already see.

## 2. Level by level

"Buttons" are the ones on screen besides Home. A button appears when it is first of use, and Pip's button for help is Pip himself.

| | The child sees | It does | It learns | Help that is there from the start | Buttons |
| --- | --- | --- | --- | --- | --- |
| 1 | Blue already has a line to the lantern. A hand drags from Yellow | Draws one line. The lights leave **by themselves** | Dragging. Two lights make one lantern burn | The hand, at once | none |
| 2 | Two lights, equally far from one lantern | Draws both, taps Go | Every light needs a line. Go | Go appears and pulses when both lines are there | Go |
| 3 | **Pip draws two straight lines and it goes wrong.** Yellow waits alone | Gives Yellow a longer line | **Together.** Longer way, later there | The picture of the miss, and one line from Pip | Go |
| 4 | The same problem, other colours, turned round, no clue | Finds out who is too early | The same, by itself | None before the first miss | Go, help |
| 5 | Three lights, two lanterns | Draws Yellow past both | A line may go on past a lantern | None. A rest: the obvious way works | Go, help, Step back, Wipe |
| 6 | Yellow stands near the wrong lantern | Lets Yellow go to the far one first | **The better way to wait: light another lantern first** | After a miss the lantern that can be first lights up | all |
| 7 | Two lights, three lanterns in a row | Draws two lines side by side | Nothing new. Three lanterns light one after the other | None. A rest | all |
| 8 | As level 6, less obvious | Chooses the order | The order, by itself | None before the first miss | all |
| 9 | Three lights, three lanterns | Plans all three | Everybody has two meetings | None before the first miss | all |
| 10 | Four lights, two lanterns | Draws four lines | Nothing new. A feast | None | all |

**Level 4 shows whether it landed.** It has no clue, no hand and no demonstration.

**Levels 1 to 4 open one at a time.** The card after them offers no second level, so none of these lessons can be passed over. From level 5 on there is a choice (design.md section 8).

**The long way round is a lesson in levels 3 and 4 only.** It makes "longer is later" visible. From level 6 on the order is the answer, as in the rest of the game.

### What Pip says

Dutch leads. At most six words, twelve after a miss. Every line is a message key. Colours are filled in, and the shape stands beside the name.

| | At the start | When solved |
| --- | --- | --- |
| 1 | Sleep Geel naar de lantaarn! · *Drag Yellow to the lantern!* | Dat is het geheim: samen aankomen. · *That's the secret: arrive together.* |
| 2 | Nu allebei. Dan Start! · *Now both. Then Go!* | Twee lichtjes, één lantaarn. · *Two lights, one lantern.* |
| 3 | Kijk, Pip probeert het. · *Look, Pip is trying.* | Geel kwam net op tijd. · *Yellow came just in time.* |
| | after Pip's miss: Geef Geel een langere weg. · *Give Yellow a longer way.* | |
| 4 | Kom samen aan! · *Arrive together!* | Goed gekeken! · *Well spotted!* |
| 5 | Geel mag langs allebei. · *Yellow may visit both.* | Twee lantaarns met één lijn! · *Two lanterns with one line!* |
| 6 | Waar vliegt Geel eerst heen? · *Where does Yellow go first?* | Slim! Onderweg al één aangestoken. · *Clever! One lit on the way.* |
| 7 | Samen op stap! · *Off together!* | Wat een mooi stel. · *What a lovely pair.* |
| 8 | Welke lantaarn kan eerst? · *Which lantern can be first?* | Dat was goed bedacht. · *That was well planned.* |
| 9 | Drie lichtjes. Wie gaat waarheen? · *Three lights. Who goes where?* | Wauw, alle drie! · *Wow, all three!* |
| 10 | Feest! Iedereen doet mee. · *Party! Everybody joins in.* | De hele tuin geeft licht! · *The whole garden is glowing!* |

While playing: "Mooi! Nu het andere lichtje." · *Nice! Now the other light.* "Klaar? Druk op Start!" · *Ready? Tap Go!* "Nog een stukje naar de lantaarn!" · *A bit further, to the lantern!* (a line in levels 1 to 4 that ends short of every lantern; it can be continued). "Daar gaan ze!" · *Off they go!* The heading of the card is "Samen!" · *Together!* in part 1.

### Level data

Checked: every plan wins with the strict rules, and every demonstration fails as meant. Add `w: 8, h: 10.4` to each. `warm`, `hand`, `auto` and `demo` are in the contract, see section 9.

```js
{ id: 1, role: 'show', dots: 1, place: 'garden', warm: 4,
  flies: [{ at: [-2.6, 2.7], color: 'yellow' }, { at: [2.6, 2.7], color: 'blue', given: [[0, -1.2]] }],
  lamps: [{ at: [0, -1.2], needs: ['yellow', 'blue'] }], rocks: [],
  plan: [[[0, -1.2]], [[0, -1.2]]],
  lesson: { idea: 'draw', hand: 0, auto: true } },
{ id: 2, role: 'show', dots: 1, place: 'garden', warm: 3,
  flies: [{ at: [-2.8, -3.4], color: 'red' }, { at: [3, -2.9], color: 'blue' }],
  lamps: [{ at: [0.1, 1.9], needs: ['red', 'blue'] }], rocks: [],
  plan: [[[0.1, 1.9]], [[0.1, 1.9]]],
  lesson: { idea: 'start' } },
{ id: 3, role: 'show', dots: 1, place: 'garden', warm: 2.5,
  flies: [{ at: [-2.9, -0.6], color: 'yellow' }, { at: [2.4, 3.5], color: 'blue' }],
  lamps: [{ at: [-0.6, -2.7], needs: ['yellow', 'blue'] }], rocks: [],
  plan: [[[0, 1.1], [-0.6, -2.7]], [[-0.6, -2.7]]],
  lesson: { idea: 'together', demo: { lines: [[[-0.6, -2.7]], [[-0.6, -2.7]]], redo: 0 } } },
{ id: 4, role: 'use', dots: 1, place: 'garden', warm: 2.5,
  flies: [{ at: [-2.5, -3.1], color: 'red' }, { at: [3, 0.1], color: 'blue' }],
  lamps: [{ at: [1.1, 3.4], needs: ['red', 'blue'] }], rocks: [],
  plan: [[[1.1, 3.4]], [[-0.5, 0.1], [1.1, 3.4]]],
  lesson: { idea: 'together' } },
{ id: 5, role: 'breather', dots: 1, place: 'garden',
  flies: [{ at: [-2.8, 3.6], color: 'yellow' }, { at: [1.7, 4.1], color: 'red' }, { at: [-3.1, -4.4], color: 'blue' }],
  lamps: [{ at: [-0.3, 1.5], needs: ['yellow', 'red'] }, { at: [2.6, -0.6], needs: ['yellow', 'blue'] }], rocks: [],
  plan: [[[-0.3, 1.5], [2.6, -0.6]], [[-0.3, 1.5]], [[2.6, -0.6]]],
  lesson: { idea: 'on' } },
{ id: 6, role: 'twist', dots: 2, place: 'garden',
  flies: [{ at: [-1.2, 0.2], color: 'yellow' }, { at: [1.9, -4.2], color: 'blue' }, { at: [0.8, 2.9], color: 'red' }],
  lamps: [{ at: [-2.3, 3.1], needs: ['yellow', 'blue'] }, { at: [2.5, 0.1], needs: ['yellow', 'red'] }], rocks: [[-0.6, -2.5, 0.7]],
  plan: [[[2.5, 0.1], [-2.3, 3.1]], [[-2.3, 3.1]], [[2.5, 0.1]]],
  lesson: { idea: 'order' } },
{ id: 7, role: 'breather', dots: 1, place: 'garden', warm: 3,
  flies: [{ at: [-2.1, 3.8], color: 'yellow' }, { at: [0.2, 4], color: 'blue' }],
  lamps: [{ at: [-1.1, 0.3], needs: ['yellow', 'blue'] }, { at: [1.3, -0.7], needs: ['yellow', 'blue'] }, { at: [-0.4, -3.3], needs: ['yellow', 'blue'] }], rocks: [[2.4, 3.2, 0.7], [-2.8, -1.8, 0.7]],
  plan: [[[-1.1, 0.3], [1.3, -0.7], [-0.4, -3.3]], [[-1.1, 0.3], [1.3, -0.7], [-0.4, -3.3]]],
  lesson: { idea: 'on' } },
{ id: 8, role: 'use', dots: 2, place: 'garden',
  flies: [{ at: [2, 0.6], color: 'yellow' }, { at: [-2.6, 4.2], color: 'blue' }, { at: [-0.1, 1.4], color: 'red' }],
  lamps: [{ at: [2.7, -2], needs: ['yellow', 'blue'] }, { at: [-1.3, -1.3], needs: ['yellow', 'red'] }], rocks: [[1.2, 4.1, 0.7]],
  plan: [[[-1.3, -1.3], [2.7, -2]], [[2.7, -2]], [[-1.3, -1.3]]],
  lesson: { idea: 'order' } },
{ id: 9, role: 'peak', dots: 3, place: 'garden',
  flies: [{ at: [-1, -4.1], color: 'yellow' }, { at: [1.6, -3.6], color: 'blue' }, { at: [2.1, 1.6], color: 'red' }],
  lamps: [{ at: [-1.3, 0.7], needs: ['yellow', 'blue'] }, { at: [0.2, 3.8], needs: ['yellow', 'red'] }, { at: [0.4, -1.5], needs: ['blue', 'red'] }], rocks: [[-2.4, 2.8, 0.7]],
  plan: [[[-1.3, 0.7], [0.2, 3.8]], [[0.4, -1.5], [-1.3, 0.7]], [[0.4, -1.5], [0.2, 3.8]]],
  lesson: { idea: 'order' } },
{ id: 10, role: 'feast', dots: 1, place: 'garden',
  flies: [{ at: [-3, -4], color: 'yellow' }, { at: [0.3, -4.4], color: 'blue' }, { at: [-0.4, 4.3], color: 'red' }, { at: [3, 3.8], color: 'green' }],
  lamps: [{ at: [-1.6, -0.9], needs: ['yellow', 'blue'] }, { at: [1.6, 0.7], needs: ['red', 'green'] }], rocks: [],
  plan: [[[-1.6, -0.9]], [[-1.6, -0.9]], [[1.6, 0.7]], [[1.6, 0.7]]],
  lesson: { idea: 'party' } },
```

- Levels 3 and 4 start with a gap of about 3.7 steps between the straight lines. That is large enough to see, and any calm detour of 1.5 to 3.5 steps out of the way closes it in more than 8 of 10 tries.
- Level 1: `given` belongs to Blue, whose line cannot be redrawn: a finger on that light takes nothing.
- Level 3: after the demonstration Pip's two lines stay on the board as ordinary lines. Only `redo` is asked for, but the child may change either.
- The roles follow this table and not rhythm A of level-plan.md.
- Two levels changed when the checker saw them. Level 7 had the same card as level 15, so its lights, lanterns and rocks moved. Level 10 had two yellow lights, one of which the checker could leave out, so the fourth light is green.

## 3. Pip's demonstration (level 3, and later each new piece)

1. Pip says "Kijk, Pip probeert het." His two lines draw themselves in about a second each, with the ghost hand.
2. The lights fly. The first one arrives and waits. The second one is too late.
3. The miss is shown exactly as in section 4. That takes 2.6 to 3 seconds.
4. The lights go home, the lines stay, and Pip asks for one change. The light to change pulses.

**A tap anywhere skips to step 4.** A quick child was through levels 1 to 4 in 47 seconds. The demonstration plays once per visit to the level, and never again once the level is solved.

It is Pip's own try and he says so. The picture never suggests that the child did it.

## 4. What a miss shows

**The same four steps every time, and only then words:**

1. The flight goes back to the moment it went wrong and holds there, 2.6 to 3 seconds. A tap goes on.
2. The early light stands at its lantern and waits. A ring in its colour shrinks around the lantern: that is the glow running out.
3. A white circle stands around the late light, *on its line*, where it was then. The piece it still had to fly blinks white, up to the lantern.
4. Everybody goes home. All lines stay. The circle and the white piece stay until the child touches a line.

If several lanterns failed, show the earliest moment that went wrong and only that one.

| `why` | The picture | Pip says |
| --- | --- | --- |
| `late` | As above | Geel was er al. Blauw was nog hier. · *Yellow was there. Blue was still here.* |
| `alone` | The early light waits; the empty half of the lantern blinks in the shape that is missing | Hier kwam geen Rood. De lantaarn wil er twee. · *No Red came here. The lantern wants two.* |
| `alone`, because its light ran out | The light stands dark at the end of its line; the rest of the way blinks | Het licht van Geel was op. · *Yellow's light ran out.* |
| `wake` | The hedgehog sits up, its circle turns red, both lights stand still in it | Oei, twee lichtjes is te fel! De egel is wakker. · *Oh, two lights is too bright! The hedgehog woke up.* |

- **Never** a cross, a buzzer, "wrong", "again" or a count of tries. The sound is one soft neutral note.
- After a miss Go does not pulse until a line has changed. It still works.
- Go tapped while a light has no line: that light pulses. Nothing else happens.

## 5. The coach: when help comes

### The three steps

| Step | On the board | Pip says, for example |
| --- | --- | --- |
| 1. Point | The light or the lantern to think about pulses | `together`: Geel is te vroeg. Een langere weg? · *Yellow is early. A longer way?* `order`: Deze lantaarn kan als eerste aan. · *This lantern can go first.* |
| 2. One line | A **pale, dashed line** for one light, with a hand along it. The child draws over it | Teken Geel maar over mijn lijn. · *Draw Yellow over my line.* |
| 3. All lines | All lines are there. **The child taps Go** | Zo kan het. Druk op Start! · *This works. Tap Go!* |

- Step 2 picks a light whose line goes to the lanterns in another order than the plan. If there is none, the one that differs most.
- When step 2 appears, the old line of that light makes way for the pale one. Step back brings it back. All other lines stay.
- A pale line is not a line: `ready` stays false until the child draws. That is how "Pip never draws a line unasked" is meant.
- If a light goes a long way round for nothing in `order`: Geel maakt een grote omweg. Kan het korter? · *Yellow takes a big detour. Shorter, perhaps?*

### When

The save keeps a number from 0 to 9 for each idea: how often it went well without help. **Below 2 the idea is fresh, from 2 on it is known.**

| Event | What happens |
| --- | --- |
| Solved without help and with at most one miss | The number goes up by 1 |
| First miss | Only section 4. No help yet |
| Second miss in the same level | Step 1. The number goes down by 1, once per level |
| Third miss | Step 2 |
| Fourth miss | Pip's button pulses. Step 3 comes **only when the child taps it** |
| A level with a demonstration | It has pointed already, so the first miss gives step 1 and the second step 2 |
| Nobody touches the screen | A fresh idea: after 7 seconds the next step, up to step 2. A known idea: after 25 seconds, up to step 1. Each time it is ignored the wait grows, to three times as long at most. Before the first line of a level: only a hand that makes a short stroke at a light, never an answer |
| A tap on Pip | The next step, always |

So a child that succeeds stops hearing Pip after two levels, and a child that gets stuck twenty levels later meets the same help again. A quick child is never held up: every demonstration and every held picture can be tapped away, and there is no text to close.

A flight started, a finger down, an open menu: the silence does not count.

### Sound

Everything also works without it. With sound on, arriving together is **one phrase in two halves**: the first light plays a note that hangs, the second one closes the chord. If nobody comes, the hanging note dies away softly. Pip's line is read aloud where the device has its own voice for the language, and a tap on his bubble reads it again.

## 6. Later pieces, taught the same way

The same form each time: **Pip tries, his mistake shows the rule, the child mends one line.** First level of a part, at most two lights to think about, no other new thing. The help for that idea starts at 0. Level 121 is the exception: with one line right Pip could not get the order wrong, so both of his lines are wrong. Mending one of them would only bring a second miss, so he takes both away again (`demo.wipe`) and the child draws the board.

The first three are playable and checked. The six others, two of one colour, sleepyhead, mirror, three colours, old firefly and in turn, have their picture and their lines in the game (`render/scene/ideas/`, `ui/play/ideas/`).

| Idea | Level | Pip's mistake | What the miss shows | Pip asks |
| --- | --- | --- | --- | --- |
| Limited light, `glow` | 11 | Yellow wanders about and its light runs out | Yellow stands dark, the rest of the way blinks | Teken Geel een kortere weg. · *Draw Yellow a shorter way.* |
| Hedgehog, `hedgehog` | 31 | Both lights fly over the hedgehog at once | It sits up, blinks into the light | Laat Geel om de egel vliegen. · *Take Yellow around the hedgehog.* |
| Colour flower, `flower` | 141 | Blue flies straight to a lantern that wants a heart | The empty half blinks as a heart, then the flower does | Vlieg Blauw over de bloem. · *Fly Blue over the flower.* |
| Two of one colour, `twins` | 21 | One yellow light goes, the other stays elsewhere | One star is full, the second star blinks | Twee sterren. Dus twee keer Geel. · *Two stars. So Yellow twice.* |
| Sleepyhead, `sleepyhead` | 51 | Nobody passes the bed | It snores, its line stays still, the bed blinks | Vlieg langs het bedje. · *Fly past the little bed.* |
| Mirror, `mirror` | 71 | Yellow goes straight to its own lantern, the mirrored light ends beside the other | Both ends, side by side | Kijk waar de ander vliegt. · *Watch where the other one flies.* |
| Three colours, `three` | 81 | Two arrive, the third is late | Two parts full, the third waits on its line | Deze lantaarn wil er drie. · *This lantern wants three.* |
| Old firefly, `round` | 101 | Yellow is at the lantern before the old one comes round | A ring around the old one, where it was then | Wacht op de oude vuurvlieg. · *Wait for the old firefly.* |
| In turn, `turn` | 121 | The lantern with two dots gets its lights first | The single dot of the other one blinks | Eerst de lantaarn met één stip. · *First the lantern with one dot.* |

Solved, for the first three: "Net genoeg licht!" · *Just enough light!* "Hij slaapt nog. Knap!" · *Still asleep. Nicely done!* "Blauw werd rood!" · *Blue turned red!*

Solved, for the old firefly: "Precies op tijd. Knap!" · *Just in time. Clever!* For in turn: "Netjes op volgorde. Knap!" · *All in order. Clever!* When the old firefly was there first and the child's light came too late, Pip says: De oude vuurvlieg was er al. Korter? · *The old firefly was there. Shorter way?*

**The hedgehog and the word "together".** For ten levels "together" is good. At the hedgehog two lights together is just what must not happen. So Pip never says "not together". He says **around**, or **om de beurt** · *take turns*. And the lights still meet at the lantern in that level, so the old rule stays true.

Example levels:

```js
{ /* example: glow */ place: 'garden', light: 8.5,
  flies: [{ at: [-2.4, 3.3], color: 'yellow' }, { at: [3, 3.6], color: 'blue' }],
  lamps: [{ at: [1.2, -3.2], needs: ['yellow', 'blue'] }], rocks: [],
  plan: [[[1.2, -3.2]], [[1.2, -3.2]]],
  lesson: { idea: 'glow', demo: { lines: [[[-3.3, -1.2], [-1.2, 1.5], [-2.6, 2.1]], [[1.2, -3.2]]], redo: 0 } } },
{ /* example: hedgehog */ place: 'pond',
  flies: [{ at: [-1.5, 4.1], color: 'yellow' }, { at: [1.6, 4.3], color: 'red' }],
  lamps: [{ at: [0.2, -3.7], needs: ['yellow', 'red'] }], rocks: [],
  sleepers: [{at: [0.1, -0.2]}],
  plan: [[[-2.5, 0], [0.2, -3.7]], [[0.2, -3.7]]],
  lesson: { idea: 'hedgehog', demo: { lines: [[[0.2, -3.7]], [[0.2, -3.7]]], redo: 0 } } },
{ /* example: flower */ place: 'roofs',
  flies: [{ at: [-2.8, 4.2], color: 'yellow' }, { at: [3, 3.9], color: 'blue' }],
  lamps: [{ at: [0.6, -3.4], needs: ['yellow', 'red'] }], rocks: [],
  flowers: [{at: [2.7, -0.7], color: 'red'}],
  plan: [[[0.6, -3.4]], [[2.7, -0.7], [0.6, -3.4]]],
  lesson: { idea: 'flower', demo: { lines: [[[0.6, -3.4]], [[0.6, -3.4]]], redo: 1 } } },
```

## 7. Tests that belong to it

They are in `tests/levels/onboarding.test.js`, `tests/render/scene/miss.test.js` and `tests/ui/play/coach*.test.js`.

| Lesson | Test |
| --- | --- |
| 1, 2 | Straight lines win. In 1 the flight starts without Go. Lines that miss their target by up to 0.6 still win |
| 3, 4 | Straight lines fail, also with the kind window. One detour of 1.5 to 3.5 steps out of the way, to either side, wins in at least 80% of tries. The early light is Yellow in 3 and Blue in 4 |
| 5, 7, 10 | "Each light to its nearest lantern first" wins |
| 6, 8, 9 | The same fails, and the plan wins in at least 95% of tries with a finger that is up to 0.6 off |
| 11, 31, 141 | Pip's lines give exactly the miss of section 6. The plan wins |
| All | The strict check of design.md section 3, except the rule in section 9.6 |
| A miss | The board holds the picture before the bubble changes, and the circle is on the line of the late light |
| The coach | Every row of the table in section 5. After two unaided levels the first silence takes 25 seconds. A child who draws the same thing again and again gets steps 1 and 2 and then only the button. Without a tap step 3 never comes |
| Words | At most six, after a miss twelve, in nl and en. No line with `egel` or `hedgehog` holds `samen` or `together` |

## 8. What to ask in the child test

One adult, one child of about 7, no explanation beforehand. **Say nothing during the levels.** Watching counts for more than asking. Afterwards, ask in this order and stop when the child has had enough.

**Watch**

| What | It landed | It did not |
| --- | --- | --- |
| Level 4 | Solved after at most two misses, without the pale line | Pip's pale line was needed, or the adult |
| What the child changes after a miss in level 4 | The *other* light, or the same one with a longer way | The late light gets a longer way too, or the same line comes back |
| While drawing | Looks at the other lights, slows down or stops | Looks only at its own finger |
| Level 3, Pip's mistake | Laughs, points, or starts mending | Asks "did I do that?" |
| Level 6 | Goes to the far lantern first, or says why the first try failed | Makes long squiggles |

**Ask**

| Dutch | English | A good answer holds |
| --- | --- | --- |
| Wanneer gaat een lantaarn aan? | When does a lantern light up? | "When they are both there", in any words |
| (after a miss) Waarom ging deze niet aan? | Why did this one not light up? | One was too early, or the other not there yet |
| Wat zou jij Geel nu laten doen? | What would you make Yellow do now? | A longer way, wait, or another lantern first |
| Leg het spel eens uit aan Pip. | Explain the game to Pip. | The word together, or a gesture of two things that meet |
| (hedgehog) Waarom werd de egel wakker? | Why did the hedgehog wake up? | Two lights at once |
| Wat was stom of moeilijk? | What was silly or hard? | Anything |

**What to do with it**

- Level 4 fails, but the child can say what went wrong: the gesture is the problem. Make the gap in levels 3 and 4 smaller.
- The child cannot say what went wrong: the picture is the problem. Hold the miss longer, or let the late light fly its last piece slowly.
- "Did I do that?" at level 3: Pip draws with his own paw instead of the hand.
- The child squiggles from level 6 on: put a second level like 6 before the rest of level 7.
- The child is bored in 1 and 2: join them.

## 9. Needs from other packages

**Worked into `src/contracts.js`, [plan.md](plan.md), design.md and level-plan.md on 2026-12-22.** The contract leads for the exact names: point 4 became `Miss.s`, `other.rest` and `other.spent`, and point 3 a flag `isNew` when a level starts.

Everything is optional data, so other levels do not change. In brackets: what to do if it is not wanted.

1. **`Level.warm?: number`** (rules, contract). The kind window in steps, 2 by default. Used in levels 1 to 4 and 7. The strict check stays at 1. (Without it the levels still work, and forgive less.)
2. **More in `Lesson`** (contract, board):
   - `hand?: number`, the light at which a hand drags at once;
   - `auto?: true`, the flight starts by itself when all lines are there;
   - `demo?: { lines: Point[][], redo: number }`, what Pip draws and which light the child mends;
   - `ask?` and `win?`, message keys beside `say`.
3. **Buttons per level** (play UI). The play screen shows Go from level 2 (it leaves Go out only on a new level that flies by itself), and Step back and Wipe from level 5 (Step forward with them, once something was taken back). Pip as help from level 4; before that a tap on him repeats his line. A child that comes back later sees all of them. (Or a fixed rule on the level number.)
4. **A miss needs more facts** (`core/miss.js`). In `other`: the path that was left, from `at` to the lantern. For limited light: that it ran out. And the board needs to show the flight at any step `s`, forwards and back, to return to the moment of the miss.
5. **An event when the glow runs out** (`core/flight.js`, board, sound). Proposed: `type: 'out'` at the arrival plus the window, with the cue `out`. It drives the soft note and the end of the ring. The ring around the lantern belongs to the lantern itself.
6. **The level checker** (`npm run levels check`). Levels with `idea: 'together'` may have a plan with a detour of up to 4 steps. "Nearest first must fail" holds for part 1 only in levels 6, 8 and 9.
7. **Help step 2 as a pale line** (session, board). The session drops the old line of only that light, as one change that Step back undoes.
8. **The save** keeps `help` per idea, a number from 0 to 9. `known` and `onKnown` in `PlayCallbacks` fit as they are.

design.md section 5 was changed with it: after repeated misses help goes on to the pale line by itself, and `alone` does not say "this lantern wants two lights" but names the colour that is missing.

## 10. For the other Pip games

- **Pip makes the mistake first**, for the first dead end in Wind-Ups and the first lost fort in Pocket Forts.
- **Help counted per idea**, so that it fades and can return many levels later.
- **Back to the moment itself**, before any words.

Suggestions only. Nothing of this was tried in those games.
