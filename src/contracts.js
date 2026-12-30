/**
 * @file Shared types and conventions (docs/architecture.md section 2).
 * One package at a time owns this file (docs/plan.md, "Shared files"). A change is a small
 * commit of its own, pushed before any code depends on it.
 *
 * The types are JSDoc only. Use them in a comment:
 * `@param {import("./contracts.js").Level} level`
 */

/* ---------------------------------------------------------------- level data */

/**
 * World units, shared by the rules, the places and the board. The board is `w` x `h` with its
 * middle at [0, 0]. x runs to the right, z towards the camera (down on the screen), y is up and
 * 0 is the ground. A light flies one unit per step, and one step is the distance between two
 * white shapes on a line.
 */
/** @typedef {[number, number]} Point  x, z */
/** A line as it was drawn: points about 0.12 apart, the first one at the light's home. */
/** @typedef {Point[]} Path  never more than `MAX_POINTS` of core/path.js, so buffers can be made once */

/** @typedef {'yellow'|'blue'|'red'|'green'} Color  each with its own shape: star, drop, heart, square */
/** @typedef {'garden'|'pond'|'forest'|'beach'|'snow'|'roofs'|'cave'|'clouds'} PlaceName */

/** `given`: its line is there from the start and the child does not have to draw it. It holds the
 *  points the line goes through, like `plan`. `asleep`: it sets off when another light passes its
 *  bed. `mirrors`: it flies the line of that light with left and right swapped. `route`: the old
 *  firefly, which always flies this round. Nobody draws a line for the last two. */
/** @typedef {{ at: Point, color: Color, given?: Point[],
 *              asleep?: boolean, mirrors?: number, route?: Path }} Fly */
/** `needs` holds the colours of the lights that have to arrive together: two or three, and twice the
 *  same colour asks for two different lights of it. `n`: the lanterns light in this order. */
/** @typedef {{ at: Point, needs: Color[], n?: number }} Lamp */
/** What a line slides past. A bush, stone or snowman is [x, z, radius]. A hedge or a row of stones
 *  runs between two points: [x1, z1, x2, z2, half its width]. */
/** @typedef {[number, number, number] | [number, number, number, number, number]} Rock */

/**
 * What a level teaches (docs/onboarding.md). Every field but `idea` is optional.
 * `idea`: what the save keeps the help for ('draw', 'start', 'together', 'on', 'order', 'glow',
 * 'hedgehog', ...). `say`, `ask` and `win`: message keys of Pip's line at the start, after his own
 * try, and when the level is solved. `hand`: the light at which a hand shows how to drag, at once.
 * `auto`: the flight starts by itself as soon as every light has a line. `demo`: Pip tries first and
 * misses. He draws `lines` (points like `plan`, one list for each light) and asks the child to mend
 * the line of light `redo`; `show`: a pale line there, with a hand along it. `wipe`: more than one
 * of his lines is wrong, so he takes them all away again and the child draws the board (level 121).
 */
/** @typedef {{ idea: string, say?: string, ask?: string, win?: string, hand?: number, auto?: true,
 *              demo?: { lines: Point[][], redo: number, wipe?: true, show?: Point[] } }} Lesson */

/** @typedef {'show'|'use'|'twist'|'breather'|'stretch'|'sly'|'mix'|'peak'|'feast'} Role */

/**
 * `plan`: for every light the points of a line that solves the level. The checker proves it, and
 * the help draws it. A light that nobody draws has an empty plan. `light`: how long a line may
 * become, the same for all; without it there is no limit and no bar. `warm`: a kinder window for this
 * level, in steps; without it 2. The strict check never uses it. `role` is the place in the rhythm of
 * ten, `dots` how much thinking it asks (docs/level-plan.md). A new idea adds an optional field here;
 * without it nothing changes. `apart`: the drawn lines may not cross (`core/apart.js`). `ticklish`: lights
 * that touch on the way giggle and cannot fly on (`core/flight/bumps.js`). Never both in one level.
 */
