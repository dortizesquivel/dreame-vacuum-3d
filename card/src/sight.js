// From where each room's floor can be seen: walls and furniture hide the robot from one side and not from another. The
// house is drawn once from each of a few angles, small and as depths only, and each room's floor is looked up in them.
import { Color, OrthographicCamera, ShaderMaterial, Vector3, WebGLRenderTarget } from 'three';

const SIZE = 512;        // px of each drawing, for the whole house: some 5 cm each in a big one
const SAMPLES = 300;     // floor points looked up per room, at most
const EYE = 0.09;        // m over the floor: the robot's top
const SLACK = 0.08;      // m something may stand before the point and still not hide it: a rug, a pixel's slope
const QUIET = 400;       // ms without changes before it looks again: a slider being dragged changes it all the time
const STAY = 0.1;        // a room seen this much worse than from its best angle is seen well enough to stay
const NEAR = 0.45;       // rad: angles closer than this are the same one

/** The angles looked from: `az` around the house (0: from the front, as the 3D view), `el` over the floor, radians. */
export const ANGLES = [50, 64].flatMap((el) => [0, 1, 2, 3, 4, 5, 6, 7].map((i) => ({ az: (i * Math.PI) / 4, el: (el * Math.PI) / 180 })));

/** From where it is looked at to where from, for an angle. */
export const towards = ({ az, el }) => new Vector3(Math.cos(el) * Math.sin(az), Math.sin(el), Math.cos(el) * Math.cos(az));

/** The turn from angle `a` to `b` (radians), the short way round. */
export const turn = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a));

/**
 * The angle to see a room from, given how much of its floor each of ANGLES sees (`seen`, 0 to 1): the one that sees most,
 * of similar ones the one nearest the front and lowest. null: from `now` it is seen well enough, no need to move.
 */
export function pickAngle(seen, now = null) {
  const most = Math.max(...seen);
  if (now) {
    const k = ANGLES.findIndex((a) => Math.abs(turn(a.az, now.az)) < NEAR && Math.abs(a.el - now.el) < 0.13);
    if (k >= 0 && seen[k] >= most - STAY) return null;
  }
  const score = ({ az, el }, k) => seen[k] - 0.04 * (Math.abs(turn(0, az)) / Math.PI) - (el > 1 ? 0.03 : 0);
  return ANGLES.reduce((best, a, k) => (score(a, k) > score(best, ANGLES.indexOf(best)) ? a : best), ANGLES[0]);
}

export class Sight {
  constructor(renderer) {
    this.renderer = renderer;
    this.target = null;
    this.material = new ShaderMaterial({
      uniforms: { top: { value: 1e6 } },
      vertexShader: `
        varying float y;
        void main() {
          vec4 p = vec4(position, 1.0);
          #ifdef USE_INSTANCING
            p = instanceMatrix * p;
          #endif
          p = modelMatrix * p;
          y = p.y;
          gl_Position = projectionMatrix * viewMatrix * p;
        }`,
      fragmentShader: `
        uniform float top;
        varying float y;
        void main() {
          if (y > top) discard;   // where the walls are cut
          vec3 d = fract(gl_FragCoord.z * vec3(1.0, 255.0, 65025.0));
          gl_FragColor = vec4(d - d.yzz * vec3(1.0 / 255.0, 1.0 / 255.0, 0.0), 1.0);
        }`,
    });
    this.busy = false;
    this.reset();
  }

  /** The house, its rooms or its walls' height changed: look again, once it is quiet. keep: till then, what it saw is good. */
  reset(keep = false) {
    if (!keep) this.seen = {};   // room id → for each of ANGLES, how much of its floor is seen from there; once all are in
    this.fresh = {};             // the same, coming in
    this.left = ANGLES.map((_, k) => k);   // the angles whose picture isn't in yet
    this.points = null;
    this.rest = performance.now() + QUIET;
  }

  /** Whether it has looked from every angle since the last change. */
  get done() {
    return !this.left.length;
  }

  /** Whether there are angles still to look from, and it is time to: the picture before is in, and it has rested as long. */
  waiting(now) {
    return !this.done && !this.busy && now > this.rest;
  }

  /**
   * Look from the next angle, without waiting for the picture: it is counted when it comes. house: { scene: what is drawn,
   * of which only `house` counts; box: around it; rooms: () → { id: [[X, Z], …] } floor points; floor: its height;
   * tops: where its walls and its furniture are cut }.
   */
  async step(house) {
    if (this.done || house.box.isEmpty()) return;
    const { left } = this, k = left[0], from = this._camera(k, house), t0 = performance.now();
    this.busy = true;
    try {
      const px = await this._draw(house, from, true);
      if (left === this.left) this._count(k, px, from, house);   // else the house changed meanwhile
    } catch {
      if (left === this.left) this._in(k);   // no picture from there (the WebGL context went): go on without
    }
    this.busy = false;
    this.rest = Math.max(this.rest, 2 * performance.now() - t0);
  }

