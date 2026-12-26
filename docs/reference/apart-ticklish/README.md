# Lines that may not cross, and ticklish lights: the study

The tools behind [research/crossing-and-bumping.md](../../research/crossing-and-bumping.md). Study quality: use the method, do not copy the code into `tools/`. Run them inside this folder. They use the rules in `src/core/` as they are.

| File | What it does |
| --- | --- |
| `measure.mjs` | How many of the 200 levels have a plan in which lights bump, lines cross, or a line crosses itself, for several distances |
| `child.mjs` | The simulated child of `tools/levels/child.js`, now with drawn lines, fences and bumps |
| `ideas.mjs` | How many flights it needs for the levels of each idea that is in the game |
| `random.mjs <n>` | The same random boards under four rules: plain, apart, ticklish, both. Slow from three lanterns on |
| `find.mjs <apart or ticklish> <lights> <lanterns> <seed> <seconds>` | Random boards where the first idea crosses or bumps, and a roomy plan that does not |
| `fuzz.mjs <seed> <levels>` | Wild scribbles with fences on: no two lines may ever cross. Leaves out the mirror and the old firefly (package P1 tried the old firefly: no crossing) |
| `levels.js` | The ten levels of the trial: 1 to 5 `apart`, 6 to 10 `ticklish`. Good seeds for the first levels of each idea. They did not go through `npm run levels check` |
