# Game design

Players are about 7. They play on a phone or tablet, often without reading much. A level takes one to three minutes.

## 1. Decisions

| Topic | Decision |
| --- | --- |
| Type of game | Draw a line for every piece, then all of them move at once. In most of these games the pieces must avoid each other. Here they must meet |
| Theme and look | Fireflies and lanterns in one night, in 3D, in the soft-toy style of Pip's Pocket Forts |
| Size | 200 levels in eight places, built in one go. The first 10 come first, and a child tests them while building goes on |
| When it goes wrong | All lines stay. Pip shows what happened. No lives, no clock, no stars |
| Reward | Only for a real achievement: a part of the night map that stays lit, and a few light jars for clever moments. An ordinary level gives lit lanterns and a happy Pip, nothing else |
| Music | Eight tunes, approved by the owner, played by the game's own instruments |
| Languages | The 16 of the other Pip games: nl, fr, de, en, es, pt, it, pl, tr, id, ru, ar, hi, zh-Hans, ja, ko |
| Money and data | No ads, tracking, accounts or purchases. Crash reports are off until an adult turns them on |
| New ideas | All six (section 4), chosen by the owner on 2026-12-22 |

The owner approved the game plan on 2026-12-22. Details below that the plan did not spell out are ours and can still change.

## 2. The game in one picture

![The board in each of the eight places](reference/places.jpg)

Pip wanders through one night, from dusk in the garden to sunrise above the clouds. Lanterns that are out stand everywhere.

1. The child drags from a firefly and draws its road, one for each firefly.
2. While drawing, the other lights fly along on their own lines, as far as the finger is. So the child sees where everybody is at that moment.
3. The child taps Go and all lights leave together.
4. When the right lights are at a lantern nearly together, it lights up in their mixed colour.
5. All lanterns lit: solved.

## 3. Rules

These are exact. [`reference/rules/`](reference/rules/) implements them, and `node docs/reference/rules/check.mjs` runs them. Sizes are world units; one **step** is one unit of flying and the distance between two white shapes on a line.

**Board.** 8 wide and 10.4 high, the same for every level and device.

**Lights.** Two to four fireflies. Each has a colour with a shape of its own: yellow is a star, blue a drop, red a heart, green a square. All fly at the same speed, so a longer line takes longer. Lights never bump into each other, and lines may cross, except in the levels of the two later ideas (section 4).

**Lines.** A line starts at its firefly and may end anywhere. It may pass the same lantern twice. A light without a line stays at home. A line slides past bushes, stones and long hedges and never fails on them: it stays 0.42 from their edge, and 0.45 from the edge of the board.

**Lantern.** It wants two lights, usually of different colours. A light is *at* a lantern when its line comes within 1.0; the moment is its closest point. **A light that flies circles there stays there:** it is at the lantern from the moment it comes until it goes more than 1.5 away or its line ends, so circling is a way to wait. A line that only passes is there for one moment. When a light leaves or its line ends, it keeps the lantern warm for 2 more steps (a little longer in a few of the first levels, `level.warm`), and then goes dark. If the other is there within that time, before or after, the lantern lights up and stays lit. It counts at any visit, by any two different lights of the right colours.

**Sleeping hedgehog.** One light at a time may pass within 1.2 of it. When two are there at the same moment it wakes, and the night has to be tried again.

**Colour flower.** A light that comes within 1.0 takes the flower's colour from its closest point on.

**Limited light.** In some levels a line can only be as long as there is light, the same length for every light in the level. A bar shows how much is left. It is on screen only in those levels.

**Solved** when every lantern is lit and no hedgehog woke. A light that ends its line rests there; nothing else counts.

**Checked strictly, played kindly.** A level is only accepted when its plan also works with a reach of 0.75 and a window of 1 step. So a child with the right plan and an unsteady finger still wins.

### Why these rules
- **Longer lines are not the answer, the order is.** If three lights each start with a different lantern, they wait for each other for ever, however long the lines are. Of 150 random boards per row, this share of all orders works:

| Board | Without a limit | With limited light |
| --- | --- | --- |
| 3 lights, 3 lanterns | 57% | 35% |
| 3 lights, 4 lanterns | 26% | 11% |
| 4 lights, 5 lanterns | 34% | 9% |