/** @typedef {{ id: number, place: PlaceName, w: number, h: number,
 *              flies: Fly[], lamps: Lamp[], rocks: Rock[],
 *              sleepers?: { at: Point }[], flowers?: { at: Point, color: Color }[],
 *              light?: number, warm?: number, apart?: true, ticklish?: true,
 *              plan: Point[][], role: Role, dots: 1|2|3,
 *              lesson?: Lesson }} Level */

/* ---------------------------------------------------------------- the rules */

/** One light at one lantern: it comes `s` steps after the start and shines there until step `until`.
 *  Later than `s` only for a light that flies circles there. */
/** @typedef {{ fly: number, s: number, until: number }} Arrival */

/**
 * What happens with one lantern. `visits[k]` are the arrivals in the colour `needs[k]`. `best` is
 * the group that comes closest together, in `needs` order: `gap` steps between the one that was gone
 * first and the last one that came, and `s` the moment they count. `best` is null when a colour never comes.
 */
/** @typedef {{ visits: Arrival[][], best: { gap: number, pair: Arrival[], s: number } | null, lit: boolean }} LampResult */

/** Things that happen on the way, in order of `s`: a light warms a lantern (`side` in `needs`),
 *  a lantern lights up, the warmth of a first light runs out before the other is there ('out', at
 *  its arrival plus the window, with the `side` it warmed), a flower paints a light, a sleepyhead gets up, the hedgehog wakes,
 *  two ticklish lights bump. */
/** @typedef {{ s: number, type: 'glow'|'lit'|'out'|'paint'|'up'|'wake'|'bump', flies?: number[], lamp?: number, side?: number,
 *              fly?: number, color?: Color, nest?: number }} FlightEvent */

/**
 * Everything that will happen with these lines (`core/flight.js`). The preview under the finger,
 * the flight itself, the help and the level tools all read this, so they can never disagree.
 * `why`: 'win'; 'bump', two ticklish lights touched before anything else went wrong; 'wake', the hedgehog woke; 'abed', a sleepyhead was never fetched; 'alone', a lantern
 * did not get all its lights; 'late', they came too far apart; 'order', a lantern had its lights
 * before its turn. `tracks[i]`: the line of light i, its length at every point, the step at which it
 * sets off (`from`, 0 unless it slept, Infinity when it never gets up), and its colour from when on.
 */
/** @typedef {{ ok: boolean, why: 'win'|'bump'|'wake'|'abed'|'alone'|'late'|'order', lamps: LampResult[],
 *              bumps: { s: number, flies: [number, number], at: Point }[],
 *              nests: ({ s: number, flies: number[] } | null)[], events: FlightEvent[], end: number,
 *              tracks: { path: Path, len: number[], from: number, end: number, hues: { s: number, color: Color }[] }[] }} Flight */

/**
 * What went wrong, facts only (`core/miss.js`). The one lantern the child can do most about.
 * `first` came first and waited `gap` steps. `other` came too late or never; `at` is where it was
 * when `first` was there, for the white circle on its line. With 'wake': the nest and its lights.
 * `s` is the moment to go back to and hold: the first one is there, the other still on its way.
 * `rest` is what was left of its line, from `at` to the lantern. `spent`: it never came because its
 * limited light ran out. With several dark lanterns: the earliest moment that went wrong.
 * With 'bump': the two `flies`, `at` between them. With 'abed': `other.fly` is the light in bed. With 'order': `before` had to burn first.
 */
/** @typedef {{ why: 'bump'|'wake'|'abed'|'alone'|'late'|'order', at?: Point, before?: number, lamp?: number, first?: Arrival & { color: Color },
 *              s?: number,
 *              other?: { fly: number, color: Color, at: Point | null, rest?: Path, spent?: true }, gap?: number,
 *              nest?: number, flies?: number[] }} Miss */

