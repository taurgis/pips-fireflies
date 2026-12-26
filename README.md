# Pip's Fireflies

Can you light every lantern tonight?

A 3D puzzle game for children of about 7. Draw a line for each firefly. They all leave at the same moment, and when the right lights reach a lantern together, it lights up. No ads, no tracking, no accounts.

![The start screen, three levels and the map of the night, on a phone](docs/pictures/screens.jpg)

**Play it:** <https://taurgis.github.io/pips-fireflies/>. It works on a phone, a tablet and a computer, in 16 languages, and offline after the first visit. It can be added to the home screen. What it keeps on your device is on the [privacy page](https://taurgis.github.io/pips-fireflies/privacy.html).

- 200 levels in eight places of the night: the garden, the pond, the mushroom wood, the beach by moonlight, the snow, the village roofs, the cave and the clouds.
- New ideas come one at a time, such as a sleeping hedgehog, a flower, a sleepyhead firefly and a mirrored line. Near the end come little fences that lines may not cross, and ticklish fireflies.
- Draw with a finger, a mouse or the keyboard.

**Status:** all 200 levels can be played. Still to come: a test with a child ([docs/playtest.md](docs/playtest.md)). No native speaker has read the fourteen languages besides Dutch and English.

| Document | What it answers |
| --- | --- |
| [docs/how-to.md](docs/how-to.md) | Where each kind of change lives and what checks it |
| [docs/plan.md](docs/plan.md) | The record of the build: the work packages, their order and what "done" meant |
| [docs/design.md](docs/design.md) | What the game is: rules, ideas, places, Pip, screens |
| [docs/onboarding.md](docs/onboarding.md) | How the first levels teach "together", what a miss shows, when Pip helps |
| [docs/architecture.md](docs/architecture.md) | How the code is split, the budgets, and the contracts between the parts |
| [docs/level-plan.md](docs/level-plan.md) | 200 levels: what each part brings and when a level is good enough |
| [docs/playtest.md](docs/playtest.md) | How an adult tries the game with a child |
| [docs/lessons.md](docs/lessons.md) | What the two earlier Pip games taught us, as requirements |
| [docs/research/](docs/research/) | Sources, measurements and what is still unproven |
| [docs/progress/](docs/progress/) | What each package built, how it was checked and what is still unproven |
| [docs/reference/](docs/reference/) | Tested rules, level drafts, tunes and the first sketch of the places |

```bash
npm ci
npm run dev                             # the game, on this computer
npm run verify                          # every check, and the build
npm run e2e                             # the built game in a real browser (needs: npx playwright install chromium)
npm run images                          # icons, launch images, name and pictures of the game
node docs/reference/rules/check.mjs     # the rules, on eight example levels
node docs/reference/ideas/check.mjs     # the six further ideas
```

## Credits

The 3D models, places, icons and sound effects are made by the game's own code and tools. The tunes of the music themes come from tracks generated with Google Flow Music (AI). They were arranged for this game with software and by AI. We claim no rights in the tunes themselves. The game plays them with its own code; there are no recordings. Parts of the code come from [Pip's Wind-Ups](https://github.com/taurgis/pips-wind-ups) and [Pip's Pocket Forts](https://github.com/taurgis/pips-pocket-forts), by the same author.

## Licence

The code is released under the [MIT License](LICENSE). The name "Pip's Fireflies" is not covered by that licence; please give a fork its own name.