  /** Look from every angle left, now: they are needed. */
  finish(house) {
    if (house.box.isEmpty()) return;
    for (const k of [...this.left]) {
      const from = this._camera(k, house);
      this._count(k, this._draw(house, from, false), from, house);
    }
  }

  /** A camera with the whole house in its picture, from one of the angles. */
  _camera(k, { box }) {
    const centre = box.getCenter(new Vector3()), r = box.getSize(new Vector3()).length() / 2 + 0.5;
    const cam = new OrthographicCamera(-r, r, r, -r, 0, 2 * r);
    cam.position.copy(centre).addScaledVector(towards(ANGLES[k]), r);
    cam.lookAt(centre);
    cam.updateMatrixWorld();
    return cam;
  }

  /** The picture from angle k is in, or won't come. */
  _in(k) {
    this.left = this.left.filter((i) => i !== k);
    if (this.done) this.seen = this.fresh;
  }

  /** How much of each room's floor is in the picture from angle k, and not behind something. */
  _count(k, px, cam, { rooms, floor }) {
    if (!this.points) {
      this.points = rooms();
      for (const [id, all] of Object.entries(this.points)) {
        const every = Math.max(1, Math.ceil(all.length / SAMPLES));
        this.points[id] = all.filter((_, i) => i % every === 0);
        this.fresh[id] = ANGLES.map(() => 0);
      }
    }
    const p = new Vector3();
    for (const [id, points] of Object.entries(this.points)) {
      let seen = 0;
      for (const [x, z] of points) {
        p.set(x, floor + EYE, z).project(cam);
        const i = 4 * (Math.floor((p.y * 0.5 + 0.5) * SIZE) * SIZE + Math.floor((p.x * 0.5 + 0.5) * SIZE));
        const depth = px[i] / 255 + px[i + 1] / 65025 + px[i + 2] / 16581375;   // of the first thing there, 0 to 1
        if (depth * cam.far >= (p.z * 0.5 + 0.5) * cam.far - SLACK) seen += 1;
      }
      this.fresh[id][k] = points.length ? seen / points.length : 0;
    }
    this._in(k);
  }

  /** The house's depths from the camera, as bytes (later: a promise of them): what can be seen through hides nothing. */
  _draw({ scene, house, tops }, camera, later) {
    const { renderer } = this;
    this.target ??= new WebGLRenderTarget(SIZE, SIZE);
    // Out of the picture: all but the house, for a while. Of it, by layers: a mesh can have others under it that stay.
    const hidden = scene.children.filter((o) => o !== house && o.visible), layers = [];
    for (const o of hidden) o.visible = false;
    house.traverse((o) => {
      if (!o.material) return;
      layers.push([o, o.layers.mask]);
      const solid = o.isMesh && ![].concat(o.material).every((m) => m.transparent);
      o.layers.set(!solid ? 31 : o.userData.part === 'furniture' ? 2 : 1);
    });
    const before = [renderer.getRenderTarget(), renderer.getClearColor(new Color()), renderer.getClearAlpha(), scene.overrideMaterial, renderer.autoClear];
    const px = new Uint8Array(4 * SIZE * SIZE);
    try {
      scene.overrideMaterial = this.material;
      renderer.setClearColor(0xffffff, 1);   // nothing there: as far as can be
      renderer.setRenderTarget(this.target);
      renderer.clear();
      renderer.autoClear = false;   // the furniture over the walls, each cut at its own height
      for (const [layer, top] of [[1, tops.walls], [2, tops.furniture]]) {
        camera.layers.set(layer);
        this.material.uniforms.top.value = top;
        renderer.render(scene, camera);
      }
      if (later) return renderer.readRenderTargetPixelsAsync(this.target, 0, 0, SIZE, SIZE, px);
      renderer.readRenderTargetPixels(this.target, 0, 0, SIZE, SIZE, px);
    } finally {
      scene.overrideMaterial = before[3];
      renderer.setRenderTarget(before[0]);
      renderer.setClearColor(before[1], before[2]);
      renderer.autoClear = before[4];
      for (const o of hidden) o.visible = true;
      for (const [o, mask] of layers) o.layers.mask = mask;
    }
    return px;
  }

  /** The angle to see room `id` from (one of ANGLES), or null to stay at `now` or when it isn't known. */
  best(id, now = null) {
    return this.seen[id] ? pickAngle(this.seen[id], now) : null;
  }

  dispose() {
    this.target?.dispose();
    this.material.dispose();
  }
}
