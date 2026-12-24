/**
 * @file What stands still behind Pip, drawn once: the land, the ground and the
 * things go into a picture, and from then on that picture is laid down in every
 * frame, which costs an old tablet next to nothing. Behind the name the picture
 * is taken down to where white letters can be read. What drifts far off is drawn
 * first, so that it passes behind the land.
 */

import {
  FramebufferTexture, Mesh, OrthographicCamera, PlaneGeometry, Scene, ShaderMaterial, Vector2, Vector4,
} from 'three';

/**
 * The brightest thing may be behind the name (relative luminance): white letters
 * then have 4.5 to 1 and more.
 */
export const DARK_ENOUGH = 0.15;

const vertexShader = 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4( position.xy, 0.0, 1.0 ); }';
const layShader = /* glsl */`
	uniform sampler2D uPicture; uniform float uAlpha; varying vec2 vUv;
	void main() { gl_FragColor = texture2D( uPicture, vUv ) * uAlpha; }
`;
// The picture holds colours as the screen shows them, each already times its alpha.
const veilShader = /* glsl */`
	uniform sampler2D uPicture; uniform vec4 uName; uniform vec2 uSize; varying vec2 vUv;
	void main() {
		vec4 c = texture2D( uPicture, vUv );
		vec2 out2 = max( max( uName.xy - vUv, vUv - uName.zw ), 0.0 ) * uSize;
		float near = 1.0 - smoothstep( 4.0, 130.0, length( out2 ) );
		// The picture holds its colours times their cover: taken apart, or a soft edge
		// against the sky would stay lighter than the thing it belongs to.
		vec3 lit = pow( max( c.rgb / max( c.a, 0.001 ), 0.0 ), vec3( 2.2 ) );
		float bright = dot( lit, vec3( 0.2126, 0.7152, 0.0722 ) );
		// Towards the blue of the night, so that a pale thing does not turn grey.
		float dusk = near * clamp( ( bright - ${DARK_ENOUGH.toFixed(3)} ) / max( bright - 0.025, 0.001 ), 0.0, 1.0 );
		gl_FragColor = vec4( pow( mix( lit, vec3( 0.0116, 0.0232, 0.076 ), dusk ), vec3( 1.0 / 2.2 ) ) * c.a, c.a );
	}
`;

/** @param {Record<string, { value: any }>} uniforms @param {string} fragmentShader */
function sheet(uniforms, fragmentShader, blend) {
  const material = new ShaderMaterial({ uniforms, vertexShader, fragmentShader, depthTest: false, depthWrite: false, toneMapped: false });
  if (blend) Object.assign(material, { transparent: true, premultipliedAlpha: true });
  const scene = new Scene();
  const mesh = new Mesh(new PlaneGeometry(2, 2), material);
  mesh.frustumCulled = false;
  scene.add(mesh);
  return { scene, material, geometry: mesh.geometry };
}

/**
 * @typedef {{ x: number, y: number, width: number, height: number }} Part of the canvas, 0 to 1 from its upper left corner
 * What stands still. `key` changes with it, `fade` is how far it has come in, and
 * `name` is where the name stands.
 * @typedef {{ scene: import('three').Scene, far: import('three').Scene, key: number, fade: number, name: Part|null }} Still
 * @typedef {{ scene: import('three').Scene, camera: import('three').Camera, still: Still|null }} Frame
 */

/** @param {import('three').WebGLRenderer} renderer with `autoClear` off */
export function createPrint(renderer) {
  const view = new OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const lay = sheet({ uPicture: { value: null }, uAlpha: { value: 1 } }, layShader, true);
  const veil = sheet({ uPicture: { value: null }, uName: { value: new Vector4() }, uSize: { value: new Vector2() } }, veilShader, false);
  const size = new Vector2();
  /** @type {FramebufferTexture|null} */
  let current = null;
  /** @type {FramebufferTexture|null} the picture before, while the new one comes in */
  let before = null;
  let of = '';

  function take() {
    const texture = new FramebufferTexture(size.x, size.y);
    renderer.copyFramebufferToTexture(texture);
    return texture;
  }

  function put(texture, alpha) {
    lay.material.uniforms.uPicture.value = texture;
    lay.material.uniforms.uAlpha.value = alpha;
    renderer.render(lay.scene, view);
  }

  /** Draw what stands still into the empty canvas and keep it. @param {NonNullable<Frame['still']>} still */
  function make(still, camera) {
    renderer.clear();
    renderer.render(still.scene, camera);
    let texture = take();
    if (still.name) {
      const { x, y, width, height } = still.name;
      veil.material.uniforms.uPicture.value = texture;
      veil.material.uniforms.uName.value.set(x, 1 - y - height, x + width, 1 - y);
      veil.material.uniforms.uSize.value.copy(size);
      renderer.clear();
      renderer.render(veil.scene, view);
      texture.dispose();
      texture = take();
    }
    return texture;
  }

  function free() {
    current?.dispose();
    before?.dispose();
    current = null;
    before = null;
    of = '';
  }

  return {
    /** @param {Frame} frame */
    draw({ scene, camera, still }) {
      if (!still) {
        free();
        renderer.clear();
        renderer.render(scene, camera);
        return;
      }
      renderer.getDrawingBufferSize(size);
      const { key, name, fade } = still;
      const next = `${key} ${size.x}x${size.y} ${name ? Object.values(name).map((n) => n.toFixed(3)) : ''}`;
      if (next !== of) {
        // A picture of another size cannot lie under the new one.
        const same = current?.image.width === size.x && current.image.height === size.y;
        const made = make(still, camera);
        before?.dispose();
        if (same) before = current;
        else {
          current?.dispose();
          before = null;
        }
        current = made;
        of = next;
      }
      if (fade >= 1) {
        before?.dispose();
        before = null;
      }
      renderer.clear();
      renderer.render(still.far, camera);
      renderer.clearDepth();
      // The new one over the old: where both are solid, one turns into the other.
      if (before) put(before, 1);
      put(current, before ? fade : 1);
      renderer.render(scene, camera);
    },
    /** The pictures are gone, as after a lost graphics context. */
    free,
    dispose() {
      free();
      for (const { material, geometry } of [lay, veil]) {
        material.dispose();
        geometry.dispose();
      }
    },
  };
}
