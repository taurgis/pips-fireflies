/**
 * @file The picture of a line, as two materials for the strips of `lines.js`: the
 * ribbon itself and the soft light around it. For every pixel the strip says how
 * far along the line it is (`s`, in steps) and how far from its middle (`v`, in
 * units). Everything else follows from distances, so ends are round at any size.
 */

import { NoColorSpace, ShaderMaterial, Vector2, Vector3, Vector4 } from 'three';
import { atlasTexture, GRID } from './atlas.js';
import { LINE } from './style.js';

/** What a strip is: the dark edge, the light inside it, or both of a pale line. */
export const KIND = Object.freeze({ edge: 0, light: 1, paleEdge: 2, paleLight: 3 });

const { ribbon, knob, edge, mark, glow, wave, pale, fence } = LINE;
const f = (/** @type {number} */ value) => value.toFixed(4);
/** Far off the board: a gate that is not there. */
const NOWHERE = 1e4;
/** Room for the soft pixel at an edge. */
const SOFT = 0.03;
/** Room for the fence beside a line. */
const FENCE = fence.gap + fence.width + fence.tall;
/** Half the width of each strip along the line, and at its knob. */
const REACH = {
  edge: ribbon.full + edge.width + FENCE + SOFT,
  light: ribbon.full + SOFT,
  knob: knob.radius + edge.width + FENCE + SOFT,
  glow: ribbon.full + glow.reach,
  knobGlow: knob.radius + glow.reach,
};

const vertexShader = (/** @type {number} */ slots, /** @type {boolean} */ soft) => /* glsl */`
attribute vec2 aSide;
attribute vec3 aLine;
attribute vec3 aMark;
attribute vec2 aStep;
attribute vec3 aColor;
uniform vec4 uLines[${slots}];
varying vec2 vAt;
varying vec3 vLine;
varying vec2 vStep;
varying vec2 vMark;
varying vec3 vColor;
varying vec3 vEnd;

void main() {
  // The end of this line, its length, and how far its light has flown.
  vec4 line = uLines[int(aMark.y + 0.5)];
  float side = sign(aLine.x);
  float toKnob = smoothstep(0.75, 0.5, line.z - aLine.z);
  float along = ${soft ? f(REACH.glow) : `mod(aMark.z, 2.0) > 0.5 ? ${f(REACH.light)} : ${f(REACH.edge)}`};
  float wide = mix(along, ${f(soft ? REACH.knobGlow : REACH.knob)}, toKnob);
  // The ribbon always keeps its width; only its light has to stop inside a sharp bend, or it shows twice.
  float reach = min(${soft ? 'abs(aLine.x)' : `max(abs(aLine.x), ${f(REACH.edge)})`}, wide);
  vec2 forward = vec2(-aSide.y, aSide.x) * side;
  vec2 at = position.xz + aSide * reach + forward * aLine.y * wide;
  vAt = at;
  vLine = vec3(aLine.z + aLine.y * wide, line.z, side * reach);
  vStep = aStep;
  vMark = aMark.xz;
  vColor = aColor;
  vEnd = line.xyw;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(at.x, position.y, at.y, 1.0);
}`;

const shared = /* glsl */`
precision highp float;
varying vec2 vAt;
varying vec3 vLine;
varying vec2 vStep;
varying vec2 vMark;
varying vec3 vColor;
varying vec3 vEnd;

/** Two shapes that run into each other like drops. */
float melt(float a, float b, float k) {
  float h = max(k - abs(a - b), 0.0) / k;
  return min(a, b) - h * h * k * 0.25;
}
/** Distance to the outline of the ribbon with its knob, below zero inside. */
float outline(float s, float v, float len) {
  float past = max(max(-s, s - len), 0.0);
  float wide = mix(${f(ribbon.start)}, ${f(ribbon.full)}, smoothstep(0.0, ${f(ribbon.grow)}, s));
  return melt(length(vec2(past, v)) - wide, length(vAt - vEnd.xy) - ${f(knob.radius)}, ${f(knob.flow)});
}
/** A line lights up where its firefly just was. */
float passed(float s) {
  float behind = vEnd.z - s;
  return behind > 0.0 ? exp(-behind * 1.3) : 0.0;
}`;

