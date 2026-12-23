import {
  AdditiveBlending, Box3, BoxGeometry, BufferGeometry, CircleGeometry, Color, CylinderGeometry, DirectionalLight, DoubleSide, EdgesGeometry, Float32BufferAttribute,
  FrontSide, GreaterDepth, Group, HemisphereLight, InstancedMesh, LineBasicMaterial, LineSegments, Mesh, MeshBasicMaterial, MeshStandardMaterial, NormalBlending,
  Object3D, PerspectiveCamera, Plane, PlaneGeometry, Raycaster, RingGeometry, Scene, ShaderMaterial, Vector2, Vector3, WebGLRenderer,
} from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { CSS2DObject, CSS2DRenderer } from 'three/addons/renderers/CSS2DRenderer.js';
import { FloorEffects } from './effects.js';
import { Fingers, middle, pinch } from './fingers.js';
import { along, cellRects, robotToModel, roomAt } from './model.js';
import { cssColor, mix } from './theme.js';
import { FURNITURE_HEIGHT, NEW_HEIGHT, OBSTACLES, thingLabel, turnOf } from './things.js';
import { margins } from './margins.js';
import { markParts } from './parts.js';
import { Sight, towards, turn } from './sight.js';

// The scene is in the house model's frame (metres, y up). Without a model it is the robot's map in metres:
// x → X, y → -Z. Map coordinates (mm) go through robotToModel.

const V = (x, y, z) => new Vector3(x, y, z);
const WALL = '255';
const FOV = 40;
const ROBOT_R = 0.175;
const MAP_WALL = 0.25;          // wall height drawn from the map when there is no model
const LIFT = 0.022;             // overlays float this far above the floor, and above a rug, so they don't flicker into it
const MAX_GLIDE = 12000;        // ms: the longest glide between two poses
const MIN_GLIDE = 250;
const MAX_LAG = 2000;           // ms: a batch's poses play back within this, so the robot drawn isn't far behind the real one
const BATCH_MS = 500;           // poses less than this apart came in the same batch
const MAX_QUEUE = 8;
const FENCE = 0.2;              // m: how tall a virtual wall is drawn
const NO_MOP = '#b44dff';       // no-mop zones, purple as Valetudo draws them (no-go zones take the theme's error red)
const MIN_ZONE = 300;           // mm: a zone narrower than this on a side was a tap, not a drag
const TURN = 0.2;               // of the way to its new heading the robot turns each frame, when it follows its path
const BRUSH_SPIN = 14;          // rad/s of the side brushes while the robot vacuums
const MOP_SPIN = 6;             // rad/s of the mop pads while it mops
// The robot's camera, for the marks drawn over its video: how wide it sees (degrees across the picture), how high it is
// over the floor (m) and how far down it looks (degrees; an X10+'s looks 8° up), at the robot's front. Lined up on an
// X10+ by drawing the map's walls over its video at the dock; the card's camera options can change them.
export const EYE = { fov: 100, height: 0.09, tilt: -8 };
const EYE_LABELS = 5;           // m: obstacles farther than this from the camera get no name over the picture
const EYE_OCCLUSION_MS = 300;
const EYE_NAME_HEIGHT = 0.08;   // m over the floor an obstacle's name points at, in the camera's picture   // how often a name checks whether a wall hides its obstacle
// Room tints without a model: categorical, mixed into the card's background so they work on light and dark themes.
const ROOM_COLORS = ['#2a78d6', '#eb6834', '#1baf7a', '#c84fb4', '#d6a72a', '#4fb6c8', '#7a5fd6', '#d65f5f', '#5f9e3a', '#8a8a8a'];
// The map by keyboard: where each arrow goes, [to the right, up] on the screen.
const ARROWS = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] };
const CURSOR_STEP = 250;        // mm an arrow moves the cursor over the floor; with Shift, CURSOR_FINE
const CURSOR_FINE = 50;
const KEY_ZOOM = 1.2;
const KEY_PAN = 0.08;           // of the way from the camera to the house, each press
const KEY_TURN = 24;            // px: as far as two fingers going that much would turn it
const ease = (s) => (s < 0.5 ? 4 * s * s * s : 1 - Math.pow(-2 * s + 2, 3) / 2);

// Futuristic style, from the mmWave 3D Card: a hologram with glowing edges.
const HOLO_VERTEX = `
  varying vec3 vW, vN;
  void main() {
    vec4 w = modelMatrix * vec4(position, 1.0);
    vW = w.xyz;
    vN = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * w;
  }`;
const HOLO_SURFACE = {
  vertexShader: HOLO_VERTEX,
  fragmentShader: `
    uniform vec3 color, base;
    uniform float opacity, top;
    varying vec3 vW, vN;
    void main() {
      if (vW.y > top) discard;
      float rim = pow(1.0 - abs(dot(normalize(vN), normalize(cameraPosition - vW))), 2.0);
      float a = 0.06 + 0.34 * rim;
      vec3 c = mix(base, color, 0.3 + 0.7 * rim);
      if (vN.y > 0.9) {
        vec2 q = vW.xz / 0.5, g = abs(fract(q - 0.5) - 0.5) / fwidth(q);
        float line = 1.0 - min(min(g.x, g.y), 1.0);
        a += 0.22 * line;
        c = mix(c, color, line);
      }
      gl_FragColor = vec4(c, a * opacity);
      #include <colorspace_fragment>
    }`,
};
const HOLO_EDGE = {
  vertexShader: `
    varying float vY;
    void main() {
      vec4 w = modelMatrix * vec4(position, 1.0);
      vY = w.y;
      gl_Position = projectionMatrix * viewMatrix * w;
    }`,
  fragmentShader: `
    uniform vec3 color;
    uniform float opacity, top;
    varying float vY;
    void main() {
      if (vY > top) discard;
      gl_FragColor = vec4(color, 0.5 * opacity);
      #include <colorspace_fragment>
    }`,
};
const HOLO_EDGE_ANGLE = 28;
/** Whether `at` is a camera place, as Scene.cameraAt gives one (kept in a browser, so maybe not). */
const isCamera = (at) => {
  const xyz = (a) => Array.isArray(a) && a.length === 3 && a.every(Number.isFinite);
  return !!at && ['3d', 'plan'].includes(at.view) && xyz(at.pos) && xyz(at.target);
};
const FOLLOW = 4.5;              // m from the robot when following it
const SETTLED = 2500;            // ms in another room before the camera following it turns: not for a doorway it only grazes
const TURN_SPEED = 1;            // rad/s it turns at, at most: slowly, for the eye to follow
const UP = new Vector3(0, 1, 0);
const NO_TOP = 1e6;              // m: walls at their full height, uncut
const LOWEST = { walls: 0.1, furniture: 0.02 };   // m over the floor each can be cut down to: walls as tall as the robot, furniture gone