- **With the right order, calm lines meet by themselves.** Every level has a plan in which nobody has to fly more than 0.6 extra to wait. Squiggles are never needed.
- **The tempting plan fails.** In every thinking level, "each light to its nearest lantern first" does not work. In easy levels it may.

## 4. Six more ideas

The basic rules carry only 20 to 30 levels ([research/levels.md](research/levels.md)). Hedgehog, flower and limited light add to that. The owner chose all six ideas below on 2026-12-22. [`reference/ideas/`](reference/ideas/) has the working rules and one example level for each; `node docs/reference/ideas/check.mjs` runs them.

| Idea | First level | Level data | Exact rule | How it looks |
| --- | --- | --- | --- | --- |
| Two of one colour | 21 | `needs: ['yellow', 'yellow']` | Two different lights of that colour have to be there together | The lantern shows the same shape twice; while one of them is there, the empty one calls |
| Sleepyhead | 51 | `fly.asleep` | This light sets off only when another light comes within 1.0 of its bed. Its line and its times count from then | It lies on a leaf, eyes closed, light out, with little z's |
| Mirror | 71 | `fly.mirrors: i` | Nobody draws this light. It flies the line of light `i` with left and right swapped | A shining strip down the middle, and a line that draws itself |
| Three colours | 81 | three entries in `needs` | All three have to be there within the same 2 steps | A lantern with three panes |
| Old firefly | 101 | `fly.route` | Nobody draws this light. It always flies the same round | Glasses and a moustache; its line is there from the start and cannot be taken |
| In turn | 121 | `lamp.n` 1, 2, 3 | Lantern 2 can only light after lantern 1 is lit, and so on | Its number as dots on a little die at the front of the lantern |

Each idea starts alone, in the first level of a part. These pairs hardly give fair levels and are avoided: two of one colour with hedgehog, mirror, sleepyhead or in turn, and hedgehog with mirror.

Two more come later ([crossing-and-bumping.md](crossing-and-bumping.md)). Fences are in twelve of levels 151 to 193, and ticklish lights in twelve of levels 171 to 199. In every other level lines may cross and lights never bump.

| Idea | Level data | Exact rule | How it looks |
| --- | --- | --- | --- |
| Fences | `level.apart` | The line of every other light, and the round of the old firefly, is a fence: a new line slides along it and never crosses. Within 1.0 of a lantern the fence is open. A line may cross itself. A light without a line has a small fence around its bed. Never with the mirror, limited light or ticklish lights | Cream rails on little posts beside every line, open at the lanterns |
| Ticklish lights | `level.ticklish` | Two lights closer than 0.5 at the same moment bump and the flight stops there, unless both are within 1.3 of the same lantern or bed. The level check uses 0.8 and 1.1. One of the two gets a new line, then Go is ready again. For a reflection that is its friend | Every light wears a white woolly collar; two that bump giggle, with little stars |

If the child test says that nine ideas are too many, the old firefly or the three colours go first. That is why every idea has files of its own ([architecture.md](architecture.md) section 3).

## 5. Drawing, help and mistakes

