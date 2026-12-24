/**
 * @file What lies far off behind Pip in each place: three rises, near to far, and
 * what stands on them. Everything stays a step darker than by day: it is night,
 * and the fireflies are the brightest thing.
 */

const roll = (base, high, a, b, shift = 0) => (x) => base + Math.sin(x * a + shift) * high + Math.sin(x * b + shift * 2.3) * high * 0.45;
const peaks = (base, high, a, shift = 0) => (x) => base + Math.abs(Math.sin(x * a + shift)) ** 1.4 * high + Math.sin(x * a * 2.7 + shift) * high * 0.12;
const flat = (y) => () => y;
/** Things of one kind, none as large as its neighbour. */
const spread = (kind, xs, size, colours) => xs.map((x, i) => ({
  kind, x, size: size * (0.8 + 0.4 * Math.abs(Math.sin(x * 3.7))), colour: colours[i % colours.length],
}));
const all = [-12.6, -10.9, -9.2, -7.4, -5.9, -4.1, -2.6, -0.9, 0.8, 2.3, 4.2, 5.8, 7.5, 9.1, 10.8, 12.5];
const half = all.filter((_, i) => i % 2 === 0);
const other = all.filter((_, i) => i % 2 === 1);

/**
 * `sky`: the colour that everything far fades into, as low in the sky as the land.
 * `dim`: how much of its own light is left to the land.
 * `moon`: the moon on the water, `x` beside Pip, on the two rises that are sea.
 */