export class VacuumScene {
  /** container: where the map goes; before: what comes after the map in it, as the Tab key goes. */
  constructor(container, before = container.firstChild) {
    this.container = container;
    this.renderer = new WebGLRenderer({ antialias: true, alpha: true });   // throws without WebGL
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setClearColor(0x000000, 0);
    container.insertBefore(this.renderer.domElement, before);
    this.labels = new CSS2DRenderer();
    this.labels.domElement.className = 'labels';
    container.appendChild(this.labels.domElement);

    this.scene = new Scene();
    this.camera = new PerspectiveCamera(FOV, 1, 0.05, 300);
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.calm = window.matchMedia('(prefers-reduced-motion: reduce)');   // what isn't there to tell something stands still
    this.controls.maxPolarAngle = Math.PI * 0.49;
    this.controls.minDistance = 0.8;
    this.controls.maxDistance = 80;
    // Don't hijack dashboard scrolling: one finger scrolls the page, the wheel zooms only with Ctrl/⌘.
    // Full screen (setFull) there is nothing to scroll: both move the map. The fingers are ours (this.fingers).
    this.controls.touches = { ONE: -1, TWO: -1 };
    this.renderer.domElement.style.touchAction = 'pan-y';
    this.cardAspect = null;   // full screen: how wide the map is for its height on the card; null on the card
    this._onWheel = (e) => { this.controls.enableZoom = this.cardAspect != null || e.ctrlKey || e.metaKey; };
    container.addEventListener('wheel', this._onWheel, { capture: true, passive: true });
    // The person moves the camera: once it has stopped (damping glides on after the hand lets go), where it is goes to
    // onCamera. A tap moves nothing, so it keeps nothing.
    this.controls.addEventListener('change', () => {
      this.dirty = true;
      if (!this.handling) return;
      this.moved = true;
      if (this.dragged) this._letGo();
    });
    // A hand on the map while it glides to a view or to the robot: the hand wins, from where the camera is.
    this.controls.addEventListener('start', () => { this.handling = true; this.moved = false; this.tween = null; });
    this.controls.addEventListener('end', () => { this.handling = false; this.settling ||= this.moved; });

    this.scene.add(new HemisphereLight(0xffffff, 0x8a8f99, 2.0));
    this.sun = new DirectionalLight(0xffffff, 1.4);
    this.sun.position.set(-6, 20, 10);
    this.scene.add(this.sun);

    this.modelGroup = new Group();      // the house model, as the file has it after units and up
    this.mapGroup = new Group();        // rooms and walls drawn from the robot's map when there is no model (bare)
    this.overlayGroup = new Group();    // rooms being cleaned or picked
    this.thingGroup = new Group();      // obstacles, furniture and what the lidar newly sees
    this.stuckGroup = new Group();      // where the robot got stuck in this task
    this.restrictGroup = new Group();   // the no-go and no-mop zones and the virtual walls the robot keeps to
    this.marginGroup = new Group();     // how much room the robot left around each obstacle (setMargins)
    this.showMargins = false;
    this.marginSig = '';
    this.marginOf = new Map();
    this.thingSig = '';
    this.restrictSig = '';
    this.lang = 'en';
    this.labelGroup = new Group();
    this.robot = makeRobot();
    this.robot.visible = false;
    this.effects = new FloorEffects(this.renderer, this.robot, this.calm);
    this.badge = new CSS2DObject(document.createElement('div'));   // what the robot is doing, over it
    this.badge.element.className = 'thing badge';
    this.badge.position.y = 0.4;
    this.badge.visible = false;
    this.robot.add(this.badge);
    this.scene.add(this.modelGroup, this.mapGroup, this.effects.group, this.overlayGroup, this.restrictGroup, this.thingGroup, this.marginGroup, this.stuckGroup, this.labelGroup, this.robot);
    this.path = null;

    this.model = null;
    this.modelError = null;             // why the model didn't load: the robot's own map is drawn in its place
    this.modelSig = '';
    this.modelBox = null;
    this.holo = null;
    this.shares = { walls: 1, furniture: 1 };   // how much of the model's height each shows, from the floor: 1 is all of it
    this.cuts = { walls: new Plane(V(0, -1, 0), NO_TOP), furniture: new Plane(V(0, -1, 0), NO_TOP) };   // each is cut above its own, as setHeight says
    this.parted = false;      // the model tells its walls from its furniture; else all of it is cut as walls
    this.onParts = null;      // () => void, a model came: `parted` says whether it does
    this.renderer.localClippingEnabled = false;
    this.map = null;
    this.xf = null;
    this.mapSig = '';
    this.overlaySig = '';
    this.theme = null;
    this.showLabels = true;
    this.view = '3d';
    this.follow = false;
    this.turning = null;      // following: the angle the camera is turning to, one of the sight's
    this.room = { id: null, since: 0, shown: null, looked: 0 };   // following: the room the robot is in, since when, and the one the camera is turned for
    this.sight = new Sight(this.renderer);
    this.onLetGo = null;      // () => void, a hand moved the map while following the robot: it no longer follows it
    this.framed = false;
    this.kept = null;         // where the person left the camera: { view, pos, target }; a resize keeps it there
    this.homes = {};          // per view ('3d', 'plan'), where the person wants it to show: { view, pos, target }; else framed
    this.handling = false;
    this.moved = false;
    this.settling = false;
    this.onCamera = null;
    this.onArrived = null;    // () => void, a glide (to a view, to the robot) ended
    this.glide = null;
    this.queue = [];          // poses still to glide to, each with the path's points on the way: { x, z, h, via }
    this.pathFirst = null;    // the path's first point and its length so far: to tell where it grew
    this.pathCount = 0;
    this.batchGap = 0;        // ms between batches of poses, smoothed
    this.perBatch = 1;        // poses per batch, smoothed
    this.inBatch = 0;
    this.lastBatch = 0;
    this.catchUpBy = 0;       // when the robot drawn should have caught up with the last batch
    this.selected = [];                // the rooms picked to clean, in the order they were picked
    this.zoneMode = false;
    this.restrictMode = null;          // drawing restrictions: 'no_go', 'no_mop' or 'wall'
    this.restrictDraft = null;         // while editing, the restrictions drawn in place of the map's
    this.restrictPicked = null;        // the one picked, drawn stronger: { kind: 'walls' | 'no_go' | 'no_mop', index }
    this.onRestriction = null;         // (kind, [x0, y0, x1, y1] in map mm) => void: a zone or a wall drawn
    this.onRestrictTap = null;         // ([x, y] in map mm) => void: a tap on the floor while editing them
    this.zones = [];                   // the zones drawn to clean, rectangles in the map's axes
    this.zoneGroup = new Group();      // those zones and the one being drawn
    this.draftGroup = new Group();     // the no-go zone, no-mop zone or wall being drawn
    this.cursorGroup = new Group();    // by keyboard, where on the floor a corner or a spot goes
    this.cursor = null;                // that place, [x, y] in map mm
    this.corner = null;                // by keyboard, the zone's or the wall's first corner, set
    this.keyed = false;                // the map has the focus, from the keyboard: the cursor shows
    this.scene.add(this.zoneGroup, this.draftGroup, this.cursorGroup);
    this.onRoomTap = null;     // (room id) => void
    this.onZone = null;        // ([x0, y0, x1, y1] in map mm) => void, when a zone has been drawn
    this.onPoint = null;       // ([x, y] in map mm) => void, a tap on the floor in point mode
    this.onObstacleTap = null; // (obstacle) => void, a tap on an obstacle's tag
    this.onCursor = null;      // ({ at, corner }) => void, by keyboard: where the cursor is, and the corner set, in map mm
    this.pointMode = false;
    this.point = null;         // the point picked, drawn as a target on the floor
    this.onModelError = null;  // (error) => void

    this.raycaster = new Raycaster();
    this._down = null;
    this._onDown = (e) => {
      this._keys(false);
      this._down = [e.clientX, e.clientY];
      this.dragged = false;   // farther than a tap
      if (!this.zoneMode && !this.restrictMode) return;
      this._zoneFrom = this._floorAt(e);
      if (this._zoneFrom) this.renderer.domElement.setPointerCapture(e.pointerId);
    };
    this._onMove = (e) => {
      if (this._down && Math.hypot(e.clientX - this._down[0], e.clientY - this._down[1]) > 6) this.dragged = true;
      if ((!this.zoneMode && !this.restrictMode) || !this._zoneFrom) return;
      const to = this._floorAt(e);
      if (to && this.restrictMode) this._showDraft(this.restrictMode === 'wall' ? [...this._zoneFrom, ...to] : zoneRect(this._zoneFrom, to));
      else if (to) this.showZone(zoneRect(this._zoneFrom, to));   // the zones drawn, and this one as it grows
    };
    this._onUp = (e) => {
      if (this.restrictMode) { this._restrictUp(e); return; }
      if (!this.zoneMode) { this._tap(e); return; }
      const from = this._zoneFrom, to = this._floorAt(e);
      this._zoneFrom = null;
      if (from && to && !this._drawn(from, to)) this.showZone(null);
    };
    this._onFocus = () => { if (this.renderer.domElement.matches(':focus-visible')) this._keys(true); };
    this._onBlur = () => this._keys(false);
    this._onKey = (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey || !this._key(e)) return;
      e.preventDefault();
      e.stopPropagation();
    };
    this.renderer.domElement.tabIndex = 0;
    this.renderer.domElement.addEventListener('focus', this._onFocus);
    this.renderer.domElement.addEventListener('blur', this._onBlur);
    this.renderer.domElement.addEventListener('keydown', this._onKey);
    this.renderer.domElement.addEventListener('pointerdown', this._onDown);
    this.renderer.domElement.addEventListener('pointermove', this._onMove);
    this.renderer.domElement.addEventListener('pointerup', this._onUp);
    this.fingers = new Fingers(this.renderer.domElement, {
      one: () => this.cardAspect != null && !this.zoneMode && !this.restrictMode,
      full: () => this.cardAspect != null,
      pair: () => {   // not a tap, nor a zone being drawn
        this._down = this._zoneFrom = null;
        if (this.restrictMode) this._showDraft(null);
        else if (this.zoneMode) this.showZone(null);
      },
      start: () => {
        this._still();
        this.tween = null;
        this.handling = true;
        this._letGo();
        this.around = this._bounds().expandByScalar(1);
      },
      move: (from, to, twist) => this._drag(from, to, twist),
      tilt: (dx, dy) => this._tilt(dx, dy),
      end: () => { this.handling = this.moved = false; this.settling = true; },
    });
    // three.js uploads the scene again after a lost context comes back; what was drawn on the GPU is made again here.
    this.renderer.domElement.addEventListener('webglcontextrestored', () => {
      this.effects.restore();
      this.dirty = true;
    });

