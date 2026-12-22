# The tunes

Eight themes for the music engine of Pip's Wind-Ups (`src/audio/`): `menu`, `garden`, `pond` (in 3/4), `forest`, `snow`, `village`, `cave` and `field`. The owner approved all eight on 2026-12-22. They replace `music/tunes.js` and `music/themes.js` there; the engine itself stays as it is. `tests/` goes to `tests/audio/`; correct the import paths.

- **Origin.** The tunes come from tracks generated with Google Flow Music (AI). They were arranged for this game with software and by AI. We claim no rights in the tunes themselves. The game plays them with its own code; there are no recordings. The README and `THIRD_PARTY_NOTICES.txt` must keep saying this.
- **Built in.** The themes are in `src/audio/music/` now, with their tests in `tests/audio/`. This folder is the copy as it was handed over.
- **The beach has no tune yet** and borrows `pond`.
- The notes are in `tunes.js`. Correct a tune in `src/audio/music/tunes.js`, then run the song test.
- Not checked: how they sound on a real phone or tablet.
