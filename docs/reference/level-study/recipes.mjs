// 20 sets of 10. NEW: what a set brings. MIX: the bundles of its levels, used in turn.
export const SETS = [
  { name: 'Meet', mix: [[]] }, { name: 'Three lights, short glow', mix: [[]] },
  { name: 'Twins', fresh: 'same', mix: [['same']] }, { name: 'Hedgehog', fresh: 'hedgehog', mix: [['hedgehog']] },
  { name: 'Mix 1', mix: [['same'], ['hedgehog'], []] }, { name: 'Sleepyhead', fresh: 'sleeper', mix: [['sleeper']] },
  { name: 'Mix 2', mix: [['sleeper'], ['hedgehog'], ['same']] }, { name: 'Mirror pond', fresh: 'mirror', mix: [['mirror']] },
  { name: 'Three-colour lantern', fresh: 'triple', mix: [['triple'], ['triple', 'same'], ['triple', 'hedgehog']] }, { name: 'Mix 3', mix: [['mirror'], ['triple', 'sleeper'], ['same']] },
  { name: 'Old firefly', fresh: 'fixed', mix: [['fixed']] }, { name: 'Mix 4', mix: [['fixed', 'same'], ['sleeper', 'triple'], ['mirror', 'sleeper']] },
  { name: 'One, two, three', fresh: 'order', mix: [['order']] }, { name: 'Mix 5', mix: [['order'], ['fixed', 'sleeper'], ['mirror']] },
  { name: 'Colour flower', fresh: 'paint', mix: [['paint']] }, { name: 'Mix 6', mix: [['paint', 'sleeper'], ['order', 'sleeper'], ['same', 'triple']] },
  { name: 'Mix 7', mix: [['fixed', 'hedgehog'], ['mirror', 'order'], ['paint']] }, { name: 'Mix 8', mix: [['same'], ['paint', 'hedgehog'], ['fixed', 'triple']] },
  { name: 'Mix 9', mix: [['order', 'triple'], ['mirror', 'fixed'], ['paint', 'sleeper']] }, { name: 'Festival', mix: [['same', 'triple'], ['fixed', 'paint'], ['sleeper', 'hedgehog'], ['mirror', 'triple']] },
];
export const A = ['show', 'use', 'twist', 'breather', 'stretch', 'sly', 'breather', 'mix', 'peak', 'feast'];
export const B = ['show', 'use', 'sly', 'stretch', 'breather', 'twist', 'mix', 'breather', 'peak', 'feast'];
/** Pairs that gave almost no fair levels in the trial. */
export const CLASH = ['hedgehog+same', 'hedgehog+mirror', 'order+same', 'same+sleeper', 'mirror+same'];
/** Places where the first choice of ideas gave no fair level in tens of thousands of boards. */
const FIX = { 169: ['fixed', 'hedgehog'], 196: ['triple'], 199: ['fixed', 'same'] };
const clash = (a, b) => CLASH.includes([a, b].sort().join('+'));
export function place(n) { // 1..200
  const PLAIN = typeof process !== 'undefined' && process.env.PLAIN; if (PLAIN) for (const q of SETS) { q.mix = [[]]; q.fresh = null; }
  const s = Math.floor((n - 1) / 10), k = (n - 1) % 10, set = SETS[s]; const role = (s % 2 ? B : A)[k]; let ideas = set.mix[k % set.mix.length];
  if (set.fresh && (k < 2)) ideas = [set.fresh]; if (role === 'show' || role === 'use' || role === 'breather') ideas = ideas.slice(0, 1);
  if (role === 'mix' && ideas.length < 2 && s > 2) { const old = [...new Set(SETS.slice(0, s).map((q) => q.fresh).filter(Boolean))].filter((x) => !ideas.includes(x) && !ideas.some((i) => clash(i, x))); if (old.length) ideas = [...ideas, old[(s * 7 + k) % old.length]].slice(0, 2); }
  if (FIX[n]) ideas = FIX[n];
  const late = s / 19; // 0 at the start, 1 at the end
  const L = { show: [2, 2, 1, 2], use: [2, 3, 2, 2], twist: [2, 3, 2, 3], breather: [2, 3, 2, 3], stretch: [3, 3 + (s > 6), 3, 3], sly: [2, 3, 2, 2 + (s > 3)], mix: [3, 3, 2, 3], peak: [3, 3 + (s > 4), 3, 3 + (s > 8)], feast: [3, 3 + (s > 2), 3, 3 + (s > 4)] }[role].slice();
  if (n <= 3) { L[0] = 2; L[1] = 2; L[2] = 1; L[3] = 1; } else if (s === 0) { L[0] = 2; L[1] = 2; L[2] = role === 'show' ? 1 : 2; L[3] = 2; if (role === 'feast') { L[1] = 3; } }
  if (ideas.includes('same') || ideas.includes('triple')) { L[0] = Math.max(L[0], 3); L[1] = Math.max(L[1], 3); } if (ideas.includes('order') || ideas.includes('mirror')) L[2] = Math.max(2, L[2]);
  if (ideas.includes('mirror') && ideas.length > 1 && !ideas.includes('order')) { L[0] = L[1] = 3; } if (ideas.includes('same') && ideas.includes('triple')) { L[0] = 4; L[1] = 4; } if (ideas.includes('paint')) { L[0] = Math.max(3, L[0]); L[1] = Math.max(L[0], L[1]); } if (role === 'show' && ideas[0] === 'mirror') { L[2] = L[3] = 1; }
  // two ideas, or lights that can swap jobs, already give many possibilities: keep the board small
  if (ideas.length > 1 || ideas.includes('same')) { if (role === 'peak') { L[1] = L[0]; L[2] = 2; L[3] = 3; } else if (role !== 'show') { L[2] = 2; L[3] = 2; L[1] = L[0]; } }
  const deep = s >= 2; // from set 3 on some levels have to beat the one trick
  const R = { show: { ch: [0, 0], guess: [0.2, 1] }, use: { ch: [0, 1], guess: [0.2, 1] }, twist: { ch: [1, 2], guess: [0.08, 0.6] }, breather: { ch: [0, 1], guess: [0.3, 1] }, stretch: { ch: [1, 3], guess: [0.05, 0.4] }, sly: { ch: [1, 3], guess: [0.03, 0.5], trick: deep ? false : undefined }, mix: { ch: [1, 3], guess: [0.05, 0.45] },
    peak: { ch: [deep && s > 8 ? 2 : 1, 4], guess: [0.01, 0.25 - 0.12 * late], trick: deep ? false : undefined }, feast: { ch: [0, 1], guess: [0.12, 1] } }[role];
  // more choices on the board: a random try is right less often, also on an easy one
  if (['show', 'use', 'breather', 'feast'].includes(role) && ideas.some((i) => ['same', 'sleeper', 'paint', 'triple', 'order'].includes(i))) R.guess = [0.05, 1]; if (role === 'peak' && (ideas.includes('paint') || ideas.length > 1)) R.ch = [1, 4]; if (n <= 3) { R.ch = [0, 0]; R.guess = [0, 1]; } if (role === 'feast' && ideas.length) { R.ch = [0, 2]; R.guess = [0.02, 1]; if (ideas.length > 1) L[2] = 2; } if (role === 'twist' && ideas.includes('paint')) L[1] = 4;
  if (['stretch', 'mix', 'sly', 'peak', 'twist'].includes(role) && ideas.length > 1) R.guess[0] = 0.01;
  if (ideas.includes('same')) R.guess[0] = Math.min(R.guess[0], 0.02);
  if (ideas.includes('same') && ['sly', 'peak'].includes(role)) { R.ch = [1, 4]; if (R.trick === false) R.trick = 'thumb'; if (ideas.length === 1) { L[0] = 3; L[1] = 4; L[2] = 2; L[3] = 3; } } // here the thinking is about who goes where
  if (ideas.includes('mirror')) R.trick = undefined; // its thinking is in space, not in order
  // tries of a child that watches, on average: [least, most]; grows by half over the game
  const g = 1 + 0.5 * late; const Y = { show: [1, 1], use: [1, 2.2], breather: [1, 2.5], feast: [1, 3], twist: [1.8, 4 * g], stretch: [2, 4.5 * g], mix: [2, 4.5 * g], sly: [2, 5 * g], peak: [2.8 * g, 6 * g] }[role]; if (s < 2) Y[0] = 1;
  return { tries: Y, n, s: s + 1, k: k + 1, role, ideas, lights: [L[0], L[1]], lamps: [L[2], L[3]], ...R };
}