const ribbonShader = /* glsl */`${shared}
uniform float uTime;
uniform vec3 uInk;
uniform vec3 uFence;
uniform float uFenced;
uniform vec2 uGates[4];
uniform sampler2D uAtlas;

/** The light's own shape around a point, white with a rim of ink, upright on the screen. */
vec4 shape(vec2 from, float size) {
  vec2 q = vec2(from.x, -from.y) / max(size, 0.001);
  float cell = floor(vMark.x + 0.5);
  vec2 corner = vec2(mod(cell, ${f(GRID)}), floor(cell / ${f(GRID)}));
  // Sampled always, because a texture read inside a branch has no size to go by.
  vec4 found = texture2D(uAtlas, (corner + clamp(q, -0.98, 0.98) * 0.5 + 0.5) / ${f(GRID)});
  return vMark.x > -0.5 && size > 0.01 && max(abs(q.x), abs(q.y)) < 0.97 ? found : vec4(0.0);
}

void main() {
  float s = vLine.x;
  float len = vLine.y;
  float v = vLine.z;
  float pixel = max(length(vec2(dFdx(v), dFdy(v))) * 1.2, 0.0005);
  // Between the vertices a whole number arrives as a hair less, so it is rounded before use.
  float kind = floor(vMark.y + 0.5);
  bool light = mod(kind, 2.0) > 0.5;
  float d;
  vec3 colour = vColor;
  if (kind > 1.5) {
    float t = mod(s, ${f(pale.on + pale.off)});
    d = s < 0.0 || s > len ? 1.0 : length(vec2(t - clamp(t, ${f(pale.half)}, ${f(pale.on)}), v)) - ${f(pale.half)};
    if (!light) d -= ${f(pale.edge)};
    colour = mix(vColor, vec3(1.0), ${f(pale.toWhite)});
  } else {
    d = outline(s, v, len);
    if (!light) d -= ${f(edge.width)};
  }
  float alpha = clamp(0.5 - d / pixel, 0.0, 1.0);

  float n = floor(s + 0.5);
  // Halfway two steps the nearest one changes within one piece of the strip: nothing is drawn there.
  float close = step(abs(s - n), 0.36);
  // A shape grows out of the knob as the line passes its step.
  float grown = n > 0.5 ? close * smoothstep(0.42, 0.62, len - n) : 0.0;
  vec4 mark = shape(vAt - vStep, ${f(mark.step)} * grown);
  vec4 sign = shape(vAt - vEnd.xy, ${f(mark.knob)});

  if (!light) {
    colour = uInk;
    if (uFenced > 0.5 && kind < 0.5) {
      // Rails with a post at every half step; none where the line leaves its firefly.
      float post = abs(mod(s + ${f(fence.post / 2)}, ${f(fence.post)}) - ${f(fence.post / 2)}) - ${f(fence.wide / 2)};
      float rail = abs(d - ${f(fence.gap + fence.width / 2)}) - ${f(fence.width / 2)};
      float stake = max(post, abs(d - ${f(FENCE / 2)}) - ${f(FENCE / 2)});
      float on = clamp(0.5 - min(rail, stake) / pixel, 0.0, 1.0) * step(0.45, s);
      // At a lantern the fence is open.
      for (int k = 0; k < 4; k++) on *= step(1.0, distance(vAt, uGates[k]));
      colour = mix(colour, uFence, on);
      alpha = max(alpha, on);
    }
  } else if (kind < 1.5) {
    float deep = clamp(-d / ${f(ribbon.full)}, 0.0, 1.0);
    colour = mix(vColor * 0.8, mix(vColor, vec3(1.0), 0.34), smoothstep(0.0, 0.9, deep));
    float flow = 0.5 + 0.5 * cos((s - uTime * ${f(wave.speed)}) * ${f((Math.PI * 2) / wave.length)});
    colour = mix(colour, mix(vColor, vec3(1.0), 0.6), pow(flow, 6.0) * 0.55 * deep);
    colour = mix(colour, vec3(1.0), passed(s) * 0.75);
    colour = mix(colour, mark.rgb, mark.a);
    colour = mix(colour, sign.rgb, sign.a);
    alpha = max(alpha, max(mark.a, sign.a));
  }
  if (alpha < 0.02) discard;
  gl_FragColor = vec4(colour, alpha);
}`;

const glowShader = /* glsl */`${shared}
uniform float uStrength;
uniform float uWhiter;

void main() {
  float d = max(outline(vLine.x, vLine.z, vLine.y), 0.0);
  float flash = passed(vLine.x);
  float light = exp(-d * d / 0.065) * (1.0 - smoothstep(0.3, ${f(glow.reach)}, d));
  // Painted over the ground, not added to it: red light added to green grass looks yellow.
  gl_FragColor = vec4(mix(vColor, vec3(1.0), uWhiter + 0.4 * flash), min(light * (0.95 + 0.4 * flash), 1.0) * uStrength);
}`;

/** The red, green and blue of a hex colour as the screen gets them, 0 to 1. @param {string} hex */
export function screenColour(hex) {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

/** @param {number} slots lines that can be drawn at once */
export function createRibbon(slots) {
  const lines = { value: Array.from({ length: slots }, () => new Vector4(0, 0, 0, -1)) };
  const atlas = atlasTexture();
  // These shaders write the colours of the screen themselves, without a step in between.
  atlas.colorSpace = NoColorSpace;
  const plain = { transparent: true, toneMapped: false, depthWrite: false };
  const body = new ShaderMaterial({
    ...plain,
    name: 'line',
    vertexShader: vertexShader(slots, false),
    fragmentShader: ribbonShader,
    uniforms: {
      uLines: lines, uTime: { value: 0 }, uAtlas: { value: atlas },
      uInk: { value: new Vector3(...screenColour(edge.color)) },
      uFence: { value: new Vector3(...screenColour(fence.color)) }, uFenced: { value: 0 },
      uGates: { value: Array.from({ length: 4 }, () => new Vector2(NOWHERE, NOWHERE)) },
    },
  });
  const soft = new ShaderMaterial({
    ...plain,
    name: 'line glow',
    vertexShader: vertexShader(slots, true),
    fragmentShader: glowShader,
    uniforms: { uLines: lines, uStrength: { value: glow.dark }, uWhiter: { value: 0.18 } },
  });

  return {
    body,
    soft,
    /** The end of each line, its length and how far its light has flown: x, z, length, flown. */
    lines: lines.value,
    /** @param {number} seconds */
    setTime(seconds) {
      // A whole number of waves, so that a long evening costs no precision.
      body.uniforms.uTime.value = seconds % (wave.length / wave.speed);
    },
    /** A fence along every line, open at these places; null for lines without. @param {[number, number][] | null} gates */
    setFenced(gates) {
      body.uniforms.uFenced.value = gates ? 1 : 0;
      body.uniforms.uGates.value.forEach((gate, k) => gate.set(...(gates?.[k] ?? [NOWHERE, NOWHERE])));
    },
    /** @param {boolean} dark */
    setGround(dark) {
      soft.uniforms.uStrength.value = dark ? glow.dark : glow.light;
      soft.uniforms.uWhiter.value = dark ? 0.18 : 0;
    },
    dispose() {
      body.dispose();
      soft.dispose();
      atlas.dispose();
    },
  };
}