/** What the help shows at each step: a lantern that can light first; one whole line, pale and dashed,
 *  for the child to draw over; all lines. */
/** Step 1 with a `bed`: a light that the lines leave asleep, which is shown in the lantern's place.
 * @typedef {{ step: 1, lamp: number, bed?: number } | { step: 2, fly: number, path: Path } | { step: 3, paths: Path[] }} Help */

/** What a finger landed on: a light (`from` 0), the end of a line, or a line halfway. */
/** @typedef {{ fly: number, from: number }} Grab */
/** What a tap means (`core/session/tap.js`): choose a light (`on`: to take her line further from its end,
 *  else to draw it anew), be done with her line, or take it straight on to a point.
 *  @typedef {{ kind: 'choose', fly: number, on?: boolean } | { kind: 'done' } | { kind: 'piece', fly: number, to: Point }} Tapped */

/**
 * Drawing one line. `to` adds where the finger is now. `spent` is how much of the limited light is
 * used, 0 to 1, or null. `empty`: the light is used up, the line does not grow any more. `end`
 * keeps the line, or drops one that is too short to mean anything; `cancel` puts back the old one.
 */
/** `blocked`: the light whose line is in the way of the finger, where lines may not cross.
 * @typedef {{ readonly fly: number, to(p: Point): { path: Path, spent: number|null, empty: boolean, blocked: number|null },
 *              end(): Path | null, cancel(): void }} Stroke */

/**
 * One level being played (`core/session.js`). `paths[i]` is null while light i has no line; a
 * light that nobody draws or whose line is given cannot be grabbed, and `ready` does not wait for the first. `undo`
 * takes back the last change of a line (`forGood`: not to be put forward), `redo` puts it forward again, and a new change
 * keeps what was taken back within reach of `undo`. `clear` wipes all drawn lines and can be undone. `flight`
 * works out what the lines would do now. `look` goes on with the study of the level for some
 * milliseconds, so that help never waits for it. `help` goes one step further each time. At step 2 the
 * light's own line makes way for the pale one, which is not a line: `ready` stays false until the
 * child draws. At step 3 all lines are put down. `demo` puts down Pip's lines of the lesson and
 * returns their flight; it is not an attempt. Each of these is one change that `undo` takes back. `launch` counts the attempt and returns the same.
 * `again`: the two lights that bumped in the last launch, until a line changes; `ready` waits for that, and one
 * new line is enough. `snapshot` is what a level that is left half way needs to go on: `start` are the lines the level opened with.
 */
/** @typedef {{ start: (Path|null)[], lines: (Path|null)[], history: (Path|null)[][], ahead: (Path|null)[][],
 *              attempts: number, helped: number }} Snapshot */
/** What the visit of `core/feats.js` has seen. `before`: the drawn lines of the last miss. */
/** @typedef {{ launches: number, misses: number, step: number, oneChange: boolean, before: Path[]|null }} Seen */
/** A half-played level as saved (`core/session/saved.js`): every different line once, and rows that
 *  say which light has which. -1: no line, -2: as the level opens. `of`: which level it was. `ahead`: the steps forward. */
/** @typedef {{ level: number, of: string, lines: number[][], now: number[], steps: number[][],
 *              ahead?: number[][], helped: number, attempts: number,
 *              seen: { launches: number, misses: number, step: number, oneChange: boolean, before: number[]|null } }} Halfway */
/** @typedef {{ level: Level, readonly paths: (Path|null)[],
 *              grab(p: Point, room: number): Grab | null, begin(grab: Grab): Stroke,
 *              undo(how?: { forGood?: boolean }): boolean, redo(): boolean, clear(): boolean, flight(): Flight, launch(): Flight,
 *              look(ms: number): void, help(): Help, demo(): Flight | null, readonly helped: number, readonly attempts: number,
 *              readonly again: readonly number[], readonly ready: boolean, readonly canUndo: boolean, readonly canRedo: boolean,
 *              readonly solved: boolean, snapshot(): Snapshot }} Session */