export const LANDS = {
  garden: { sky: '#2f6a68', dim: 0.8, rises: [
    { colours: ['#286a4c', '#226144', '#2f7456'], crest: roll(0.35, 0.16, 0.5, 1.2, 1), things: spread('tree', other, 1.1, ['#1b5540', '#236344', '#184c40']) },
    { colours: ['#296156', '#24584e', '#30695d'], crest: roll(1.05, 0.28, 0.42, 1.1, 3), things: [...spread('tree', all, 0.8, ['#225445', '#285d4c']), { kind: 'house', x: 1.5, size: 0.7, colour: '#a0705a' }] },
    { colours: ['#2f685f', '#2b615a', '#367068'], crest: roll(1.8, 0.45, 0.33, 0.9, 0), things: [] }] },
  pond: { sky: '#2d6d82', dim: 0.8, rises: [
    { colours: ['#175a6a', '#1a6272', '#155364'], crest: flat(0.42), things: spread('reed', [...all, ...all.map((x) => x + 0.35)], 1.4, ['#26694a', '#2f774c', '#205a46']) },
    { colours: ['#1a5054', '#1e575a', '#16494e'], crest: roll(0.95, 0.16, 0.5, 1.2, 2), things: spread('willow', half, 1.5, ['#245c52', '#1f564d']) },
    { colours: ['#24606c', '#2a6874', '#205864'], crest: roll(1.6, 0.4, 0.3, 0.9, 1), things: spread('tree', other, 0.6, ['#235a66']) }] },
  forest: { sky: '#54458c', dim: 0.8, rises: [
    { colours: ['#3a2868', '#32235c', '#422e74'], crest: roll(0.35, 0.18, 0.5, 1.3, 1), things: spread('shroom', other, 1.4, ['#c06a94', '#5aa898', '#bc9054', '#8874bc']) },
    { colours: ['#3d3072', '#372a68', '#45367c'], crest: roll(0.9, 0.25, 0.42, 1.1, 3), things: spread('shroom', half, 2, ['#6a58a8', '#8e5a94', '#527c98']) },
    { colours: ['#463985', '#40337a', '#4d418e'], crest: roll(1.5, 0.35, 0.33, 0.9, 0), things: spread('shroom', other, 2.5, ['#584a98', '#51458e']) }] },
  beach: { sky: '#54709a', dim: 0.76, moon: { x: 1.2, colour: '#e6f6ff' }, rises: [
    { colours: ['#3f7494', '#467c9c', '#3a6c8c'], crest: flat(0.5), things: [] },
    { colours: ['#3a688c', '#346288', '#417092'], crest: flat(1.02), things: [{ kind: 'sail', x: 2.4, size: 0.75, colour: '#d8cbb4' }, { kind: 'sail', x: -3.4, size: 0.55, colour: '#cc9c90' }] },
    { colours: ['#4a6a8a', '#446284', '#507290'], crest: (x) => 1.28 + Math.max(0, Math.sin(x * 0.42 + 1.2)) ** 2 * 1.1, things: [{ kind: 'beam', x: 5.1, size: 1.1, colour: '#cabcae' }] }] },
  snow: { sky: '#506c98', dim: 0.66, rises: [
    { colours: ['#a8bcdc', '#9cb2d4', '#b4c6e2'], crest: roll(0.4, 0.2, 0.5, 1.2, 1), things: [...spread('fir', other, 1.5, ['#325c62', '#2c545e']), ...spread('twigs', [-5, -1.7, 3.2, 6.6], 0.45, ['#5a4a52'])] },
    { colours: ['#8ea6ca', '#849cc2', '#98b0d2'], crest: roll(1.05, 0.3, 0.42, 1.1, 3), things: [...spread('fir', all, 1.1, ['#486c86', '#40647e']), { kind: 'house', x: -1.2, size: 0.7, colour: '#705662' }] },
    { colours: ['#849cc0', '#7a92b6', '#8ea6c8'], crest: peaks(1.45, 1.3, 0.5, 1), things: [] }] },
  roofs: { sky: '#64486c', dim: 0.78, rises: [
    { colours: ['#552e42', '#4c293a', '#5e344a'], crest: flat(0.3), things: spread('gable', [...all, ...all.map((x) => x + 0.85)], 1.25, ['#853a34', '#66396e', '#944c30', '#4c3b70']) },
    { colours: ['#4a3252', '#442d4a', '#513858'], crest: flat(0.9), things: [...spread('gable', [...half, ...half.map((x) => x + 0.9)], 1.3, ['#603854', '#503a66']), { kind: 'tower', x: -2.6, size: 2.3, colour: '#5e4264' }] },
    { colours: ['#5c4060', '#543a58', '#644668'], crest: roll(1.5, 0.35, 0.3, 0.9, 1), things: [] }] },
  cave: { sky: '#31447e', dim: 0.82, rises: [
    { colours: ['#212c5e', '#1c2652', '#263268'], crest: roll(0.35, 0.2, 0.55, 1.3, 1), things: spread('gem', other, 1, ['#6cb4d4', '#c87cb4', '#8c78c8']) },
    { colours: ['#243268', '#1f2b5e', '#2a3872'], crest: roll(0.95, 0.4, 0.5, 1.2, 3), things: spread('gem', half, 1.6, ['#547cbc', '#7e5cb0', '#4894ac']) },
    { colours: ['#2a3a74', '#253469', '#30407e'], crest: peaks(1.5, 1.5, 0.45, 0.4), things: [] }] },
  clouds: { sky: '#8a6490', dim: 0.66, rises: [
    { colours: ['#d8aab8', '#d09cb0', '#deb8c0'], crest: roll(0.4, 0.16, 0.8, 1.9, 1), things: spread('puff', all, 1.1, ['#dcc4c4', '#d8b8bc', '#d2aab8']) },
    { colours: ['#bc86a4', '#b47c9a', '#c490ac'], crest: roll(1.1, 0.25, 0.6, 1.5, 3), things: [...spread('puff', all, 1.2, ['#c498ac', '#bc8ca4']), { kind: 'tower', x: -2.4, size: 1.8, colour: '#b4809c' }, { kind: 'tower', x: 3.4, size: 2.1, colour: '#aa7694' }] },
    { colours: ['#a87898', '#a07090', '#b080a0'], crest: roll(1.8, 0.35, 0.4, 1.1, 0), things: spread('puff', half, 1.7, ['#ac809c']) }] },
};
