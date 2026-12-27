/**
 * @file Materials for what gives light itself: no shading and no film curve, so a
 * light has exactly the colour that the screens and the lines give it.
 *
 * The panes of a lantern are glass on top of that: a brighter rim, a soft patch
 * and a small spot of light, worked out from the way the surface faces. Each pane
 * also wears the shape of the light it wants, so that two halves differ also
 * without colour. Per instance, `aMark`: the colour of the shape (rgb) and its
 * cell in the picture of the signs (w, below zero for none).
 */

import { MeshBasicMaterial } from 'three';
import { atlasTexture, GRID } from '../lines/atlas.js';

/** Takes the colour of each instance. Disposed with the set that uses it. */
export function lightMaterial() {
  const material = new MeshBasicMaterial({ vertexColors: true, toneMapped: false });
  material.userData = { own: true, instanced: true };
  return material;
}

const VERTEX_PARS = /* glsl */`
attribute vec4 aMark;
uniform float uRadius;
uniform vec3 uMark;
varying vec4 vMark;
varying vec2 vMarkAt;
varying vec3 vGlass;
`;

// The camera looks straight at the screen, so x and y after the view are right and up on it.
// A pane lies around -x of its own, which is where its middle is seen.
const VERTEX = /* glsl */`
{
  mat4 own = modelViewMatrix * instanceMatrix;
  vec2 ball = ( own * vec4( transformed, 1.0 ) - own * vec4( 0.0, 0.0, 0.0, 1.0 ) ).xy
    / ( uRadius * length( instanceMatrix[ 0 ].xyz ) );
  vec2 middle = normalize( ( own * vec4( -1.0, 0.0, 0.0, 0.0 ) ).xy ) * uMark.x + vec2( 0.0, uMark.z );
  vMarkAt = ( ball - middle ) / uMark.y;
  vMark = aMark;
  vGlass = mat3( own ) * normal;
}
`;

const FRAGMENT_PARS = /* glsl */`
uniform sampler2D uAtlas;
varying vec4 vMark;
varying vec2 vMarkAt;
varying vec3 vGlass;
`;

const FRAGMENT = /* glsl */`
{
  vec3 facing = normalize( vGlass );
  // Little of the rim: a pale edge would melt into a pale place.
  float rim = smoothstep( 0.35, 0.95, 1.0 - abs( facing.z ) );
  float sun = dot( facing, normalize( vec3( -0.42, 0.66, 0.62 ) ) );
  float shine = rim * 0.1 + smoothstep( 0.72, 1.0, sun ) * 0.2 + smoothstep( 0.955, 0.975, sun ) * 0.75;
  diffuseColor.rgb = mix( diffuseColor.rgb, vec3( 1.0 ), min( 1.0, shine ) );
  float cell = floor( vMark.w + 0.5 );
  vec2 at = clamp( vMarkAt, -1.0, 1.0 );
  vec4 sign = texture2D( uAtlas, ( vec2( mod( cell, GRID ), floor( cell / GRID ) ) + 0.5 + at * 0.48 ) / GRID );
  float on = step( 0.0, vMark.w ) * step( max( abs( vMarkAt.x ), abs( vMarkAt.y ) ), 1.0 );
  diffuseColor.rgb = mix( diffuseColor.rgb, sign.rgb * vMark.rgb, sign.a * on );
}
`;

/**
 * Glass for the panes of a lantern.
 * @param {Object} pane
 * @param {number} pane.radius of the glass ball
 * @param {number} pane.from the middle of the shape, from the middle of the ball, in radii
 * @param {number} pane.size half the width of the shape, in radii
 * @param {number} pane.lift how far up the screen from there, in radii
 */
export function glassMaterial({ radius, from, size, lift }) {
  const material = lightMaterial();
  const atlas = atlasTexture();
  material.addEventListener('dispose', () => atlas.dispose());
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, {
      uAtlas: { value: atlas }, uRadius: { value: radius }, uMark: { value: [from, size, lift] },
    });
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>${VERTEX_PARS}`)
      .replace('#include <project_vertex>', `#include <project_vertex>${VERTEX}`);
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>${FRAGMENT_PARS}`)
      .replace('#include <color_fragment>', `#include <color_fragment>${FRAGMENT.replaceAll('GRID', `${GRID}.0`)}`);
  };
  material.customProgramCacheKey = () => 'lantern-glass';
  return material;
}