/* ---------------------------------------------------------------- the picture */

/** @typedef {'high'|'balanced'|'saver'} QualityPreset */

/** Made by `render/engine/Engine.js`: `createEngine(canvas, { quality })`. `nextLevel` is the one
 *  moment at which automatic quality may go up. `render(false)` is a picture at the resting rate.
 *  `warm(part)` draws one child of the scene into a single pixel, so that the first real picture
 *  of it does not wait for its programs, shadows and buffers. `compile()`: all programs of the scene.
 *  `setPlace`: what a place asks of the picture, so that the board stands out; null for none. */
/** @typedef {{ canvas: HTMLCanvasElement, renderer: any, scene: any, camera: any,
 *   readonly preset: QualityPreset, readonly width: number, readonly height: number,
 *   readonly beat: number,
 *   resize(): void, setQuality(preset: QualityPreset): void, nextLevel(): void,
 *   setBackground(color: number): void, setPlace?(place: PlaceLook | null): void, setExtraClear?(on: boolean): void, warm?(part: any): void, compile?(): Promise<unknown>, render(lively?: boolean): void, dispose(): void }} Engine */

/**
 * The scenery of one part of the night (`render/places/<name>.js`). `build` gives everything that
 * stays from level to level, in at most two meshes. `rocks` gives the obstacles of one level, one
 * mesh. `glow`: how strongly light shows on this ground, 1 in the cave and under 0.7 on snow and
 * sand, where light is painted and not added. `steps` does ahead what `build` needs, in small
 * pieces, for a warm-up; `build` works without it. `look`: how the board stands out from it.
 */
/** @typedef {import('pips-engine/look/place.js').Place} PlaceLook */
/** @typedef {{ background: number, glow: number, look?: PlaceLook, build(preset: QualityPreset): any,
 *              rocks(rocks: Rock[], preset: QualityPreset): any,
 *              steps?(preset: QualityPreset): Iterable<() => unknown> }} Place */

/** Space in CSS pixels that the buttons take, which the camera keeps free. */
/** @typedef {{ top: number, right: number, bottom: number, left: number }} Insets */
/** A point in viewport CSS pixels, like `event.clientX` and `clientY`. */
/** @typedef {{ x: number, y: number }} ScreenPoint */

/** Moments the board reports while the lights fly, so that sound stays in step with the picture. */
/** @typedef {'leave'|'glow'|'lit'|'out'|'paint'|'up'|'wake'|'bump'} Cue */

/** @typedef {'talk'|'cheer'|'point'|'oops'|'tired'|'wave'} PipMood */

/**
 * Made by `render/scene/BoardScene.js`: `createBoard(engine)`.
 * `load` shows a level with its lines. `lines` draws the lines of a flight; with `live` every light
 * stands `s` steps along its own line, which is how the others fly along with the finger.
 * `goHome` lets them glide back. `fly` plays the whole flight and resolves when it is over.
 * `miss` goes back to the moment `miss.s`, holds it there for 2.6 to 3 s and resolves; only then come
 * the words. The lights glide home, and the circle and the piece that was left stay until null.
 * `help` lights up a lantern or shows a pale line until null. `teach` shows the hand of a lesson or
 * draws Pip's lines, and resolves when they are there; the game then lets them fly as always. Null
 * takes the hand away. `skip` ends a held picture or a demonstration at once.
 * `toGround` turns a screen point into a point of the board; `unitsFor` a length in CSS pixels
 * into world units, for the size of a fingertip. `poke`: a finger on Pip is answered; true if it
 * was on him.
 * `arrive` brings the figures of a new level in, within 0.45 s. `goodNight` ends a finished part.
 * `ask` makes these lights call for a moment: Go was tapped while they have no line.
 * `hurry` makes the rest of the flight go by three times as fast. `party` cheers, bursts stars from
 * the lanterns and leans the camera in; `setInsets` then glides to where the card needs the board.
 * `prepare` does ahead what the first level needs, in steps of at most 50 ms. `ahead` makes the
 * scenery of another place in such steps without showing it, so that a change of place is short;
 * given a level that is to come, its bushes and stones too.
 * The lines of the lights in `again` are pale: one of them has to be drawn again.
 * `lively`: something moves, every frame is drawn. Otherwise 30 pictures a second, none when
 * `calm`. Any movement the board cannot see for itself asks for frames with `stir`.
 */