    this.dirty = true;
    this.ro = new ResizeObserver(() => this._resize());
    this.ro.observe(container);
    this._resize();
  }

  // ---------- configuration ----------

  setTheme(theme) {
    if (JSON.stringify(theme) === JSON.stringify(this.theme)) return;
    this.theme = theme;
    this.robot.userData.body.material.color.set(theme.dark ? '#d9dce1' : '#f4f5f7');
    this.robot.userData.mark.material.color.set(theme.accent);
    this.robot.userData.ring.material.color.set(theme.accent);
    this.robot.userData.ghost.material.color.set(theme.accent);
    this.effects.setTheme(theme);
    this.mapSig = this.overlaySig = this.thingSig = this.restrictSig = this.marginSig = '';
    this._holoTheme();
    if (this.map) this.setMap(this.map);
    this.dirty = true;
  }

  setLabels(on) {
    this.showLabels = on;
    this.labelGroup.visible = on;
    this.dirty = true;
  }

  setModel(model) {
    const sig = JSON.stringify(model);
    if (sig === this.modelSig) return;
    // Another style or dock of the same house doesn't change what the camera frames.
    const sameHouse = this.modelBox && model && ['url', 'scale', 'upRotX'].every((k) => model[k] === this.model[k]);
    this.modelSig = sig;
    this.model = model;
    this.modelError = null;
    if (!sameHouse) {   // another house: framed afresh, wherever the camera was left
      this.modelBox = null;
      this.framed = false;
      this.kept = null;
    }
    this.holo = null;
    clearGroup(this.modelGroup);
    this._modelChanged();
    if (!model) return;
    loadModel(model.url).then((root) => {
      if (this.modelSig !== sig || this.disposed) { clearGroup(root); return; }
      const norm = new Group();
      norm.rotation.x = model.upRotX;
      norm.scale.setScalar(model.scale);
      norm.add(root);
      this.modelGroup.add(norm);
      const meshes = markParts(root);
      this.parted = meshes.some((o) => o.userData.part === 'furniture');
      if (model.style === 'futuristic') this._holoModel(meshes, model.opacity);
      else for (const [m, part] of partMaterials(meshes)) modelMaterial(m, model.opacity, this.cuts[part]);
      this.modelGroup.updateMatrixWorld(true);
      this.modelBox = new Box3().setFromObject(this.modelGroup);
      if (!sameHouse && !this.kept) this.framed = false;   // put back where the person left it while this loaded: it stays
      this._modelChanged();
      this._cutHouse();   // after the map, which says where the floor is
      this.sight.reset();
      this.onParts?.();
    }).catch((err) => {
      if (this.modelSig !== sig || this.disposed) return;
      this.modelError = err;
      if (!this.kept) this.framed = false;
      this._modelChanged();
      this.sight.reset();
      this.onModelError?.();
    });
  }

  /**
   * Whether the robot's own map is the house: no model, or one that didn't load. The map stands where that model
   * would, so the camera's place and the pins kept with the model still show the same.
   */
  get bare() {
    return !this.model || !!this.modelError;
  }

  _modelChanged() {
    this.xf = null;
    this.mapSig = this.overlaySig = this.thingSig = this.restrictSig = this.marginSig = '';
    if (this.map) this.setMap(this.map);
    this.dirty = true;
  }

  /**
   * map: { grid: { left, top, size, width, height }, cells: { id: [x, y, n, …] }, rooms: { id: { name, x, y } },
   *        robot: [x, y, angle], dock: [x, y, angle], path: [{ mode, points: [[x, y], …] }], room, active: [id],
   *        zones: [[x0, y0, x1, y1], …], restrictions: see _buildRestrictions }
   */
  setMap(map) {
    this.map = map;
    // A house model is placed by the dock; the robot's own map stands by itself, with a dock or without.
    if (!map || !this.theme || (this.model && !map.dock)) return;
    const dockSig = String(map.dock);
    if (!this.xf || this.xf.dockSig !== dockSig) {
      this.xf = { ...robotToModel(map.dock ?? [0, 0, 0], this.model), dockSig };
      this.sight.reset(true);
      this.mapSig = this.overlaySig = this.thingSig = this.restrictSig = this.marginSig = '';
      this._buildStuck();
      // The poses so far are in the old frame, nothing to glide from: _setPose places a robot that doesn't show.
      this.queue = [];
      this.glide = null;
      this.robot.visible = false;
    }
    const sig = `${map.map_id}|${Object.entries(map.cells ?? {}).map(([k, v]) => `${k}:${v.length}`).join()}|${JSON.stringify(map.rooms)}`;
    if (sig !== this.mapSig) {
      this.mapSig = sig;
      this._buildMap();
      this._sizeRooms(map);
    }
    const overlay = `${sig}|${(map.active ?? []).join()}|${this.selected.join()}`;
    if (overlay !== this.overlaySig) {
      this.overlaySig = overlay;
      this._buildOverlay();
    }
    const restrict = JSON.stringify(map.restrictions ?? null);
    if (restrict !== this.restrictSig) {
      this.restrictSig = restrict;
      this._buildRestrictions();
    }
    const things = JSON.stringify([map.obstacles, map.furniture, map.new_cells, this.lang]);
    if (things !== this.thingSig) {
      this.thingSig = things;
      this._buildThings();
    }
    this._setPath(map.path);
    this._buildMargins();
    const pose = map.robot ?? map.dock;
    if (pose) this._setPose(pose, this._pathSince(map.path));
    this.shownPoints = null;
    this._revealPath();
    for (const l of this.labelGroup.children) l.element.dataset.current = String(l.userData.id === map.room);
    if (!this.framed) this.setView(this.view, true);
    this.dirty = true;
  }

  /** The rooms' best angles are looked for again when one comes, goes or changes much: not each time the robot retouches its map. */
  _sizeRooms(map) {
    const sizes = {};
    for (const id of Object.keys(map.rooms ?? {})) {
      sizes[id] = 0;
      for (let i = 2; i < (map.cells?.[id]?.length ?? 0); i += 3) sizes[id] += map.cells[id][i];
    }
    const before = this.sizes ?? {}, ids = Object.keys(sizes);
    if (ids.length === Object.keys(before).length && ids.every((id) => Math.abs(sizes[id] - before[id]) <= 0.1 * before[id])) return;
    this.sizes = sizes;
    this.sight.reset(true);
  }

  /** Show how much room the robot left around each obstacle it passed near: a ring that far out, and its size. */
  setMargins(on) {
    this.showMargins = !!on;
    this.marginSig = null;   // draw again, or clear
    this._buildMargins();
  }

  /** The margins' rings, again when the obstacles or the path change. */
  _buildMargins() {
    const map = this.map, on = this.showMargins && !!map && !!this.xf && !!this.theme;
    const points = (map?.path ?? []).reduce((n, s) => n + (s.points?.length ?? 0), 0);
    const sig = on ? `${JSON.stringify((map.obstacles ?? []).map((o) => [o.x, o.y]))}|${points}` : '';
    if (sig === this.marginSig) return;
    this.marginSig = sig;
    clearGroup(this.marginGroup);
    this.marginOf = on ? margins(map.obstacles, map.path) : new Map();   // obstacle → gap (mm), for the camera's marks too
    if (on) {
      const floor = this.xf.floor, color = this.theme.accent;
      for (const [o, gap] of this.marginOf) {
        const [X, Z] = this.xf.point(o.x, o.y), r = Math.max(0.03, gap / 1000);
        const disc = new Mesh(new CircleGeometry(r, 48), new MeshBasicMaterial({ color, transparent: true, opacity: 0.12, depthWrite: false }));
        const edge = new Mesh(new RingGeometry(r, r + 0.012, 48), new MeshBasicMaterial({ color, transparent: true, opacity: 0.9, depthWrite: false }));
        for (const m of [disc, edge]) {
          m.rotation.x = -Math.PI / 2;
          m.position.set(X, floor + LIFT * 2.5, Z);
        }
        const el = document.createElement('div');
        el.className = 'thing margin';
        el.textContent = `${Math.round(gap / 10)} cm`;
        const tag = new CSS2DObject(el);
        tag.position.set(X, floor + 0.25, Z);   // where the obstacle's own tag is: the style puts it under that
        this.marginGroup.add(disc, edge, tag);
      }
    }
    this.dirty = true;
  }

  /**
   * map.restrictions: { walls: [[x0, y0, x1, y1], …], no_go: [[[x, y], …], …], no_mop: [[[x, y], …], …] } (map mm).
   * No-go zones are drawn red and no-mop zones purple, as Valetudo draws them; a virtual wall is a low red fence.
   */
  _buildRestrictions() {
    clearGroup(this.restrictGroup);
    const r = this.restrictDraft ?? this.map?.restrictions;
    if (r && this.xf && this.theme) this._drawRestrictions(this.restrictGroup, r, this.restrictPicked);
    this.dirty = true;
  }

  _drawRestrictions(group, r, picked) {
    const y = this.xf.floor + LIFT * 2;
    const at = ([x, yy], h = y) => { const [X, Z] = this.xf.point(x, yy); return V(X, h, Z); };
    const fill = (color, opacity) => new MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false, side: DoubleSide });
    const add = (tris, lines, color, opacity, kind, index) => {
      const strong = picked?.kind === kind && picked.index === index;
      const face = new Mesh(new BufferGeometry().setFromPoints(tris), fill(strong ? this.theme.accent : color, strong ? opacity * 2 : opacity));
      const edge = new LineSegments(new BufferGeometry().setFromPoints(lines), new LineBasicMaterial({ color: strong ? this.theme.accent : color }));
      face.userData.restriction = edge.userData.restriction = kind === 'walls' ? 'wall' : kind;
      face.userData.index = edge.userData.index = index;
      group.add(face, edge);
    };
    const area = (corners, color, kind, index) => {
      if (!Array.isArray(corners) || corners.length < 3) return;
      const c = corners.map((p) => at(p));
      const tris = [];
      for (let i = 1; i + 1 < c.length; i++) tris.push(c[0], c[i], c[i + 1]);
      add(tris, c.flatMap((p, i) => [p, c[(i + 1) % c.length]]), color, 0.22, kind, index);
    };
    (r.no_go ?? []).forEach((z, i) => area(z, this.theme.error, 'no_go', i));
    (r.no_mop ?? []).forEach((z, i) => area(z, NO_MOP, 'no_mop', i));
    (r.walls ?? []).forEach((w, i) => {
      if (!Array.isArray(w) || w.length !== 4) return;
      const a = at([w[0], w[1]]), b = at([w[2], w[3]]), a2 = at([w[0], w[1]], y + FENCE), b2 = at([w[2], w[3]], y + FENCE);
      add([a, b, b2, a, b2, a2], [a, b, a2, b2, a, a2, b, b2], this.theme.error, 0.35, 'walls', i);
    });
  }

  /** While the robot cleans, a ring pulses around it. */
  setCleaning(on) {
    this.robot.userData.cleaning = on;
    this.effects.setCleaning(on);
    this.dirty = true;
  }

  /** A tag over the robot saying what it does (washing its mops, charging, an error…), or null for none. */
  setBadge(text, warn = false) {
    const el = this.badge.element;
    this.badge.visible = !!text;
    el.textContent = text ?? '';
    el.dataset.warn = String(warn);
    this.dirty = true;
  }

  /** Mark where the robot is now as where it got stuck, with why; it stays until a new task starts. */
  markStuck(text) {
    // Where the robot really is, not where the one drawn has got to; in map mm, so it moves with the model.
    const at = this.map?.robot ?? this.map?.dock;
    this.stuck = at ? { at, text } : null;
    this._buildStuck();
  }

  _buildStuck() {
    clearGroup(this.stuckGroup);
    if (!this.stuck || !this.xf) return;
    const { at: [mx, my], text } = this.stuck;
    const [x, z] = this.xf.point(mx, my), floor = this.xf.floor, color = this.theme?.error ?? '#db4437';
    const ring = new Mesh(new RingGeometry(0.26, 0.32, 48), new MeshBasicMaterial({ color, transparent: true, opacity: 0.9, depthWrite: false }));
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(x, floor + LIFT * 2, z);
    const el = document.createElement('div');
    el.className = 'thing';
    el.dataset.warn = 'true';
    el.textContent = `⚠️ ${text}`;
    const tag = new CSS2DObject(el);
    tag.position.set(x, floor + 0.25, z);
    this.stuckGroup.add(ring, tag);
    this.dirty = true;
  }

  /** Where past cleanings went (their paths), shown on the floor; null hides it. */
  setCoverage(paths) {
    this.effects.setCoverage(paths);
    this.dirty = true;
  }

  /** Which floor effects show: { dust, wet }. */
  setEffects(shown) {
    this.effects.setShown(shown);
    this.dirty = true;
  }

  /** Minutes the mopped floor takes to dry. */
  setDryTime(minutes) {
    this.effects.setDryTime(minutes);
  }

  /** Language of the obstacles' names ('en', 'es'). */
  setLanguage(lang) {
    if (lang === this.lang) return;
    this.lang = lang;
    if (this.map) this.setMap(this.map);
  }

  /** The rooms picked to clean: an id, a list of them, or none. */
  select(ids) {
    this.selected = (ids == null ? [] : [].concat(ids)).map(String);
    if (this.map) this.setMap(this.map);
  }

  // ---------- building ----------

  _rectMesh(runs, y, color, opacity) {
    const { left, top, size } = this.map.grid;
    const pos = [];
    for (const [x0, y0, x1, y1] of cellRects(runs)) {
      // Cell corners in map mm → model. A rectangle stays a parallelogram after any rotation, so 4 corners do.
      const c = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]].map(([i, j]) => this.xf.point(left + i * size, top + j * size));
      pos.push(...c[0], ...c[1], ...c[2], ...c[0], ...c[2], ...c[3]);   // facing up: the map → model turn is a mirror
    }
    const g = new BufferGeometry();
    const xyz = new Float32Array((pos.length / 2) * 3);
    for (let i = 0, k = 0; i < pos.length; i += 2, k += 3) { xyz[k] = pos[i]; xyz[k + 1] = y; xyz[k + 2] = pos[i + 1]; }
    g.setAttribute('position', new Float32BufferAttribute(xyz, 3));
    return new Mesh(g, new MeshBasicMaterial({ color, transparent: opacity < 1, opacity, depthWrite: opacity >= 1 }));
  }

  _wallMesh(runs, height, color) {
    const { left, top, size } = this.map.grid;
    const rects = cellRects(runs);
    const walls = new InstancedMesh(new BoxGeometry(1, 1, 1), new MeshStandardMaterial({ color, roughness: 0.9 }), rects.length);
    const o = new Object3D();
    rects.forEach(([x0, y0, x1, y1], i) => {
      const [ax, az] = this.xf.point(left + x0 * size, top + y0 * size);
      const [bx, bz] = this.xf.point(left + x1 * size, top + y1 * size);
      const [cx, cz] = this.xf.point(left + x1 * size, top + y0 * size);
      o.position.set((ax + bx) / 2, this.xf.floor + height / 2, (az + bz) / 2);
      o.rotation.y = Math.atan2(-(cz - az), cx - ax);
      o.scale.set(Math.hypot(cx - ax, cz - az), height, Math.hypot(bx - cx, bz - cz));
      o.updateMatrix();
      walls.setMatrixAt(i, o.matrix);
    });
    return walls;
  }

  _buildMap() {
    clearGroup(this.mapGroup);
    clearGroup(this.labelGroup);
    const { cells = {}, rooms = {} } = this.map;
    const th = this.theme;
    if (this.bare) {
      const ids = Object.keys(cells).filter((id) => id !== WALL).sort((a, b) => a - b);
      ids.forEach((id, i) => {
        const tint = rooms[id] ? mix(th.bg, ROOM_COLORS[i % ROOM_COLORS.length], th.dark ? 0.35 : 0.28) : mix(th.bg, th.fg2, 0.12);
        this.mapGroup.add(this._rectMesh(cells[id], this.xf.floor, tint, 1));
      });
      if (cells[WALL]) this.mapGroup.add(this._wallMesh(cells[WALL], MAP_WALL, mix(th.bg, th.fg, th.dark ? 0.55 : 0.35)));
      if (this.map.dock) this.mapGroup.add(this._dockMesh());
    }
    for (const [id, r] of Object.entries(rooms)) {
      if (!r.name || !cells[id]) continue;
      const [x, z] = this.xf.point(r.x, r.y);
      const el = document.createElement('div');
      el.className = 'room';
      el.textContent = r.name;
      const label = new CSS2DObject(el);
      label.position.set(x, this.xf.floor + 0.3, z);
      label.userData.id = Number(id);
      this.labelGroup.add(label);
    }
    this.labelGroup.visible = this.showLabels;
  }

  /** Obstacles where the robot found them, what the lidar newly sees, and (without a model) recognised furniture. */
  _buildThings() {
    clearGroup(this.thingGroup);
    const { obstacles = [], furniture = [], new_cells: fresh = [], grid } = this.map;
    const th = this.theme, floor = this.xf.floor;
    for (const o of obstacles) {
      const kind = OBSTACLES[o.type] ?? OBSTACLES.obstacle;
      const [w, h, d] = kind.size;
      const color = kind.warn ? th.error : th.warning;
      const geo = kind.flat ? new CircleGeometry(0.5, 32) : kind.round ? new CylinderGeometry(0.5, 0.5, 1, 24) : new BoxGeometry(1, 1, 1);
      const mesh = new Mesh(geo, kind.flat
        ? new MeshBasicMaterial({ color, transparent: true, opacity: 0.55, depthWrite: false })
        : new MeshStandardMaterial({ color, roughness: 0.6 }));
      const [X, Z] = this.xf.point(o.x, o.y);
      if (kind.flat) {
        mesh.rotation.x = -Math.PI / 2;
        mesh.scale.set(w, d, 1);
        mesh.position.set(X, floor + LIFT * 3, Z);
      } else {
        mesh.scale.set(w, h, d);
        mesh.position.set(X, floor + h / 2, Z);
        mesh.rotation.y = turnOf(o.x, o.y);
      }
      // A ring so a 3 cm sock still shows from across the house.
      const ring = new Mesh(new RingGeometry(0.2, 0.24, 40), new MeshBasicMaterial({ color, transparent: true, opacity: 0.8, depthWrite: false }));
      ring.rotation.x = -Math.PI / 2;
      ring.position.set(X, floor + LIFT * 2, Z);
      const el = document.createElement('div');
      el.className = 'thing';
      el.dataset.warn = String(!!kind.warn);
      el.dataset.ignored = String(!!o.ignored);
      el.textContent = thingLabel(o.type, this.lang);
      const tag = new CSS2DObject(el);
      tag.position.set(X, floor + Math.max(0.25, h + 0.15), Z);
      // A tap on its tag offers what there is: to have the robot ignore it (the cloud's, with a code), its photo.
      if (o.code != null || o.photo) tag.userData.obstacle = o;
      this.thingGroup.add(mesh, ring, tag);
    }
    if (fresh.length && grid) {
      const blocks = this._wallMesh(fresh, NEW_HEIGHT, th.warning);
      blocks.material.transparent = true;
      blocks.material.opacity = 0.8;
      this.thingGroup.add(blocks);
    }
    if (this.bare) {
      const mat = new MeshStandardMaterial({ color: mix(th.bg, th.fg2, th.dark ? 0.45 : 0.35), roughness: 0.8, transparent: true, opacity: 0.85 });
      for (const f of furniture) {
        const h = FURNITURE_HEIGHT[f.type] ?? 0.6;
        const [X, Z] = this.xf.point(f.x0 + f.width / 2, f.y0 + f.height / 2);
        const box = new Mesh(new BoxGeometry(f.width / 1000, h, f.height / 1000), mat);
        box.position.set(X, floor + h / 2, Z);
        box.rotation.y = this.xf.heading(f.angle) - Math.PI / 2;   // its width along the map's x turned by angle
        box.userData.solid = true;   // hides marks behind it in the camera's picture, and isn't one
        this.thingGroup.add(box);
      }
    }
    this.dirty = true;
  }

  _dockMesh() {
    // About an X10+ self-empty station: 0.34 m wide, 0.45 m tall, standing behind the docked robot.
    const [x, y, a] = this.map.dock;
    const [px, pz] = this.xf.point(x, y), h = this.xf.heading(a);
    const m = new Mesh(new BoxGeometry(0.34, 0.45, 0.25), new MeshStandardMaterial({ color: this.theme.dark ? '#3a3d44' : '#2e3138', roughness: 0.6 }));
    m.position.set(px - 0.3 * Math.sin(h), this.xf.floor + 0.225, pz - 0.3 * Math.cos(h));
    m.rotation.y = h;
    return m;
  }

  _buildOverlay() {
    clearGroup(this.overlayGroup);
    const { cells = {}, active = [] } = this.map;
    const accent = this.theme.accent;
    const ids = new Set([...active.map(String), ...this.selected]);
    for (const id of ids) {
      if (!cells[id]) continue;
      const strong = this.selected.includes(id);
      this.overlayGroup.add(this._rectMesh(cells[id], this.xf.floor + LIFT, accent, strong ? 0.45 : 0.22));
    }
  }

  /** path: strokes [{ mode, points: [[x, y], …] }] in map mm. */
  _setPath(path) {
    if (this.path) {
      this.scene.remove(this.path);
      this.path.geometry.dispose();
      this.path.material.dispose();
      this.path = null;
    }
    this.segmentsAt = [0];   // how many of the line's segments the path's first k points make
    for (const { points: line = [] } of path ?? []) line.forEach((_, i) => this.segmentsAt.push(this.segmentsAt.at(-1) + (i ? 1 : 0)));
    if (!path?.length) return;
    const y = this.xf.floor + LIFT * 1.5;
    const at = ([x, yy]) => { const [X, Z] = this.xf.point(x, yy); return V(X, y, Z); };
    const pts = [];
    for (const { points: line = [] } of path) for (let i = 1; i < line.length; i++) pts.push(at(line[i - 1]), at(line[i]));
    this.path = new LineSegments(new BufferGeometry().setFromPoints(pts),
      new LineBasicMaterial({ color: this.theme.accent, transparent: true, opacity: 0.55 }));
    this.scene.add(this.path);
  }

  /** The path's points the robot hasn't reached yet as it glides: those of the poses still queued, and the rest of its glide. */
  _pathAhead() {
    let n = this.queue.reduce((k, q) => k + q.via.filter((v) => !v.pose).length, 0);
    const g = this.glide;
    if (g && g.points.length > 2) {
      const lengths = g.points.slice(1).map(([x, z], i) => Math.hypot(x - g.points[i][0], z - g.points[i][1]));
      const total = lengths.reduce((a, b) => a + b, 0);
      const done = Math.min(1, (performance.now() - g.t0) / g.dur) * total;
      let d = 0;
      // via points are 1 … length - 2
      for (let i = 0; i < g.points.length - 2; i++) if ((d += lengths[i]) > done + 1e-6 && !g.points[i + 1].pose) n++;
    }
    return n;
  }

  /** Show the path, and the floor effects along it, only as far as the robot got: they don't run ahead of it. */
  _revealPath() {
    const path = this.map?.path ?? [];
    const shown = Math.max(0, this.segmentsAt.length - 1 - this._pathAhead());
    if (shown === this.shownPoints) return false;
    this.shownPoints = shown;
    this.path?.geometry.setDrawRange(0, this.segmentsAt[shown] * 2);
    let left = shown;
    const cut = path.map((st) => { const pts = (st.points ?? []).slice(0, left); left -= pts.length; return { ...st, points: pts }; }).filter((st) => st.points.length);
    this.effects.setMap({ ...this.map, path: cut }, this.xf);
    return true;
  }

  /** The path's points since the last message, if it grew (a new task starts over): where the robot went meanwhile. */
  _pathSince(path) {
    const points = (path ?? []).flatMap((s) => s.points ?? []);
    const first = points[0]?.join() ?? null;
    const grew = first !== null && first === this.pathFirst && points.length >= this.pathCount;
    const since = grew ? points.slice(this.pathCount) : [];
    if (!grew && first !== this.pathFirst && this.pathFirst !== null) {   // a new task: the last one's poses don't hold it up
      this.stuck = null;
      clearGroup(this.stuckGroup);
      this.queue = [];
      this.glide = null;
    }
    this.pathFirst = first;
    this.pathCount = points.length;
    return since;
  }

  _setPose([x, y, a], via = []) {
    const [X, Z] = this.xf.point(x, y);
    const to = { x: X, z: Z, h: this.xf.heading(a), via: via.map(([vx, vy]) => this.xf.point(vx, vy)) };
    const now = performance.now();
    const r = this.robot;
    if (!r.visible) {
      r.visible = true;
      this._placeRobot(to);
      this.lastBatch = now;
      return;
    }
    const last = this.queue.at(-1) ?? this.glide?.to ?? r.userData.pose;
    if (last.x === to.x && last.z === to.z && last.h === to.h) return;
    // Poses come in batches, one per tick of the integration with the frames the robot logged since. Learn how far
    // apart the batches are and how many poses they bring, and play the poses back over that time, so the robot
    // keeps moving instead of jumping and waiting.
    if (now - this.lastBatch > BATCH_MS) {
      const gap = Math.min(MAX_GLIDE, now - this.lastBatch);
      this.batchGap = this.batchGap ? this.batchGap * 0.7 + gap * 0.3 : gap;
      this.perBatch = this.perBatch * 0.7 + Math.max(1, this.inBatch) * 0.3;
      this.inBatch = 0;
      this.lastBatch = now;
      this.catchUpBy = now + MAX_LAG;
    }
    this.inBatch += 1;
    this.queue.push(to);
    if (this.queue.length > MAX_QUEUE) {   // far behind: catch up, still along the path
      const skipped = this.queue.splice(0, this.queue.length - MAX_QUEUE);
      // The skipped poses aren't the path's points: marked, so the path shown doesn't count them and draw back.
      this.queue[0].via = [...skipped.flatMap((p) => [...p.via, Object.assign([p.x, p.z], { pose: true })]), ...this.queue[0].via];
    }
  }

  /** Start gliding to the next queued pose; quicker when more are waiting. */
  _nextGlide(now) {
    const to = this.queue.shift();
    const from = this.robot.userData.pose;
    let dh = (to.h - from.h) % (2 * Math.PI);
    if (dh > Math.PI) dh -= 2 * Math.PI;
    if (dh < -Math.PI) dh += 2 * Math.PI;
    const each = (this.batchGap || 1000) / Math.max(1, this.perBatch);
    const dur = Math.min(MAX_GLIDE, Math.max(MIN_GLIDE, Math.min(each / Math.max(1, this.queue.length), (this.catchUpBy - now) / (this.queue.length + 1))));
    // Along the path it drew since the last pose, so it goes round furniture instead of straight through.
    this.glide = { t0: now, dur, from: { ...from }, to, dh, points: [[from.x, from.z], ...to.via, [to.x, to.z]] };
  }

  _placeRobot(p) {
    this.robot.userData.pose = p;
    this.robot.position.set(p.x, this.xf.floor, p.z);
    this.robot.rotation.y = p.h;
  }

  _holoModel(meshes, opacity) {
    const u = { color: { value: new Color() }, base: { value: new Color() }, opacity: { value: opacity } };
    const kind = () => {   // the same light, cut at a height of its own
      const uniforms = { ...u, top: { value: NO_TOP } }, common = { uniforms, transparent: true, depthWrite: false };
      return { uniforms, surface: new ShaderMaterial({ ...HOLO_SURFACE, ...common, side: FrontSide }), edge: new ShaderMaterial({ ...HOLO_EDGE, ...common }) };
    };
    const parts = { walls: kind(), furniture: kind() };
    for (const o of meshes) {
      const { surface, edge } = parts[o.userData.part];
      [].concat(o.material).forEach(disposeMaterial);
      o.material = surface;
      o.add(new LineSegments(new EdgesGeometry(o.geometry, HOLO_EDGE_ANGLE), edge));
    }
    this.holo = { uniforms: u, parts, materials: Object.values(parts).flatMap((p) => [p.surface, p.edge]) };
    this._holoTheme();
    this._cutHouse();
  }

  _holoTheme() {
    if (!this.holo || !this.theme) return;
    const th = this.theme, u = this.holo.uniforms;
    const color = cssColor(this.model?.color, th.model, th.bg);
    u.color.value.set(color);
    u.base.value.set(mix(th.bg, color, th.dark ? 0.25 : 0.45));
    for (const m of this.holo.materials) m.blending = th.dark ? AdditiveBlending : NormalBlending;
  }

  // ---------- camera ----------

  _bounds() {
    if (this.modelBox && !this.modelBox.isEmpty()) return this.modelBox.clone();
    const box = new Box3().setFromObject(this.mapGroup);
    if (box.isEmpty() && this.robot.visible) box.setFromCenterAndSize(this.robot.position, V(4, 1, 4));
    return box;
  }

  /**
   * view: '3d' (from above at an angle) or 'plan' (straight down, the map's +y up the screen): where the person saved
   * that view (setHomes), else the whole house framed.
   */
  setView(name, instant = false) {
    this._still();
    this.view = name;
    this.kept = null;
    const home = this.homes[name];
    this._lens(!!home);
    let pos, center;
    if (home) {
      ({ pos, target: center } = this._place(home));
      this.controls.maxDistance = Math.max(this.controls.maxDistance, pos.distanceTo(center) * 1.5);
    } else {
      const box = this._bounds();
      if (box.isEmpty()) return;
      center = box.getCenter(V(0, 0, 0)).setY(this.xf?.floor ?? 0);
      const size = box.getSize(V(0, 0, 0));
      const t = Math.tan((FOV / 2) * Math.PI / 180);
      const aspect = this.camera.aspect || 1.6;
      const d = Math.max((size.z / 2 + 0.5) / t, (size.x / 2 + 0.5) / (t * aspect));
      const dir = name === 'plan' ? V(0, 1, 0.0001) : V(0, 0.78, 0.62);
      pos = center.clone().add(dir.normalize().multiplyScalar(d * (name === 'plan' ? 1 : 0.95)));
      this.controls.maxDistance = Math.max(80, d * 3);
    }
    this.framed = true;
    if (instant || this.calm.matches) {
      this.tween = null;
      this.camera.position.copy(pos);
      this.controls.target.copy(center);
      this.controls.update();
      this.onArrived?.();
    } else {
      this.tween = { t0: performance.now(), dur: 800, pos, target: center, fromPos: this.camera.position.clone(), fromTarget: this.controls.target.clone() };
    }
    this.dirty = true;
  }

  /**
   * How tall the model's walls, or its furniture (part), are drawn: `share` of the model's height, from the floor (1 is
   * all of it). Lower, they are cut level, so the rooms show from the side as from above. Only the model: the robot, the
   * marks and the floor stay. A model that doesn't tell them apart (`parted`) is all cut as walls.
   */
  setHeight(part, share) {
    this.shares[part] = Math.min(1, Math.max(0, Number(share) || 0));
    this._cutHouse();
    this.sight.reset();
  }

  /** Where the walls, or the furniture, are cut now (m, the scene's y), or NO_TOP when they aren't. */
  _top(part) {
    const box = this.modelBox, share = this.shares[part];
    if (share >= 1 || !box || box.isEmpty()) return NO_TOP;
    const floor = this.xf?.floor ?? box.min.y;
    return floor + Math.max(LOWEST[part], (box.max.y - floor) * share);
  }

  /** Cut the walls and the furniture where they are to be, or draw them whole. */
  _cutHouse(whole = false) {
    for (const [part, plane] of Object.entries(this.cuts)) {
      plane.constant = whole ? NO_TOP : this._top(part);
      if (this.holo) this.holo.parts[part].uniforms.top.value = plane.constant;
    }
    this.renderer.localClippingEnabled = Object.values(this.cuts).some((p) => p.constant < NO_TOP);
    this.dirty = true;
  }

  /** Where the camera is, as onCamera gives it and putCamera takes it back. */
  cameraAt() {
    return this._at(this.camera.position, this.controls.target);
  }

  /** Where the camera will rest: the end of the glide under way, if one is; else where it is. */
  restingAt() {
    return this.tween ? this._at(this.tween.pos, this.tween.target) : this.cameraAt();
  }

  /**
   * A camera place, to the millimetre, with its turn (`az`, radians, as OrbitControls measures it): looking straight
   * down, the turn is all in a sideways offset too small for millimetres to keep.
   */
  _at(pos, target) {
    const r = (v) => v.toArray().map((n) => Math.round(n * 1000) / 1000);
    const az = Math.round(Math.atan2(pos.x - target.x, pos.z - target.z) * 1e4) / 1e4;
    return { view: this.view, pos: r(pos), target: r(target), az };
  }

  /** The camera's position and target for a place (cameraAt's), turned as it was if it says so. */
  _place(at) {
    const pos = V(0, 0, 0).fromArray(at.pos), target = V(0, 0, 0).fromArray(at.target);
    if (Number.isFinite(at.az)) {
      const off = pos.clone().sub(target), side = Math.max(Math.hypot(off.x, off.z), off.length() * 1e-4);
      off.x = side * Math.sin(at.az);
      off.z = side * Math.cos(at.az);
      pos.copy(target).add(off);
    }
    return { pos, target };
  }

  /** The glide a hand left on the map stops: a view or a place chosen now stays where it is put. */
  _still() {
    this.controls._sphericalDelta?.set(0, 0, 0);
    this.controls._panOffset?.set(0, 0, 0);
    this.settling = false;   // and what it was gliding to isn't kept
  }

  /** Where each view shows when chosen ({ '3d': cameraAt's, 'plan': … }): a view without one frames the house. */
  setHomes(homes) {
    this.homes = Object.fromEntries(Object.entries(homes ?? {}).filter(([view, at]) => isCamera(at) && at.view === view));
  }

  /** Whether the camera is (or `now` is) where `at` (cameraAt's) put it, give or take a centimetre and a turn. */
  isAt(at, now = this.cameraAt()) {
    const near = (a, b) => a.every((n, i) => Math.abs(n - b[i]) < 0.01);
    const turn = Math.abs(Math.atan2(Math.sin((at?.az ?? now.az) - now.az), Math.cos((at?.az ?? now.az) - now.az)));
    return isCamera(at) && at.view === now.view && near(at.pos, now.pos) && near(at.target, now.target) && turn < 0.01;
  }

  /** Put the camera back where the person left it (cameraAt's), instead of framing the house; false if it isn't one. */
  putCamera(at) {
    if (!isCamera(at)) return false;
    this._still();
    this.view = at.view;
    this.tween = null;
    const { pos, target } = this._place(at);
    this.camera.position.copy(pos);
    this.controls.target.copy(target);
    this.controls.maxDistance = Math.max(this.controls.maxDistance, this.camera.position.distanceTo(this.controls.target) * 1.5);
    this.controls.update();
    this.kept = this.cameraAt();
    this.framed = true;
    this._lens(true);
    this.dirty = true;
    return true;
  }

  /**
   * Full screen, or back on the card (null): `cardAspect` is the map's width over its height there. Full screen a finger
   * moves the map and the wheel zooms, with no page to scroll.
   */
  setFull(cardAspect) {
    this.cardAspect = cardAspect;
    this._fingers();
    this._resize();
  }

  /**
   * How wide the camera sees from a place the person chose: full screen, at least as much of the house from side to side
   * as on the card (a phone's screen is narrower for its height), without moving the camera, so its place stays as kept.
   */
  _lens(chosen) {
    const zoom = chosen && this.cardAspect ? Math.min(1, this.camera.aspect / this.cardAspect) : 1;
    if (zoom === this.camera.zoom) return;
    this.camera.zoom = zoom;
    this.camera.updateProjectionMatrix();
    this.dirty = true;
  }

  /** What a finger does on the map: scroll the page, unless it draws on the map or there is no page to scroll. */
  _fingers() {
    const mine = this.zoneMode || this.restrictMode || this.cardAspect != null;
    this.renderer.domElement.style.touchAction = mine ? 'none' : 'pan-y';
  }

  setFollow(on) {
    this.follow = on;
    this.turning = null;
    if (on && this.robot.visible) {
      // Close in on the robot, from where its room is best seen.
      const id = this._robotRoom(), now = performance.now();
      this.room = { id, since: now, shown: id, looked: now };
      const target = this.robot.position.clone();
      this._glideTo(target.clone().addScaledVector(this._from(id), FOLLOW), target);
    }
    this.dirty = true;
  }

  /** A hand moved the map while the camera followed the robot: the hand has it from here. */
  _letGo() {
    if (!this.follow) return;
    this.follow = false;
    this.turning = null;
    this.onLetGo?.();
  }

  _glideTo(pos, target) {
    this._still();
    this.tween = { t0: performance.now(), dur: this.calm.matches ? 1 : 800, pos, target, fromPos: this.camera.position.clone(), fromTarget: this.controls.target.clone() };
    this.dirty = true;
  }

  /** The room the robot, as drawn, is in, or null. */
  _robotRoom() {
    const { x, z } = this.robot.position;
    return this.map?.grid && this.xf ? roomAt(this.map, ...this.xf.toMap(x, z)) : null;
  }

  /** The direction to see room `id` from: in Plan and where it isn't known, the camera's now. */
  _from(id) {
    if (this.view !== 'plan' && !this.sight.done && !this.sight.seen[id]) this._look(true);
    const best = this.view === 'plan' ? null : this.sight.best(id);
    return best ? towards(best) : this.camera.position.clone().sub(this.controls.target).normalize();
  }

  /** Look at the house from one angle more, or from all those left now; not while there is no house yet. */
  _look(all = false) {
    if (!this.xf || !this.map?.grid || (!this.bare && !this.modelBox)) return;
    const { left, top, size } = this.map.grid;
    this.sight[all ? 'finish' : 'step']({
      scene: this.scene, house: this.bare ? this.mapGroup : this.modelGroup, box: this._bounds(), floor: this.xf.floor,
      tops: { walls: this._top('walls'), furniture: this._top('furniture') },
      rooms: () => Object.fromEntries(Object.keys(this.map.rooms ?? {}).filter((id) => this.map.cells?.[id]).map((id) => {
        const runs = this.map.cells[id], points = [];
        for (let i = 0; i + 2 < runs.length; i += 3) {
          for (let k = 0; k < runs[i + 2]; k++) points.push(this.xf.point(left + (runs[i] + k + 0.5) * size, top + (runs[i + 1] + 0.5) * size));
        }
        return [id, points];
      })),
    });
  }

  /** Following: once the robot has settled in another room, turn slowly to where that one is best seen from. */
  _turnWithRoom(now, dt) {
    const { room, view } = this;
    if (now - room.looked > 500) {
      room.looked = now;
      const id = this._robotRoom();
      if (id !== room.id) Object.assign(room, { id, since: now });
      else if (id != null && id !== room.shown && now - room.since > SETTLED && view !== 'plan' && this.sight.seen[id]) {
        const off = this.camera.position.clone().sub(this.controls.target), r = off.length();
        const best = this.sight.best(id, { az: Math.atan2(off.x, off.z), el: Math.asin(off.y / r) });
        room.shown = id;
        if (best) this.turning = { ...best, speed: 0 };
      }
    }
    if (!this.turning) return false;
    const off = this.camera.position.clone().sub(this.controls.target), r = off.length();
    const az = Math.atan2(off.x, off.z), el = Math.asin(off.y / r), to = this.turning;
    const [da, de] = [turn(az, to.az), to.el - el];
    const left = Math.hypot(da, de), there = left < 0.01 || this.calm.matches;
    to.speed = Math.min(to.speed + 1.5 * dt, TURN_SPEED, 1.8 * left + 0.02);   // it starts and stops gently
    const share = there ? 1 : Math.min(1, (to.speed * dt) / left);
    if (there) this.turning = null;
    this.camera.position.copy(this.controls.target).addScaledVector(towards({ az: az + da * share, el: el + de * share }), r);
    return true;
  }

  /** Show a room up close, whole and from where its floor is best seen (in Plan, from above); false if it isn't on the map. */
  showRoom(id) {
    const { map, xf } = this, runs = map?.cells?.[id];
    if (!runs?.length || !xf) return false;
    this._resize();   // what closed just before may have left the map more room
    const { left, top, size } = map.grid, floor = [];
    for (let i = 0; i + 2 < runs.length; i += 3) {
      for (const x of [runs[i], runs[i] + runs[i + 2]]) for (const y of [runs[i + 1], runs[i + 1] + 1]) floor.push(xf.point(left + x * size, top + y * size));
    }
    const mid = (k) => (Math.min(...floor.map((p) => p[k])) + Math.max(...floor.map((p) => p[k]))) / 2;
    const target = V(mid(0), xf.floor, mid(1)), dir = this._from(id);
    // How far, for all its floor, and a metre up from it, to be in the picture with some room around.
    this._lens(true);
    const right = UP.clone().cross(dir).normalize(), up = dir.clone().cross(right);
    const t = (Math.tan((FOV / 2) * Math.PI / 180) / this.camera.zoom) * 0.85;
    const d = Math.max(2.5, ...floor.flatMap(([x, z]) => [0, 1].map((y) => {
      const p = V(x, xf.floor + y, z).sub(target);
      return p.dot(dir) + Math.max(Math.abs(p.dot(right)) / (t * this.camera.aspect), Math.abs(p.dot(up)) / t);
    })));
    this.controls.maxDistance = Math.max(this.controls.maxDistance, d * 1.5);
    this.framed = true;
    this.kept = this._at(target.clone().addScaledVector(dir, d), target);   // the person's place: a resize leaves it
    this._glideTo(target.clone().addScaledVector(dir, d), target);
    this.settling = true;   // and once there it is kept, as if moved there by hand
    return true;
  }

  // ---------- fingers ----------

  /** The point of the floor under client px [x, y], or null (the sky, or too far to hold on to). */
  _groundAt([x, y]) {
    const r = this.renderer.domElement.getBoundingClientRect();
    this.camera.updateMatrixWorld();
    this.raycaster.setFromCamera(new Vector2(((x - r.left) / r.width) * 2 - 1, -((y - r.top) / r.height) * 2 + 1), this.camera);
    const p = this.raycaster.ray.intersectPlane(new Plane(UP.clone(), -(this.xf?.floor ?? 0)), V(0, 0, 0));
    return p && p.distanceTo(this.camera.position) < 6 * this.camera.position.distanceTo(this.controls.target) ? p : null;
  }

  /** The floor sticks to the fingers: what was under `from` is under `to` now, nearer or farther and turned by `twist`. */
  _drag(from, to, twist) {
    const held = this._groundAt(middle(from));
    if (!held) return;
    const { controls } = this, { target } = controls, { position } = this.camera;
    const d = position.distanceTo(target), k = Math.min(controls.maxDistance, Math.max(controls.minDistance, d * pinch(from, to))) / d;
    for (const p of [position, target]) p.sub(held).multiplyScalar(k).applyAxisAngle(UP, twist).add(held);
    controls.update();   // it looks from there now
    const at = this._groundAt(middle(to));
    if (at) {
      const by = held.sub(at).setY(0), next = target.clone().add(by), { min, max } = this.around;
      if (!this.around.isEmpty()) by.add(next.clone().clamp(min, max).sub(next).setY(0));   // not off, away from the house
      position.add(by);
      target.add(by);
      controls.update();
    }
    this.dirty = true;
  }

  /** Two fingers side by side: across, the house turns; up and down, it is seen from lower or higher. */
  _tilt(dx, dy) {
    const { target, maxPolarAngle } = this.controls, off = this.camera.position.clone().sub(target), r = off.length();
    const k = Math.PI / this.container.clientHeight;
    const az = Math.atan2(off.x, off.z) - dx * k, down = Math.min(maxPolarAngle, Math.max(1e-4, Math.acos(off.y / r) - dy * k));
    this.camera.position.copy(target).addScaledVector(towards({ az, el: Math.PI / 2 - down }), r);
    this.controls.update();
    this.dirty = true;
  }

  /** While the camera's picture shows, a faint wedge in front of the robot: what its camera sees. */
  setEyeCone(on, fov = EYE.fov) {
    const cone = this.robot.userData.cone;
    if (on && cone.userData.fov !== fov) {
      cone.geometry.dispose();
      const a = (Math.min(170, Math.max(10, fov)) * Math.PI) / 180;
      cone.geometry = new CircleGeometry(1.2, 32, -Math.PI / 2 - a / 2, a);   // rotated flat: -π/2 is the robot's front
      cone.userData.fov = fov;
    }
    cone.material.color.set(this.theme?.accent ?? '#03a9f4');
    cone.visible = on;
    this.dirty = true;
  }

  /**
   * What the robot's camera sees of the card's marks (obstacles and their names, the path, zones, no-go zones and
   * virtual walls, where it got stuck),
   * drawn into `ctx`, a canvas over its video at the video's shape. The walls and the model hide what is behind them;
   * with `walls` they are drawn too, faint, to line the marks up with the picture. With `picture` it draws the whole
   * house as the camera would see it, and no names (the demo's stand-in for the video). False when there is no robot.
   */
  drawEye(ctx, { fov = EYE.fov, height = EYE.height, tilt = EYE.tilt, walls = false, picture = false } = {}) {
    const out = ctx.canvas;
    ctx.clearRect(0, 0, out.width, out.height);
    const r = this.renderer, gl = r.domElement, w = gl.width, h = gl.height;
    if (!this.robot.visible || !this.xf || !w || !h) return false;
    // The renderer draws its whole canvas: the picture is the middle of it, at the picture's shape.
    const aspect = out.width / out.height, sw = Math.min(w, h * aspect), sh = sw / aspect;
    const half = Math.atan(Math.tan((fov * Math.PI) / 360) / aspect);   // half the picture's height, as an angle
    const eye = this._eye ??= new PerspectiveCamera(60, 1, 0.03, 40);
    eye.fov = (2 * Math.atan((Math.tan(half) * h) / sh) * 180) / Math.PI;
    eye.aspect = w / h;
    eye.updateProjectionMatrix();
    const p = this.robot.position, fx = Math.sin(this.robot.rotation.y), fz = Math.cos(this.robot.rotation.y);
    eye.position.set(p.x + fx * ROBOT_R, p.y + height, p.z + fz * ROBOT_R);
    eye.lookAt(eye.position.x + fx, eye.position.y - Math.tan((tilt * Math.PI) / 180), eye.position.z + fz);
    this._cutHouse(true);   // the robot's camera sees the house whole; the card's view gets them cut again below

    if (picture) {
      const hide = [this.robot, this.labelGroup, this.marginGroup].filter((o) => o.visible);   // what a camera would see
      hide.forEach((o) => { o.visible = false; });
      r.render(this.scene, eye);
      hide.forEach((o) => { o.visible = true; });
      ctx.drawImage(gl, (w - sw) / 2, (h - sh) / 2, sw, sh, 0, 0, out.width, out.height);
      this._cutHouse();
      r.render(this.scene, this.camera);
      return true;
    }
    const was = new Map(this.scene.children.map((o) => [o, o.visible]));
    const only = (list) => this.scene.children.forEach((o) => { o.visible = was.get(o) && (o.isLight || list.includes(o)); });
    const solid = this.thingGroup.children.filter((o) => o.userData.solid && o.visible);   // furniture: hides, isn't a mark
    const autoClear = r.autoClear;
    r.autoClear = false;
    r.clear();
    // The walls and the model first, only into the depth buffer (pushed back a little, so marks on the floor win).
    only([this.mapGroup, this.modelGroup]);
    this.scene.overrideMaterial = walls ? null : (this._eyeDepth ??= new MeshBasicMaterial({
      colorWrite: false, polygonOffset: true, polygonOffsetFactor: 2, polygonOffsetUnits: 2,
    }));
    r.render(this.scene, eye);
    this.scene.overrideMaterial = null;
    only([this.restrictGroup, this.thingGroup, this.marginGroup, this.zoneGroup, this.stuckGroup, this.path].filter(Boolean));
    solid.forEach((o) => { o.visible = false; });
    r.render(this.scene, eye);
    solid.forEach((o) => { o.visible = true; });
    was.forEach((v, o) => { o.visible = v; });
    r.autoClear = autoClear;
    ctx.save();
    if (walls) ctx.globalAlpha = 0.6;
    ctx.drawImage(gl, (w - sw) / 2, (h - sh) / 2, sw, sh, 0, 0, out.width, out.height);
    ctx.restore();
    // The card's own view back, before the page shows the canvas.
    this._cutHouse();
    r.render(this.scene, this.camera);
    this._eyeNames(ctx, eye, (v) => [(((v.x + 1) / 2) * w - (w - sw) / 2) * (out.width / sw), (((1 - v.y) / 2) * h - (h - sh) / 2) * (out.height / sh)]);
    return true;
  }

  /** The obstacles' names over the picture, above each one the camera sees and no wall hides. */
  _eyeNames(ctx, eye, toPicture) {
    const out = ctx.canvas, v = new Vector3(), k = out.width / 640, now = performance.now();
    const blockers = [this.mapGroup, this.modelGroup].filter((g) => g.visible);
    const ray = this._eyeRay ??= new Raycaster();
    ctx.save();
    ctx.font = `600 ${Math.round(24 * k)}px system-ui, -apple-system, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const at = new Vector3();
    for (const tag of this.thingGroup.children) {
      if (!tag.isCSS2DObject) continue;
      // Just over the obstacle: the 3D view's tag floats higher, which from the floor would be the ceiling.
      at.copy(tag.position).setY(this.xf.floor + EYE_NAME_HEIGHT);
      const d = at.distanceTo(eye.position);
      v.copy(at).project(eye);
      if (d > EYE_LABELS || v.z > 1 || Math.abs(v.x) > 1 || Math.abs(v.y) > 1) continue;   // only those in the picture
      // Whether a wall hides it changes only as the robot moves: checked now and then.
      const seen = tag.userData.eyeSeen;
      if (!seen || now - seen.at > EYE_OCCLUSION_MS) {
        ray.set(eye.position, at.clone().sub(eye.position).normalize());
        ray.far = d - 0.15;
        tag.userData.eyeSeen = { at: now, hidden: blockers.length > 0 && ray.intersectObjects(blockers, true).length > 0 };
      }
      if (tag.userData.eyeSeen.hidden) continue;
      const gap = this.showMargins ? this.marginOf?.get(tag.userData.obstacle) : null;
      const text = tag.element.textContent + (gap != null ? ` · ${Math.round(gap / 10)} cm` : '');
      const warn = tag.element.dataset.warn === 'true';
      const tw = ctx.measureText(text).width + 26 * k, th = 36 * k;
      let [x, y] = toPicture(v);
      x = Math.min(out.width - tw / 2, Math.max(tw / 2, x));   // kept inside the picture
      y = Math.min(out.height - th / 2, Math.max(th / 2 + 44 * k, y - th));   // above it, under the panel's buttons
      ctx.globalAlpha = tag.element.dataset.ignored === 'true' ? 0.55 : 0.92;
      ctx.fillStyle = warn ? (this.theme?.error ?? '#db4437') : (this.theme?.warning ?? '#ffa600');
      ctx.beginPath();
      ctx.roundRect(x - tw / 2, y - th / 2, tw, th, th / 2);
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.fillStyle = '#fff';
      ctx.fillText(text, x, y + k);
    }
    ctx.restore();
  }

  zoom(factor) {
    this.tween = null;   // from where it is now, not lost to the glide
    const offset = this.camera.position.clone().sub(this.controls.target);
    const d = Math.min(this.controls.maxDistance, Math.max(this.controls.minDistance, offset.length() / factor));
    this.camera.position.copy(this.controls.target).add(offset.setLength(d));
    this.controls.update();
    this.settling = true;
    this.dirty = true;
  }

  _tap(e) {
    const down = this._down;
    this._down = null;
    if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 6 || !this.map?.grid) return;
    // A room's name floats above the floor, and can stand over a wall or the next room: a tap on it means its room.
    const label = this.labelGroup.children.find(({ element }) => {
      const r = element.getBoundingClientRect();
      return e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
    });
    // An obstacle's tag: what to do about the obstacle.
    const thing = this.thingGroup.children.find((o) => o.isCSS2DObject && o.userData.obstacle && (() => {
      const r = o.element.getBoundingClientRect();
      return e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
    })());
    if (thing && !this.pointMode) {
      this.onObstacleTap?.(thing.userData.obstacle);
      return;
    }
    if (this.pointMode) {
      const at = this._floorAt(e);
      if (at) this.onPoint?.(at.map(Math.round));
      return;
    }
    if (label) {
      this.onRoomTap?.(label.userData.id);
      return;
    }
    const at = this._floorAt(e);
    if (at) this.onRoomTap?.(roomAt(this.map, ...at));
  }

  /** The map point (mm) on the floor under a pointer, or null. */
  _floorAt(e) {
    if (!this.xf) return null;
    const r = this.renderer.domElement.getBoundingClientRect();
    const ndc = new Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    this.raycaster.setFromCamera(ndc, this.camera);
    const hit = this.raycaster.ray.intersectPlane(new Plane(V(0, 1, 0), -this.xf.floor), V(0, 0, 0));
    return hit ? this.xf.toMap(hit.x, hit.z) : null;
  }

  /** While on, dragging on the floor draws a zone instead of turning the view. */
  setZoneMode(on) {
    this._dropCorner();
    this.zoneMode = on;
    this.controls.enableRotate = !on;
    this._fingers();
    this.renderer.domElement.style.cursor = on ? 'crosshair' : '';
    if (!on) this.setZones([]);
    this._drawCursor();
  }

  /** While on ('no_go', 'no_mop' or 'wall'), a drag on the floor draws one of those and a tap picks one; null ends it. */
  setRestrictMode(kind) {
    this.corner = null;
    this.restrictMode = kind;
    this.controls.enableRotate = !kind;
    this._fingers();
    this.renderer.domElement.style.cursor = kind ? 'crosshair' : '';
    this._showDraft(null);
    this._drawCursor();
  }

  /** The restrictions to draw instead of the map's while they are edited (null: the map's again), and the one picked. */
  setRestrictions(draft, picked = null) {
    this.restrictDraft = draft;
    this.restrictPicked = picked;
    this._buildRestrictions();
  }

  _restrictUp(e) {
    const from = this._zoneFrom, to = this._floorAt(e), down = this._down;
    this._zoneFrom = null;
    this._down = null;
    this._showDraft(null);
    if (!from || !to) return;
    const tap = down && Math.hypot(e.clientX - down[0], e.clientY - down[1]) <= 6;
    if (tap) this.onRestrictTap?.(to.map(Math.round));
    else this._drawn(from, to);
  }

  /** What was drawn from one map point to another: a zone to clean, or a restriction; false if it is too small to be one. */
  _drawn(from, to) {
    if (this.restrictMode === 'wall') {
      if (Math.hypot(to[0] - from[0], to[1] - from[1]) < MIN_ZONE) return false;
      this.onRestriction?.('wall', [...from, ...to].map(Math.round));
      return true;
    }
    const rect = zoneRect(from, to);
    if (rect[2] - rect[0] < MIN_ZONE || rect[3] - rect[1] < MIN_ZONE) return false;
    if (this.restrictMode) this.onRestriction?.(this.restrictMode, rect);
    else this.onZone?.(rect);
    return true;
  }

  // ---------- keyboard ----------

  /** Whether the floor is being drawn on, or a spot picked: the arrows move the cursor, not the map. */
  get drawing() { return !!(this.zoneMode || this.restrictMode || this.pointMode); }

  /** The map takes the keyboard. */
  focus() { this.renderer.domElement.focus({ preventScroll: true }); }

  /** The keyboard is on the map, or no longer: the cursor shows only then, and a corner half-way is let go. */
  _keys(on) {
    if (!on) this._dropCorner();
    this.keyed = on;
    this.renderer.domElement.dataset.keys = String(on);
    this._drawCursor();
  }

  /**
   * A key on the map; whether it was for it. The arrows move the map (with Shift, turn and tilt it) and + and − zoom. While
   * drawing or picking a spot, the arrows move a cursor over the floor and Enter sets a corner, or the spot, there: twice on
   * the same place while editing restrictions is a tap on it. Escape lets a corner go.
   */
  _key({ key, shiftKey }) {
    if (key === 'Escape') return this._dropCorner();
    if (key === '+' || key === '=' || key === '-' || key === '_') {
      this.zoom(key === '+' || key === '=' ? KEY_ZOOM : 1 / KEY_ZOOM);
      return true;
    }
    const arrow = ARROWS[key];
    if (this.drawing) {
      if (!this.keyed) this._keys(true);   // a mouse had it, and the focus is still there
      if (arrow) this._moveCursor(arrow, shiftKey ? CURSOR_FINE : CURSOR_STEP);
      else if (key === 'Enter' || key === ' ') this._set();
      else return false;
      return true;
    }
    if (!arrow) return false;
    this._still();
    this.tween = null;
    this._letGo();
    if (shiftKey) this._tilt(-arrow[0] * KEY_TURN, arrow[1] * KEY_TURN);
    else {
      const off = this.camera.position.clone().sub(this.controls.target);
      this._shift(this._across(arrow).multiplyScalar(off.length() * KEY_PAN));
    }
    this.settling = true;   // where it is left is kept, as when a hand moves it
    return true;
  }

  /** The way on the floor that [right, up] on the screen goes. */
  _across([right, up]) {
    const off = this.camera.position.clone().sub(this.controls.target), az = Math.atan2(off.x, off.z);
    return V(right * Math.cos(az) - up * Math.sin(az), 0, -right * Math.sin(az) - up * Math.cos(az));
  }

  /** The camera moves over the floor `by` that much, not off, away from the house. */
  _shift(by) {
    const { target } = this.controls, box = this._bounds().expandByScalar(1), next = target.clone().add(by);
    if (!box.isEmpty()) by.add(next.clone().clamp(box.min, box.max).sub(next).setY(0));
    this.camera.position.add(by);
    target.add(by);
    this.controls.update();
    this.dirty = true;
  }

  /** The cursor goes `step` mm along the map's axis nearest to where the arrow points; the map follows it off the screen. */
  _moveCursor(arrow, step) {
    if (!this.cursor) this._centreCursor();
    if (!this.cursor) return;
    const [X, Z] = this.xf.point(...this.cursor), right = this._across([1, 0]);
    const [x, y] = this.xf.toMap(X + right.x, Z + right.z).map((v, i) => v - this.cursor[i]);
    const [rx, ry] = Math.abs(x) >= Math.abs(y) ? [Math.sign(x), 0] : [0, Math.sign(y)];
    const [dx, dy] = arrow[0] ? [rx * arrow[0], ry * arrow[0]] : [-ry * arrow[1], rx * arrow[1]];   // up is a quarter turn from right
    this._putCursor([this.cursor[0] + dx * step, this.cursor[1] + dy * step]);
    const at = this._spot(this.cursor).project(this.camera);
    if (!this.tween && Math.max(Math.abs(at.x), Math.abs(at.y)) > 0.85) {
      const by = this._spot(this.cursor).sub(this.controls.target).setY(0);
      this._glideTo(this.camera.position.clone().add(by), this.controls.target.clone().add(by));
    }
    this.onCursor?.({ at: this.cursor, corner: this.corner });
  }

  /** The point of the floor at [x, y] (map mm), in the scene. */
  _spot(at) {
    const [X, Z] = this.xf.point(...at);
    return V(X, this.xf.floor, Z);
  }

  /** The cursor starts in the middle of what shows. */
  _centreCursor() {
    if (this.xf && this.map?.grid) this._putCursor(this.xf.toMap(this.controls.target.x, this.controls.target.z));
  }

  /** The cursor at [x, y], to the nearest 5 cm, on the map; with a corner set, what they draw. */
  _putCursor(at) {
    const { left, top, size, width, height } = this.map.grid, ends = [[left, width], [top, height]];
    this.cursor = at.map((v, i) => Math.min(ends[i][0] + ends[i][1] * size, Math.max(ends[i][0], Math.round(v / 50) * 50)));
    if (this.corner && this.restrictMode) this._showDraft(this.restrictMode === 'wall' ? [...this.corner, ...this.cursor] : zoneRect(this.corner, this.cursor));
    else if (this.corner) this.showZone(zoneRect(this.corner, this.cursor));
    this._drawCursor();
  }

  /** Enter: the spot is here; or the first corner is, then what goes from it to here. */
  _set() {
    if (!this.cursor) this._centreCursor();
    if (!this.cursor) return;
    const { cursor, corner } = this;
    if (this.pointMode) this.onPoint?.(cursor.map(Math.round));
    else if (!corner) {
      this.corner = cursor;
      this._drawCursor();
      this.onCursor?.({ at: cursor, corner: cursor });
    } else if (this.restrictMode && corner[0] === cursor[0] && corner[1] === cursor[1]) {
      this._dropCorner();
      this.onRestrictTap?.(cursor.map(Math.round));
    } else {
      this.corner = null;
      if (!this._drawn(corner, cursor)) this.corner = corner;   // too small: it goes on from there
      this._drawCursor();
    }
  }

  /** The corner set by keyboard is let go, and what it drew; whether there was one. */
  _dropCorner() {
    if (!this.corner) return false;
    this.corner = null;
    if (this.restrictMode) this._showDraft(null);
    else this.showZone(null);
    this._drawCursor();
    return true;
  }

  /** The cursor on the floor, seen through the walls: a cross in a ring, and a dot where the corner was set. */
  _drawCursor() {
    clearGroup(this.cursorGroup);
    this.dirty = true;
    if (this.keyed && this.drawing && !this.cursor) this._centreCursor();   // which draws it
    if (!this.keyed || !this.drawing || !this.cursor || !this.theme || this.cursorGroup.children.length) return;
    const mark = (geometry, at, y) => {
      const m = new Mesh(geometry, new MeshBasicMaterial({ color: this.theme.fg, transparent: true, depthWrite: false, depthTest: false }));
      m.rotation.x = -Math.PI / 2;
      m.position.copy(this._spot(at)).setY(this.xf.floor + y);
      m.renderOrder = 12;
      this.cursorGroup.add(m);
    };
    mark(new RingGeometry(0.17, 0.2, 40), this.cursor, LIFT * 3);
    mark(new PlaneGeometry(0.5, 0.025), this.cursor, LIFT * 3);
    mark(new PlaneGeometry(0.025, 0.5), this.cursor, LIFT * 3);
    if (this.corner) mark(new CircleGeometry(0.07, 24), this.corner, LIFT * 3);
  }

  /** The zone or wall being drawn, in its kind's colour, or none. */
  _showDraft(shape) {
    clearGroup(this.draftGroup);
    if (shape && this.xf && this.theme) {
      const kind = this.restrictMode;
      const r = kind === 'wall'
        ? { walls: [shape], no_go: [], no_mop: [] }
        : { walls: [], no_go: [], no_mop: [], [kind]: [rectCorners(shape)] };
      this._drawRestrictions(this.draftGroup, r, null);
    }
    this.dirty = true;
  }

  /** While on, a tap on the floor picks a point (to clean around, or to send the robot to) instead of a room. */
  setPointMode(on) {
    this.pointMode = on;
    this.renderer.domElement.style.cursor = on ? 'crosshair' : '';
    if (!on) this.showPoint(null);
    this._drawCursor();
  }

  /** A target on the floor at [x, y] (map mm), or none. */
  showPoint(point) {
    this.point = point;
    this.showZone(null);
  }

  /** The zones [[x0, y0, x1, y1], …] (map mm) drawn on the floor. */
  setZones(rects) {
    this.zones = rects ?? [];
    this.showZone(null);
  }

  /** Draw the zones, and one more being drawn [x0, y0, x1, y1] (map mm) or none. */
  showZone(rect) {
    clearGroup(this.zoneGroup);
    if (this.xf && this.theme) {
      const y = this.xf.floor + LIFT * 2.5;
      for (const [x0, y0, x1, y1] of rect ? [...this.zones, rect] : this.zones) {
        const c = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]].map(([x, yy]) => { const [X, Z] = this.xf.point(x, yy); return V(X, y, Z); });
        const fill = new Mesh(new BufferGeometry().setFromPoints([c[0], c[1], c[2], c[0], c[2], c[3]]),
          new MeshBasicMaterial({ color: this.theme.accent, transparent: true, opacity: 0.25, depthWrite: false, side: DoubleSide }));
        const edge = new LineSegments(new BufferGeometry().setFromPoints([c[0], c[1], c[1], c[2], c[2], c[3], c[3], c[0]]),
          new LineBasicMaterial({ color: this.theme.accent }));
        this.zoneGroup.add(fill, edge);
      }
      if (this.point) {
        const [X, Z] = this.xf.point(...this.point);
        for (const [inner, outer, opacity] of [[0, 0.07, 1], [0.22, 0.27, 0.9], [0.27, 0.5, 0.18]]) {
          const ring = new Mesh(inner ? new RingGeometry(inner, outer, 48) : new CircleGeometry(outer, 32),
            new MeshBasicMaterial({ color: this.theme.accent, transparent: true, opacity, depthWrite: false }));
          ring.rotation.x = -Math.PI / 2;
          ring.position.set(X, y, Z);
          this.zoneGroup.add(ring);
        }
      }
    }
    this.dirty = true;
  }

  // ---------- lifecycle ----------

  start() {
    if (this.running) return;
    this.running = true;
    this.dirty = true;
    const loop = () => {
      if (!this.running) return;
      this.raf = requestAnimationFrame(loop);
      this._frame();
    };
    loop();
  }

  stop() {
    this.running = false;
    cancelAnimationFrame(this.raf);
  }

  dispose() {
    this.disposed = true;
    this.stop();
    this.ro.disconnect();
    this.container.removeEventListener('wheel', this._onWheel, { capture: true });
    this.renderer.domElement.removeEventListener('pointerdown', this._onDown);
    this.renderer.domElement.removeEventListener('pointermove', this._onMove);
    this.renderer.domElement.removeEventListener('pointerup', this._onUp);
    this.renderer.domElement.removeEventListener('focus', this._onFocus);
    this.renderer.domElement.removeEventListener('blur', this._onBlur);
    this.renderer.domElement.removeEventListener('keydown', this._onKey);
    this.fingers.dispose();
    this.controls.dispose();
    this.effects.dispose();
    this.sight.dispose();
    this.scene.traverse((o) => {
      o.geometry?.dispose();
      if (o.material) [].concat(o.material).forEach(disposeMaterial);
    });
    clearGroup(this.labelGroup);
    this.renderer.dispose();
    this.renderer.forceContextLoss();
    this.renderer.domElement.remove();
    this.labels.domElement.remove();
  }

  _resize() {
    const w = this.container.clientWidth, h = this.container.clientHeight;
    if (!w || !h) return;
    this.renderer.setSize(w, h);
    this.labels.setSize(w, h);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    // Following, the camera stays on the robot; where the person left it, it stays there.
    if (this.framed && !this.follow && !this.kept) this.setView(this.view, true);
    else this._lens(true);
    this.dirty = true;
  }

  _frame() {
    const now = performance.now(), since = Math.min(0.25, (now - (this.lastFrame ?? now)) / 1000);
    let moving = this.fingers.step();
    const calm = this.calm.matches;
    this.controls.enableDamping = !calm;
    // The next glide starts when the last one ended, not at this frame: on a device drawing few frames, it keeps up.
    while (this.glide && now - this.glide.t0 >= this.glide.dur && this.queue.length) {
      const end = this.glide.t0 + this.glide.dur;
      this._placeRobot(this.glide.to);
      this.glide = null;
      this._nextGlide(end);
    }
    if (!this.glide && this.queue.length) this._nextGlide(now);
    if (this.glide) {
      const g = this.glide, s = Math.min(1, (now - g.t0) / g.dur);
      if (s >= 1) {
        this._placeRobot(g.to);
        this.glide = null;
      } else if (g.points.length > 2) {
        // Facing the way it goes, turning smoothly at the path's corners.
        const p = along(g.points, s), h = this.robot.userData.pose.h;
        let dh = ((p.dir ?? g.to.h) - h) % (2 * Math.PI);
        if (dh > Math.PI) dh -= 2 * Math.PI;
        if (dh < -Math.PI) dh += 2 * Math.PI;
        this._placeRobot({ x: p.x, z: p.z, h: h + dh * TURN });
      } else {
        this._placeRobot({ x: g.from.x + (g.to.x - g.from.x) * s, z: g.from.z + (g.to.z - g.from.z) * s, h: g.from.h + g.dh * s });
      }
      moving = true;
      this._revealPath();
    }
    if (this.tween) {
      const tw = this.tween, s = Math.min(1, (now - tw.t0) / tw.dur), k = ease(s);
      this.camera.position.lerpVectors(tw.fromPos, tw.pos, k);
      this.controls.target.lerpVectors(tw.fromTarget, tw.target, k);
      if (s >= 1) {
        this.tween = null;
        this.onArrived?.();
      }
      moving = true;
    } else if (this.follow && this.robot.visible) {
      const delta = this.robot.position.clone().sub(this.controls.target).multiplyScalar(0.08);
      if (delta.lengthSq() > 1e-8) {
        this.controls.target.add(delta);
        this.camera.position.add(delta);
        moving = true;
      }
      if (this._turnWithRoom(now, since)) moving = true;
    }
    // The angles to see each room from, one at a time while nobody moves the camera.
    if (this.framed && !this.tween && !this.handling && this.sight.waiting(now)) this._look();
    const cleaning = this.robot.userData.cleaning;
    const { ring, brushes, mops } = this.robot.userData;
    ring.visible = !!cleaning;
    // The side brushes spin while it vacuums; the mop pads show, and spin, while it mops.
    const mode = this.map?.path?.at(-1)?.mode ?? 'vacuum', dt = Math.min(0.1, (now - (this.lastFrame ?? now)) / 1000);
    this.lastFrame = now;
    mops.forEach((m) => { m.visible = mode !== 'vacuum'; });
    if (cleaning && !calm) {
      if (mode !== 'mop') brushes.forEach((b, i) => { b.rotation.y += (i ? -1 : 1) * BRUSH_SPIN * dt; });
      if (mode !== 'vacuum') mops.forEach((m, i) => { m.rotation.y += (i ? -1 : 1) * MOP_SPIN * dt; });
    }
    if (cleaning) {
      const p = calm ? 0 : (now / 1600) % 1;
      ring.scale.setScalar(1 + p * 1.6);
      ring.material.opacity = 0.55 * (1 - p);
      moving ||= !calm;
    }
    if (this.effects.frame(now)) moving = true;
    if (this.controls.update()) moving = true;
    else if (this.settling && !this.handling && !this.tween) {
      this.settling = false;
      if (!this.follow) {   // following, the robot moves the camera: nothing to keep
        this.kept = this.cameraAt();
        this.onCamera?.(this.kept);
      }
    }
    if (!moving && !this.dirty) return;
    this.dirty = false;
    this.renderer.render(this.scene, this.camera);
    this.labels.render(this.scene, this.camera);
    this._declutter();
  }

  /** An obstacle's tag that would cover a room's name, or another tag, moves up above it. */
  _declutter() {
    const shown = (el) => el.style.display !== 'none';
    const placed = this.labelGroup.children.map((l) => l.element).filter(shown).map((el) => el.getBoundingClientRect());
    for (const o of this.thingGroup.children) {
      if (!o.isCSS2DObject) continue;
      const el = o.element;
      el.style.translate = '';
      if (!shown(el)) continue;
      const r = el.getBoundingClientRect();
      // Each push leaves the tag above that rect, and pushes only grow, so this ends.
      let dy = 0;
      for (let moved = true; moved;) {
        moved = false;
        for (const p of placed) {
          if (r.left < p.right && r.right > p.left && r.top - dy < p.bottom && r.bottom - dy > p.top) {
            dy = r.bottom - p.top + 2;
            moved = true;
          }
        }
      }
      if (dy) el.style.translate = `0 ${-dy}px`;
      placed.push(new DOMRect(r.x, r.y - dy, r.width, r.height));
    }
  }
}

/** The rectangle two map points span, as [x0, y0, x1, y1] with x0 < x1 and y0 < y1, whole mm. */
/** A rectangle [x0, y0, x1, y1] as its four corners. */
export function rectCorners([x0, y0, x1, y1]) {
  return [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
}

function zoneRect([ax, ay], [bx, by]) {
  return [Math.min(ax, bx), Math.min(ay, by), Math.max(ax, bx), Math.max(ay, by)].map(Math.round);
}

/** A robot vacuum about the size of an X10+: a 35 cm disc, a lidar turret, a mark at the front and a pulse ring. */
function makeRobot() {
  const g = new Group();
  const body = new Mesh(new CylinderGeometry(ROBOT_R, ROBOT_R, 0.085, 48), new MeshStandardMaterial({ color: '#f4f5f7', roughness: 0.45, metalness: 0.05 }));
  body.position.y = 0.0425 + 0.01;
  const lidar = new Mesh(new CylinderGeometry(0.045, 0.045, 0.03, 32), new MeshStandardMaterial({ color: '#2b2e33', roughness: 0.4 }));
  lidar.position.set(0, 0.11, -0.03);
  const mark = new Mesh(new BoxGeometry(0.16, 0.02, 0.03), new MeshBasicMaterial({ color: '#03a9f4' }));
  mark.position.set(0, 0.1, 0.14);
  const ring = new Mesh(new RingGeometry(ROBOT_R + 0.02, ROBOT_R + 0.05, 48), new MeshBasicMaterial({ color: '#03a9f4', transparent: true, depthWrite: false }));
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = LIFT * 2;
  // Where walls hide the robot, its outline shows through them in the accent colour.
  const ghost = new Mesh(body.geometry, new MeshBasicMaterial({ color: '#03a9f4', transparent: true, opacity: 0.7, depthWrite: false, depthFunc: GreaterDepth }));
  ghost.position.copy(body.position);
  ghost.renderOrder = 10;
  // Two side brushes at the front, three bristles each, peeking out under the body; two mop pads at the back.
  const brushMat = new MeshBasicMaterial({ color: '#5a5f68' });
  const brushes = [-1, 1].map((side) => {
    const b = new Group();
    for (let k = 0; k < 3; k++) {
      const bristle = new Mesh(new BoxGeometry(0.008, 0.004, 0.07), brushMat);
      bristle.position.z = 0.035;
      const arm = new Group();
      arm.rotation.y = (k * 2 * Math.PI) / 3;
      arm.add(bristle);
      b.add(arm);
    }
    b.position.set(side * 0.11, 0.008, 0.11);
    return b;
  });
  const mops = [-1, 1].map((side) => {
    const m = new Mesh(new CylinderGeometry(0.085, 0.085, 0.012, 32), new MeshStandardMaterial({ color: '#8fa3b8', roughness: 0.9 }));
    m.position.set(side * 0.085, 0.008, -0.1);
    const seam = new Mesh(new BoxGeometry(0.16, 0.013, 0.008), new MeshBasicMaterial({ color: '#6c7f93' }));   // shows it turning
    m.add(seam);
    m.visible = false;
    return m;
  });
  // What its camera sees, while the card shows the camera's picture (VacuumScene.setEyeCone).
  const cone = new Mesh(new CircleGeometry(1.2, 2), new MeshBasicMaterial({ color: '#03a9f4', transparent: true, opacity: 0.16, depthWrite: false, side: DoubleSide }));
  cone.rotation.x = -Math.PI / 2;
  cone.position.set(0, LIFT * 2.5, ROBOT_R * 0.6);
  cone.visible = false;
  g.add(body, lidar, mark, ring, ghost, cone, ...brushes, ...mops);
  g.userData = { body, mark, ring, ghost, cone, brushes, mops, cleaning: false };
  return g;
}

const modelFiles = new Map();
function loadModel(url) {
  if (!modelFiles.has(url)) {
    modelFiles.set(url, fetch(url).then((r) => {
      if (!r.ok) throw new Error(`${r.status} ${r.statusText}`);
      return r.arrayBuffer();
    }));
    modelFiles.get(url).catch(() => modelFiles.delete(url));
  }
  const base = url.slice(0, url.lastIndexOf('/') + 1);
  return modelFiles.get(url).then((buf) => new GLTFLoader().parseAsync(buf, base)).then((gltf) => gltf.scene);
}

// Materials stay as the file has them. Single-sided, so walls whose inside faces away from the camera vanish and the
// house reads like a doll's house.
function modelMaterial(m, opacity, cut) {
  m.side = FrontSide;
  m.clippingPlanes = [cut];
  if (opacity < 1) {
    m.transparent = true;
    m.opacity *= opacity;
    m.depthWrite = false;
  }
  return m;
}

/** The meshes' materials as [material, part]: one that walls and furniture share becomes two, each cut at its own height. */
function partMaterials(meshes) {
  const own = { walls: new Map(), furniture: new Map() }, first = new Map();
  for (const o of meshes) {
    const { part } = o.userData;
    const of = (m) => {
      if (!first.has(m)) first.set(m, part);
      if (!own[part].has(m)) own[part].set(m, first.get(m) === part ? m : m.clone());
      return own[part].get(m);
    };
    o.material = Array.isArray(o.material) ? o.material.map(of) : of(o.material);
  }
  return Object.entries(own).flatMap(([part, all]) => [...all.values()].map((m) => [m, part]));
}

function disposeMaterial(m) {
  m.map?.dispose();
  m.dispose();
}

function clearGroup(group) {
  group.traverse((o) => {
    if (o.isCSS2DObject) o.element.remove();
    if (o === group) return;
    if (o.isInstancedMesh) o.dispose();   // its instance matrix: the geometry's dispose leaves that on the GPU
    o.geometry?.dispose();
    if (o.material) [].concat(o.material).forEach(disposeMaterial);
  });
  group.clear();
}