**Drawing.**
- A finger may land well beside a firefly. It takes the nearest of: a light, the end of a line, a line halfway. Halfway means: draw again from there, the beginning stays.
- The line is smoothed at once, so a shaky hand gives a calm line. It answers in the next frame.
- A finger that comes down too early is not lost. While Pip shows something or the lights fly, it draws as soon as it moves: Pip's own try and a flight that goes wrong make way for it, a flight that wins goes on.
- Where lines may not cross, a line slides along the fence of another one. When the finger is on the other side, the tip gets a white circle, the light whose fence it is calls, and there is one soft wooden tap.
- One finger draws. A resting palm or a second finger changes nothing. When the system takes the finger away, the line stays as it was.
- A line that is too short to mean anything disappears.
- **By taps, without dragging.** A tap on a light chooses her: a ring stands around her. Then every tap takes her line straight on to there, and a tap on a lantern or a flower goes to its middle. As with a drag, a line that she had is drawn anew from the light (at the first tap, so choosing alone changes nothing), and a tap on the end of a line, with no light chosen, takes that line further. A tap on the end of the line or on the light again is done, a tap on another light chooses that one, and Go ends it too. A tap on a sleeping light takes the line there to wake her, as long as the line is still on its way; after that it chooses her. With no light chosen only a light or the end of a line answers, so a resting palm draws nothing, and a finger that rests longer than a second and a half has not tapped. A finger that drags draws as before and puts the choice away, unless it drags the chosen line. Step back takes off one piece. While the pale line of Pip's help is followed by taps it stays on the board. There is no flying along while tapping: the lights jump to where they would be and glide home.
- Step back takes back the last change of a line, without limit. Wipe takes all lines away, and Step back brings them back.
- Step forward puts back what Step back took away, so that a slip of the finger on Step back loses no drawn line. It is only there when there is a step to go forward to, and Step back does not move for it. A new change does not throw the undone steps away: Step back still reaches them. No question is asked: a step that can be taken back needs none ([Nielsen Norman Group](https://www.nngroup.com/articles/confirmation-dialog/), [user control](https://www.nngroup.com/articles/user-control-and-freedom/)).
- **Keys, switches and screen readers.** The keyboard draws too: arrows move a ring, Enter puts the pen down and lifts it. A real, named button that nobody sees lies over every light, lantern, flower and hedgehog. A press on a light chooses her as a tap does, and while she is chosen there are also buttons on a coarse grid of points, so that a line can bend. A press on a lantern, a flower, the hedgehog or a point draws straight on to there. So no arrows and no dragging are needed for any level. A finger never meets the buttons.
- A level left half way goes on where it was, lines, Step back, Step forward and all: also after the device dropped the page, from the start screen with Play (a level that is not the next one waits on the night map). The save keeps the last one; after a reload Step back and Step forward go a good many steps, not without limit.
- **A finger is always answered.** A tap while the lights fly makes the rest go by three times as fast, climbing to it over half a second; the first flight of a level with something new keeps its own pace. A finger on empty ground, on a lantern with no light chosen, behind the card or during the flight leaves a thin ring and a soft tick.
- From the start screen, the night map and the card into a level, a swarm of fireflies comes over the night and covers the screen; the level changes under it and the swarm flies on. Again has none.
- A tap on a button also counts when the finger slides a little (up to 30 px). A second quick tap on the same place does not press what has just come there.

**Flying along.** While a line is being drawn, the other lights stand on their own lines at the same number of steps. Lanterns glow and light up in this preview exactly as they will in the real flight. When the finger lifts, all glide home in 0.45 s.
If that proves too busy in the child test: show only the lights that share a lantern with the one being drawn.

**After a miss.** The lines stay. The flight goes back to the moment it went wrong and holds there, 2.6 to 3 seconds; a tap goes on. Then the lights go home, and only then Pip says something.

| What happened | The board shows |
| --- | --- |
| Too far apart (`late`) | The early light waits at its lantern, a ring around it shrinks, and it dozes off. A white circle stands around the late light, on its line, and the piece it still had to fly blinks |
| A light never came (`alone`) | The early light waits; the empty part of the lantern blinks in the shape that is missing |
| It never came because its light ran out | It stands dark at the end of its line; the rest of the way blinks |
| The hedgehog woke (`wake`) | The hedgehog sits up, its circle turns red, both lights stand still in it |
| A sleepyhead was never fetched (`abed`) | It snores and its bed blinks |
| Lights came before the lantern's turn (`order`) | The dots of the lantern that has to burn first blink |
| Two ticklish lights bumped (`bump`) | They turn to the child side by side and giggle, then their lines turn pale and both call |

Never a cross, a buzzer, "wrong" or a count of tries.

**Help comes in three steps:** a light or lantern to think about; a pale line that the child draws over; all lines, after which the child taps Go. After repeated misses the first two come by themselves. The third comes only when the child taps Pip. Help never makes the child wait: the other ways to solve a level are looked up while it is open, and until then help shows the level's own.

**Teaching.** [onboarding.md](onboarding.md) leads for how the game teaches that two lights must arrive *together*: levels 1 to 10, Pip's words, what a miss shows, when help comes, and the form in which every later idea is introduced (**Pip tries, his mistake shows the rule, the child mends one line**). Where it differs from this document, onboarding.md counts. Its reasons: [research/onboarding.md](research/onboarding.md).

## 6. Eight places in one night

| Place | `place` | Levels | Colour and light | What stands there | Theme |
| --- | --- | --- | --- | --- | --- |
| Garden after the rain | `garden` | 1-20 | Deep green and blue, nightfall | Bushes, flowers, puddles | `garden` |
| Pond | `pond` | 21-50 | Turquoise, moonlight on water | Water lilies, reed, Pip on a raft | `pond` |
| Mushroom wood | `forest` | 51-70 | Purple, glowing caps | Giant mushrooms | `forest` |
| Beach by moonlight | `beach` | 71-100 | Sand, glowing surf | The sea, palms, shells, rocks, parasols, a sandcastle, crabs | `pond`, until it has a tune |
| Snow | `snow` | 101-120 | Nearly white, northern lights | Firs, snowmen, an igloo, a cabin, a sled, berry bushes | `snow` |
| Village roofs | `roofs` | 121-150 | Brick red, lit windows | Roofs, chimneys, arched windows in little gables, sleeping cats | `village` |
| Crystal cave | `cave` | 151-170 | Dark blue, bright crystals | Crystals, rough rock, still pools | `cave` |
| Above the clouds | `clouds` | 171-200 | Pink and gold, sunrise | Clouds, the rising sun, a rainbow | `field` |

The start screen has the theme `menu`. Light and dark places take turns. A **part** is ten levels in a row, so the night has twenty parts.

Every line has a dark edge, so that it reads on snow as well as in the cave (section 9).

## 7. Pip and rewards

Pip is a little fox on four legs in a turquoise scarf, and he moves like a real one ([research/fox-motion.md](research/fox-motion.md)). He sits; for joy he turns his flank to the child, his face still to it, and pounces twice as at a mouse, with a play bow after each, then turns back and sits; sorry, he lies his ears flat and rubs his nose over his paw; to wave he holds a paw out before him; tired, he lies down. His paws never slide over the floor: they step. While he waits he does small things of his own. A tap on him on the start screen is that same cheer. For a hint he stays sitting, facing the child, and lifts a paw and his head towards the thing: seen from above, turning to it would show only his back. Pip guides and cheers. He is not a playing piece and never blames the child. His lines have at most six words in Dutch and English where possible, and at most twelve when he explains a miss. Everything he says is also shown.

He moves like something alive. While he waits he breathes, blinks, looks round and now and then does a small thing by himself. His eyes follow the line being drawn and the hand on the board, he looks at and points towards what a hint names, his mouth moves when he speaks, and he leaps when all lanterns burn. In calm motion he only fades from one still pose into the next.

- **Ordinary level.** The lanterns burn, Pip jumps, and stars burst from the lantern that lit last and then from the others, while the camera comes a little nearer and the buttons are away. Every lantern that lights already bursts a few stars in the flight. About a second later (a tap brings it at once) a low card with one large Next and a small Again. No prize, no counter. A card comes by itself, so its buttons wait for a finger that is still tapping: they count after 0.6 seconds and half a second without taps, or after two seconds. A button that comes with a level waits 0.6 seconds too, so that a second tap does not land on it; Home and a key count at once.
- **The night map.** When all ten levels of a part are solved, that part of the map lights up and stays lit. The part ends calmly: Pip waves, the lights settle on the lanterns, and two buttons of the same size and colour offer "Done for now" and "On through the night". On that card the part's lantern goes on, as it then stands on the map.
- **Light jars.** About eight clever moments give a jar with a special firefly, the first time only. Examples: a thinking level right at the first flight without help; going on after three misses and solving it. The jar says what the child did, on the card after the level (in place of its heading) and on the shelf. A level that was solved before never counts as right the first time.
- At most one of these after a level. Nothing shows what is still missing: no empty places, no outlines, no counts. Praise says what the child did, never what the child is.

About 28 lasting rewards over 200 levels. Why so few: [research in Wind-Ups](https://github.com/taurgis/pips-wind-ups/blob/develop/docs/research/kids-fun.md), section 11.

## 8. Screens

On every screen the words on the buttons of a child are 16 px or more, two buttons stand at least 8 px apart, the buttons at the edge of the screen take a tap a little beside or under them, and nothing stands under a camera or a rounded corner.

| Screen | Contents |
| --- | --- |
| Start | As in the other Pip games: globe, speaker and gear in the top row, Pip, the name, one large yellow Play with the level on its second line, and smaller buttons for the night map and the jars. Two columns on a device on its side. The whole screen is the place the child is in (below). In a browser tab that can show the whole screen, a button for it stands before the speaker (pips-engine `ui/base/fullscreen.js`); the settings have the same as a switch. An iPad has neither, because a drag there would leave the full screen: its settings name the home screen instead. |
| Night map | The night as one winding road through eight places and twenty parts, the first at the bottom: a walk up through the places themselves, each a picture of the land of its levels that lies as a hill before the next, over the whole width. Pip sits beside the part where the child is. Finished parts are lit. A lantern stands only at a part that can be played, and tapping it shows the levels of it that can be played. The levels of a part stand before the same place. On a low screen with less sky, and opened at the level whose turn it is |
| Game | Top: Home and the level. The light bar only where light is limited. Bottom: Go, large and yellow, with Step back and Wipe beside it. Step forward comes over Step back, in yellow and with one hop (still in calm motion); upright, where that would hide Pip, it stands one place further in; on a phone on its side it stands beside it, its arrow alone. Pip sits at the lower corner of the board, below every light and lantern, and is the button for help, with a sign that says so, low beside him so that his face stays free (where the buttons would hide the sign, it stands beside him higher up). His bubble hides while a finger draws, takes at most four lines in every language, and hides the light bar where it lies over it |
| Solved | Low card at the edge. Pip and the lanterns stay in view. Upright its three buttons stand in one row |
| End of a part | See section 7 |
| Light jars | The jars that were earned. Tapping one makes it glow and shows what it was for |
| Settings, grown-ups corner | The same names, order and texts as in the other Pip games: play time, the game, saves, accessibility, about. The title, Back and the close button stay at the top while a page scrolls, and an arrow at the foot says that there is more. On a wide screen and on a phone on its side the parts stand at the left |
| How it is going | The first part of the grown-ups corner, behind the sum, as pips-engine draws it (its `docs/parents.md`). Tiles: the minutes of the last seven days, the levels solved with a block for each place, the clever moments once there is one, and one question to ask the child. The details are behind a tap. No score, no time per level, nothing that compares. Four weeks of days, on this device only; starting again empties them |

**The place behind the start screen.** Pip sits in the place of the next level, with the same ground and things as in a level: the board has shrunk to a clearing round him, and behind it lies that place's own land (trees and a house, reeds and willows, giant mushrooms, the sea with a sail and a lighthouse, firs, a town with lit windows, crystals, castles of cloud).

- Nothing half made is seen: land and ground come together, then the things fade in, then the fireflies fly in. In calm motion it is all simply there.
- Nothing stands in front of Pip or behind him through his tail, and the room left free is long enough for a fox on four legs. On the pond he sits on a raft, on the roofs on a wide roof, above the clouds on a cloud.
- It is night: the fireflies are the brightest thing. Behind the name the picture stays dark in all eight places, at least 4.5 to 1 against its letters, and what would stand out there goes to his other side.
- The shade is blue as by moonlight and a narrow rim of the sky goes round Pip and the bushes. Each of Pip's fireflies lays a pool of its own colour on the ground, motes drift in the air and Pip sits in a soft shade. Old devices and Battery saver have no rim, no motes and no pools. Only this screen has it: the night map, the jars and the levels look as before.
- A few things live: small lights far off (garden, pond, mushroom wood), clouds that drift slowly (beach, roofs, above the clouds). In calm motion they stand still, and so do the motes.
- On Battery saver there is land and ground only.

**Which level is open.** A level is open when at most one level before it is unsolved and the first level of its part is solved. So one level that does not appeal never closes the game. The solved card offers that other level as a small second button. Levels 1 to 4 are the exception: they open one at a time, so that no child passes over how Go or "together" works. A solved level stays open.

A play-time limit never stops a level. A break is only a nudge.

**A phone on its side** is not played on. A picture over everything asks to hold it upright, with one line that is also read aloud where reading aloud is on. The game stands still meanwhile and goes on where it was when the phone is turned back (`src/ui/base/turn.js`). A phone is a touch screen with a short side under 600 px; a tablet and a computer keep both ways up. Where this document or architecture.md still says "a phone on its side" about a layout, that layout is now only for a low, wide window.

## 9. Look and sound

- Soft-toy look: toon light, thin teal ink line, rounded shapes, everything made by code. No downloaded models, pictures or recordings.
- Light is painted, not real: glow is a soft disc, one mesh for all. On a dark place most of it is added to the ground and a little of the ground is covered, so that yellow stays yellow on grass; on snow and sand it is painted over the ground, because added light vanishes there. Every firefly has a pool of light on the ground and a halo round its tail. Both stay gentle: a bright ground behind a figure makes its edge harder to see.
- A line is a glowing ribbon. It starts narrow at its firefly, grows to its full width and runs out into a round knob, where a finger takes it further. The line of the old firefly cannot be taken, so it ends without one. The shape of its light (star, drop, heart, square) stands on the knob and at every step of flying, so lines can be told apart without colour and steps can be counted. A slow wave of light runs to the end and shows the direction, and in the flight a line lights up behind its firefly. At a crossing the later line lies on top, in a loop the later part. A line of the help is thin, pale and dashed, without shapes or knob. The owner chose this look out of four on 2026-12-22: [research/lines.md](research/lines.md).
- A lantern shows in colour and shape what it wants: a glass ball in two halves, one of each colour (for three colours three panes, leaning towards the camera so that all are seen), each with the shape of its light on the glass, and under it a small board with the same shapes. Shapes are hollow while wanted and full when that light has been there, so the halves differ also without colour. A burning lantern has a pale board with a tick. The shapes on the board are at least 14 px on a phone 375 px wide (16 px and more as drawn now).
- Fireflies have a face at the front and the light at the back, with the shape of their colour on it. They are pale, their body a little in the colour of their light, so that they stand out from the night. A light that still has no line stands in a thin ring of its colour; only one that calls for attention gets a heavy ring. A firefly that comes to a lantern rises over it, so that it stays in sight.
- The lit lanterns of a level play the next notes of one tune that ends on the octave.
- Sound is off the first time, with one friendly invitation. Off means off, also for reading aloud. With sound off the speaker in Pip's bubble is struck through; a tap on the bubble then shows a "Sound on" button in it, and the next tap puts the sound on and reads the line. So no tap there is dead, and no sound comes unasked.
- **Extra clear,** a switch of a grown-up (settings, accessibility), off unless it is put on; on by itself where the device asks for more contrast. The night beyond the board steps further back into the mist and loses most of its colour, the edge or line round a figure gets wider, and no stars burst from the lanterns. Nothing else changes.
- Calm motion (the system's setting or the game's own switch) stops bobbing, wings, shaking, the wave of light in a line, the stars and the camera's lean. The card comes after 0.3 seconds, the swarm between two levels is a short fade to night blue, a ring only fades, and a tap makes a flight three times as fast at once. The flight itself stays, because it shows what happens.

## 10. The child test

It runs beside the build, as soon as levels 1 to 10 are online. One or two children of about 7, ten minutes, on a real phone or tablet. The adult says nothing about the rules. No photos, recordings or names.

| Question | Good sign | If not |
| --- | --- | --- |
| Is "arriving together" clear? | Level 4 works without the pale line | See [onboarding.md](onboarding.md) section 8, which leads for this test |
| Does the child see the others fly along? | It looks at them, or waits for them, while drawing | Show only the lights that need the same lantern |
| What changes after a miss? | It draws another route, not a squiggle | More levels with two lights before three |
| Later: are the mirror, the old firefly and the dots clear? | It needs no words | Another picture, or leave the idea out |
| Is the hedgehog clear? | It lets one light fly around | A level where the only thing to learn is the hedgehog |

Not proven until then: that a child of 7 understands any of this, and that it is fun.