/** @typedef {{
 *   load(level: Level, flight: Flight, place: Place): void,
 *   lines(flight: Flight, live?: { fly: number, s: number } | null, again?: readonly number[]): void,
 *   goHome(): void,
 *   fly(flight: Flight, onCue?: (cue: Cue, detail?: { lamp?: number, side?: number, nth?: number, of?: number, color?: Color }) => void): Promise<void>,
 *   miss(miss: Miss | null): Promise<void>, help(help: Help | null): void,
 *   teach(lesson: Lesson | null): Promise<void>, skip(): void,
 *   toGround(x: number, y: number): Point, unitsFor(pixels: number): number,
 *   poke?(x: number, y: number): boolean,
 *   screenOf(what: { fly: number } | { lamp: number } | { at: Point } | 'pip'): ScreenPoint,
 *   arrive(newPlace?: boolean): Promise<void>, goodNight(): Promise<void>, party(): void,
 *   hurry(): void,
 *   prepare(level: Level, place: Place): Iterable<() => unknown>,
 *   ahead?(place: Place, level?: Level): Iterable<() => unknown>,
 *   setCalm(calm: boolean): void, setExtraClear(on: boolean): void, setQuality(preset: QualityPreset): void, setInsets(insets: Insets): void,
 *   pipMood(mood: PipMood): void, ask?(flies: readonly number[]): void, update(dt: number): void,
 *   readonly lively: boolean, readonly calm: boolean, stir(seconds?: number): void, dispose(): void
 * }} Board */

/** Made by `input/DrawInput.js`: `createDrawInput(canvas, handlers)`. One finger draws, others are
 *  ignored. `onMove` gets every point between two frames. `onCancel`: the system took the finger.
 *  The keyboard uses the same calls; `stops` gives the lights that can be drawn, so that a number
 *  key can choose one. `moving`: a finger that took nothing when it came down has begun to draw.
 *  `onTap`: a finger came down and up without moving; what it had taken is given back first. */
/** @typedef {{ onDown(x: number, y: number, moving?: boolean): boolean, onMove(points: ScreenPoint[]): void,
 *              onUp(): void, onCancel(): void, onTap?(x: number, y: number): void, stops?(): ScreenPoint[] }} DrawHandlers */
/** `ring`: shows where the focus is among the buttons over the board (`app/board-stops.js`); null takes it away. */
/** @typedef {{ ring(point: ScreenPoint | null): void, setEnabled(enabled: boolean): void, release(): void,
 *              dispose(): void }} DrawInput */

/** A part of the canvas, in CSS pixels from its upper left corner. */
/** @typedef {{ x: number, y: number, width: number, height: number }} CanvasBox */

/** Pip on the start screen and the light jars, in one canvas (`render/stage/StageView.js`).
 *  `showPip`: Pip in `place`, with up to three of the `jars` beside him (names from core/feats.js).
 *  On the start screen the canvas is the whole screen and `resize` gets `room`, the part that is
 *  Pip's, and `name`, where the name stands: then the place itself is around him, with its land
 *  behind, and what lies behind the name is kept dark. Without `room` (the jar page) he sits on a
 *  mound. `setQuality` comes before `showPip`. `leave` frees what the place made.
 *  `rest`: a level is up and the canvas is off the page; it gives its picture buffers back until the next
 *  `resize`.
 *  `update` does ahead what a screen needs, one small step at a time, before anything moves;
 *  `settled` says that everything has come in. */
