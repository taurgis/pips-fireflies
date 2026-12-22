/**
 * @file The scenery of each place. A stand-in: flat ground and round stones.
 * Package G1 makes the kit and the garden, G2 to G4 the other places.
 */

import { CircleGeometry, Group, Mesh, MeshBasicMaterial, PlaneGeometry } from 'three';

/** @typedef {import('../../contracts.js').Place} Place */
/** @typedef {import('../../contracts.js').PlaceName} PlaceName */

const COLOURS = Object.freeze({
  garden: 0x47936a, pond: 0x1c93a6, forest: 0x46306f, beach: 0xd9b98a,
  snow: 0xa3c4ea, roofs: 0x8e3f45, cave: 0x1b2a4c, clouds: 0xffb7a0,
});

const flat = (geometry, colour) => new Mesh(geometry.rotateX(-Math.PI / 2), new MeshBasicMaterial({ color: colour }));

/** @param {PlaceName} name @returns {Place} */
export function placeFor(name) {
  return {
    background: COLOURS[name],
    glow: name === 'snow' || name === 'beach' ? 0.5 : 1,
    build() {
      const ground = flat(new PlaneGeometry(8, 10.4), COLOURS[name]);
      ground.position.y = -0.01;
      const group = new Group();
      group.add(ground);
      return group;
    },
    rocks(rocks) {
      const group = new Group();
      for (const [x, z, radius] of rocks) {
        const stone = flat(new CircleGeometry(radius, 16), 0x8f86a3);
        stone.position.set(x, 0.01, z);
        group.add(stone);
      }
      return group;
    },
  };
}
