# Lessons from the two earlier games

Pip's Pocket Forts and Pip's Wind-Ups were finished first and improved afterwards. Wind-Ups went through nine audits and about forty fix packages in the days after it was "done". Everything below was a repair there. Here it is a requirement from the first package on. The reports: [Wind-Ups `docs/audit/`](https://github.com/taurgis/pips-wind-ups/tree/develop/docs/audit) and [`docs/progress/`](https://github.com/taurgis/pips-wind-ups/tree/develop/docs/progress).

The last column says which package of [plan.md](plan.md) has to meet it. A package reads the lines with its name before it starts, and its report says how it met them.

## Code

| Lesson | Packages |
| --- | --- |
| Facts that two parts need (campaign, play limits, setting names) live in `src/shared/` from day one | A0 |
| One place writes the save, and nobody changes it in place | P1 |
| `app/` has unit tests from the start, because the screens can be passed in as fakes | P1, D1 |
| A broken animation or sound never ends a level: `board.fly` is caught, every sound has its own `try`, and a timeline drops a step that throws. After a failure the board snaps to the right state | B1, D1 |
| Screens ask `ui/base/` (`isDialogOpen()`, `isCalm()`, `openLayer()`) and never look for each other in the page | A0, U1, H1, S1 |
| Browser tests use `data-key`, not the order of buttons | A0, D1 |
| One file for the lights, one for the tone curve, one constant for each brand colour | A0, G1 |
| Places come from one kit with fixed anchors for Pip, and a test compares their sizes | G1-G4 |
| Dead-code check in production mode too, and copied code is trimmed to what is used | A0 |
| `contracts.js` is type-checked (`checkJs`) from the start. Afterwards it is a package that touches every file | A0 |

## Speed

| Lesson | Packages |
| --- | --- |
| Draw only what moves: full rate while something moves, 30 a second at rest, nothing in calm motion | A0, B1, H1 |
| The shadow map is not redrawn on every frame | A0 |
| Prepare the first level behind the start screen in small steps. Without it the first tap waited about a second on a slow device | B1, D1 |
| Keep the scenery between levels of one place | G1, B1 |
| Free every mesh, texture and instanced mesh on a change of place, with a test | G1-G4, F1 |
| One canvas for all portraits and jars, not one for each picture | R1 |
| The browser test runs in parallel parts, from prepared saves | D1 |
| The crash-report code is not in a build without an address | A0, P1 |

## Picture

| Lesson | Packages |
| --- | --- |
| Up to 2 pixels per CSS pixel on Balanced, with a limit on the total | A0 |
| Ink lines need `inkNormal`, made in `merge()` | F1, G1 |
| Things stand on the ground through a soft contact disc | F1, G1 |
| Signs never cover a face, and never lie under a figure | F1, B1 |
| Movement depends on time, not on frames | B1 |
| Look at every place in greyscale. Direction, sleep and "wants this light" must still read | F1, G1-G4 |

## What a child feels

| Lesson | Packages |
| --- | --- |
| No touch is lost. A finger that lands while something still moves is answered at once: a new line may start during the glide home, and during the flight a tap on the board does nothing visible but Step back and Home work | B1, D1 |
| Accidents can be taken back: Wipe comes back with Step back, and a level left through Home goes on where it was | C1, D1 |
| A tap on Pip always helps | U1, ON |
| Show what went wrong before saying it | B1, ON |
| The bubble never covers the board or a figure | U1 |
| Figures arrive in a short wave, within half a second, and never hold up the finger | B1 |
| Big targets, solid disabled buttons, one button that stands out | A0, U1 |
| The solved card comes low and quickly and leaves Pip and the lanterns in view. Next works from the first frame for a child who has stopped tapping. It comes by itself, where Go was, so a tap on it counts only after half a second without taps, or after two seconds (pips-engine `ui/play/settle.js`): a child who hammered Go skipped the card and what was earned | U1 |
| A finished part has a calm end with two equal buttons, not a push to go on | R1 |
| Rewards only for a real achievement. A toy after every level was built first and taken out again | R1 |
| A finger on the screen shows what will happen before it happens. Here that is the core of the game | B1 |
| Help in steps, never the solution first | C1, ON |

## Start screen, settings, grown-ups

| Lesson | Packages |
| --- | --- |
| Top row: globe, speaker (asks the sound question itself), gear. No card for sound | H1 |
| The name is a drawing of outlines with the game's emblem, not text in a font | BR |
| Loading screen with Pip, in the game's colours, from the first byte | A0, BR |
| The focus ring shows only after the first key | A0 |
| Same names, order and texts for settings and the grown-ups corner as in the other games: play time, the game, saves, accessibility, about | S1 |
| The sum has its own number keys, keeps the same question until it is answered, and closes back to where the child was | A0 (`gate.js`), S1 |
| A break is a nudge, a limit is a limit. "More time" is on the tired card itself, behind the sum | S1, U1 |
| A restore that could not be stored says so, and nothing is changed | P1, S1 |
| Read-aloud is greyed out, with the reason, on a device without a voice of its own | S1 |
| After a crash the question leads through the sum to the switch. It never turns anything on | S1 |

## Installing and updating

| Lesson | Packages |
| --- | --- |
| Never update over an open level, an open dialog or a visible app | P1 |
| Two tabs merge their saves | P1 |
| Installing is offered only in the grown-ups corner, with the steps for iOS and the warning about the backup | S1 |
| A module that fails to load gives a message in the child's language, not a blank page | A0 |
| `overscroll-behavior: none`, launch images for iOS, an icon with Pip's face from the front and the game's object on a flat colour | A0, BR |
| A browser test plays through a real update | P1 |

## Sound

| Lesson | Packages |
| --- | --- |
| Sound is off by default, and a hello answers when it is switched on | A2, H1 |
| Measure loudness: music between -21 and -25 LUFS, effects against their targets, with `tools/sound-levels.mjs` | A2 |
| Pip never talks over a sound that tells something | A2 |
| Every effect can be heard on a small speaker | A2 |
| The context falls asleep and hangs on phones: keep the watch that wakes it | A2 |
| Every button has exactly one sound | A2, D1 |

## Legal and privacy

| Lesson | Packages |
| --- | --- |
| Licence, notices (font and Workbox included) and README are complete and true at the first deploy | A0 |
| The AI origin of the tunes is named in README and notices in the same push that adds them | done here, A0, A2 |
| No contact with other servers. Speech only from the device itself | A0, A2 |
| A backup never turns crash reports on | P1 |
| The app gets a privacy page of its own, built from what the build really does. That is a later step for the owner | X1 |

## Way of working

| Lesson |
| --- |
| One owner per file, stubs first, under 400 lines. Forts had four files of 1,000 to 2,500 lines, and nearly every merge conflict was in them |
| iOS 15 from the first commit, checked by a lint rule |
| Documents fall behind unless the change that makes one wrong also corrects it, in the same push |
| Screenshots and measurements stay out of the repository. Forts grew by 143 MB of them |
| Check what a level teaches, not only that it can be won |
| Say what was not checked. A phone-sized browser is not a phone, draw calls are not frames per second, and loudness is not pleasantness |
| What improves one Pip game may suit the others. Each report has a line about it |
