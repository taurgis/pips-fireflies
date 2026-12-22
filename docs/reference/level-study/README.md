# The level study

The tools behind [research/levels.md](../../research/levels.md). Node 22, no packages, study quality: use the method, do not copy the code into `tools/`. Run them inside this folder.

| File | What it does |
| --- | --- |
| `geo.mjs`, `solve.mjs` | Shortest ways past bushes and hedges, and an exact solver over plans |
| `gen.mjs`, `ideas.mjs` | Random boards, one maker for each idea |
| `recipes.mjs` | The 20 sets, the two rhythms, and what each of the 200 places asks for |
| `make.mjs <1-4> 4 <seconds>`, `pool.sh` | Make a pool of drafts for a quarter of the places, or for all |
| `choose.mjs` | The card for likeness, the number of tries, the shaky finger; picks 200 into `raw.json` |
| `child.mjs`, `hand.mjs`, `real.mjs` | The simulated child, the shaky finger, a second opinion in the rules of [`../ideas/rules.mjs`](../ideas/rules.mjs) |
| `check.mjs <1-4> 4`, then `sum.mjs` | New numbers with other random seeds |
| `e1.mjs` to `e5.mjs` | The experiments of the report |
| `drafts.mjs` | Turns `raw.json` into [`../level-drafts.json`](../level-drafts.json): the form of `src/contracts.js`, plans that pass the strict check, and a `draft` field with ideas, tries and what is wrong |

In `raw.json`: `same` is twins, `sleeper` sleepyhead, `triple` three colours, `fixed` the old firefly, `order` in turn, `paint` the flower.