/** @typedef {{ showPip(place?: PlaceName, jars?: string[]): void,
 *              showJars(places: () => ({ key: string } & CanvasBox)[]): void,
 *              act(key?: string): void, setCalm(calm: boolean): void, update(dt: number): void,
 *              setQuality?(choice: 'auto'|QualityPreset): void, leave?(): void, rest?(): void,
 *              resize(room?: CanvasBox|null, name?: CanvasBox|null): void, dispose(): void,
 *              readonly lively: boolean, readonly settled: boolean }} StageView */

/* ---------------------------------------------------------------- the screens */

/** @typedef {import('./contracts-sound.js').SoundName} SoundName */

/** What a solved level brought, never more than one: a part of ten that is now lit, or the first
 *  time of a clever moment (a name from core/feats.js). */
/** @typedef {{ part: number } | { feat: string }} Earned */
/** Today's time is used up, it is time for a short break, or neither. */
/** @typedef {'limit'|'break'|null} Rest */

/**
 * Made by `ui/play/index.js`: `createPlayUi(root, callbacks)`.
 * The coach (`ui/play/coach.js`) decides what Pip says and when he helps. `onHelp` asks the game
 * for the next step of help, shows it and gives it back (the step number alone also works, but then
 * Pip cannot name the light). `known(idea)` says how often an idea went well without help, 0
 * to 9 (from 2 on it is known), and `onKnown` stores it. `paths` gives the lines on the board, for
 * what Pip says about them. `onNudge` shows a hand that makes a short stroke at light `fly`.
 * `missed` with 0 attempts is the miss of Pip's own try. `skip` is asked first at a tap on Pip:
 * true when the tap ended a held miss or Pip's try, and then it does nothing else. `helped`: the
 * step of help this visit to the level already had, when it goes on where it was.
 */
/** @typedef {{
 *   onGo(): void, onUndo(): void, onRedo(): void, onClear(): void, onHelp(): Help['step'] | Help,
 *   paths?(): readonly (Path|null)[], onNudge?(fly: number): void,
 *   onNext(): void, onOther(): void, onAgain(): void, onHome(): void, onMap(): void,
 *   onMoreTime(granted: () => void): void,
 *   known(idea: string): number, onKnown(idea: string, level: number): void,
 *   onReadAloud(text: string): void, canReadAloud(): boolean, readingSilenced(): boolean,
 *   onSoundOn(): void,
 *   leftHanded(): boolean, locate(what: { fly: number } | { lamp: number } | 'pip'): ScreenPoint,
 *   onPipSay(text: string, mood: PipMood): void, skip?(): boolean, helped?(): number
 * }} PlayCallbacks */

/** `sync` after every change of a line. `drawing`: a finger is drawing, so the bubble makes room;
 *  `spent` fills the light bar. `flying`: the lights are on their way. `covers`: what a card takes of
 *  the screen that the board must stay clear of (the end of a part; on an upright screen also a card about resting). `isNew` at a start: never solved before, so the buttons that
 *  are not of use yet stay away (docs/onboarding.md section 2). `missed` comes after `board.miss`.
 *  In `solved`, `last`: nothing comes after this level. `more`: but the night goes on in a later
 *  version, so the card does not say that all of it is lit. */
/** @typedef {{
 *   start(level: Level, resumed?: boolean, isNew?: boolean): void,
 *   sync(state: { drawn: number, total: number, ready: boolean, canUndo: boolean, canRedo: boolean }): void,
 *   drawing(state: { fly: number, color: Color, spent: number|null, empty: boolean } | null): void,
 *   blocked(fly: number, other: number): void,
 *   flying(on: boolean): void,
 *   missed(miss: Miss, attempts: number): void,
 *   partying(on: boolean): void,
 *   solved(result: { isNew: boolean, last: boolean, rest: Rest, earned: Earned|null, other: number|null, more?: boolean }): void,
 *   pipSays(key: string, mood?: PipMood): void, pipSaysAfter(key: string, mood?: PipMood): void,
 *   pipAt(point: ScreenPoint): void, hold(held: boolean): void, covers(): Partial<Insets> | null,
 *   update(dt: number): void, close(): void
 * }} PlayUi */

/** Made by `ui/home/index.js`: `createHome(root, callbacks)`; `open('start'|'map'|'jars')`.
 *  `onLayer` puts a screen on the device's back button and returns what takes it off again.
 *  `onSettled`: the figures of the start screen have all come in, so heavy work may start without
 *  making them stutter. Called once. */
/** @typedef {{
 *   getState(): { solved: number[], feats: string[], newest: Earned|null, muted: boolean,
 *                 soundChosen: boolean, updateReady: boolean, levels: Pick<Level, 'id'|'place'|'dots'>[], evening: boolean,
 *                 quality?: 'auto'|QualityPreset },
 *   onPlay(levelId: number): void, onSettings(): void, onLanguage(): void, onSound(muted: boolean): void,
 *   onUpdate(): void, onSfx(name: SoundName): void, onReadAloud(text: string): void, canReadAloud(): boolean,
 *   onLayer(kind: string, onBack: () => void): () => void, createStage(canvas: HTMLCanvasElement): StageView,
 *   onSettled?(): void
 * }} HomeCallbacks */

/**
 * What `ui/settings/` asks of `app/`. `getSave` is read on every redraw, `onChange` applies and
 * stores a patch at once. `onImport` answers 'ok', 'invalid' or 'storage_failed'. `privacyPage`
 * is the address of the privacy page, absent or '' while there is none: then no link is shown.
 *
 * @typedef {{
 *   getSave(): Record<string, any>,
 *   onChange(patch: Record<string, any>): void,
 *   onReset(): void,
 *   onExport(): string,
 *   onImport(text: string): 'ok'|'invalid'|'storage_failed',
 *   storageWorks(): boolean,
 *   hasVoice(): boolean,
 *   onVoices(listener: () => void): void,
 *   onSfx(name: SoundName): void,
 *   installWay(): InstallWay,
 *   offlineReady(): boolean,
 *   onInstall(): void,
 *   onInstallChange(listener: () => void): void,
 *   crashAvailable(): boolean,
 *   privacyPage?(): string,
 *   onExtraTime(): void,
 *   onLayer(kind: string, onBack: () => void): () => void,
 *   onClose(): void
 * }} SettingsCallbacks */

/** What `ui/prompts/` asks of `app/`. `privacyPage` as for the settings. */
/**
 * @typedef {{
 *   onLayer(kind: string, onBack: () => void): () => void,
 *   onReadAloud(text: string): void, canReadAloud(): boolean, privacyPage?(): string
 * }} PromptCallbacks */

/**
 * Made by `ui/prompts/index.js`: `createPrompts(callbacks)`, what lies over the start screen.
 * `tired`: today's time is up; `onMoreTime` leads to the sum. `added`: more time was given.
 * `askGrownUp` runs `onPass` only after the right answer. `crash`: the question after a crash.
 *
 * @typedef {{
 *   askGrownUp(onPass: () => void): void,
 *   tired(actions: { onMoreTime(): void }): void,
 *   added(actions: { onPlay(): void }): void,
 *   crash(answers?: { onGrownups(): void, onNo(): void }): void
 * }} Prompts */

/** Made by `ui/settings/index.js`: `createSettings(root, callbacks)`; `open('settings'|'grownups'|'language')`.
 *  `open('grownups', { part })` asks the sum, then opens 'time', 'game', 'saves', 'access' or 'about'. */
/** @typedef {{ open(name: string, options?: { part?: string }): void, close(): void }} Screen */

/** The device's own way to install the game (`platform/install.js`). */
/** @typedef {'prompt'|'ios'|'browser'|'installed'} InstallWay */

export {};
