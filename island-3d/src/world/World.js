import * as THREE from "three";
import {
  C,
  Kit,
  islandRadius,
  makeMaterials,
  makePerson,
  textTexture,
} from "./kit.js";
import { Crumbs, makeBike, makeWildlife } from "./effects.js";
import {
  RECEIPT_SPOTS,
  STATIONS,
  buildGround,
  buildIsland,
  makeStamp,
} from "./scenery.js";

const DAY = {
  top: "#8db3a9",
  horizon: "#d5e2d3",
  sea: "#74aaa3",
  shallow: "#a5cfc2",
  foam: "#f7f6ea",
  sun: "#fff0d8",
  sunPower: 2.7,
  sky: "#e4efe8",
  ground: "#b5a67e",
  fill: 1.55,
};
const DUSK = {
  top: "#594a72",
  horizon: "#f3a07c",
  sea: "#6a6790",
  shallow: "#c08a93",
  foam: "#ffd9bd",
  sun: "#ffa872",
  sunPower: 2.9,
  sky: "#cfb0cb",
  ground: "#a87a6c",
  fill: 1.9,
};
const SUN_DAY = new THREE.Vector3(-11, 20, 13);
const SUN_DUSK = new THREE.Vector3(-18, 13, 11);
const BIKE_SPOT = [-2.9, 11.4];
const CELL = 0.5;
const GRID = 150; // cells per side, centered on the island
const mix = (a, b, t) => a + (b - a) * t;
const damp = (rate, dt) => 1 - Math.exp(-rate * dt);

export class World {
  constructor(canvas, { media, reduced = false, on = {} }) {
    this.canvas = canvas;
    this.on = on;
    this.reduced = reduced;
    this.mode = "title";
    this.keys = new Set();
    this.time = 0;
    this.dusk = 0;
    this.duskTarget = 0;
    this.lit = 0;
    this.litTarget = 0;
    this.inset = { x: 0, y: 0 };
    this.insetTarget = { x: 0, y: 0 };
    this.near = null;
    this.goal = null;
    this.hop = null;
    this.stuck = 0;
    this.focusId = null;
    this.pos = new THREE.Vector3(0, 0, 25.5);
    this.vel = new THREE.Vector3();
    this.vy = 0;
    this.angle = Math.PI;
    this.stepPhase = 0;
    this.squash = 0;
    this.wave = 0;
    this.slow = 0;
    this.frames = 0;
    this.floor = 0;
    this.shake = 0;
    this.trail = 0;
    this.party = 0;
    this.riding = false;

    const renderer = (this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      powerPreference: "high-performance",
    }));
    this.dpr = Math.min(window.devicePixelRatio || 1, 1.75);
    renderer.setPixelRatio(this.dpr);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    renderer.toneMapping = THREE.NeutralToneMapping;
    renderer.toneMappingExposure = 1;

    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.Fog("#d5e2d3", 48, 150);
    this.camera = new THREE.PerspectiveCamera(36, 1, 0.5, 400);
    this.camPos = new THREE.Vector3(0, 26, 72);
    this.camLook = new THREE.Vector3(0, 0, 2);
    this.camRate = 2;

    this.lights();
    const mats = (this.mats = makeMaterials());
    const kit = new Kit(mats);
    this.ground = buildGround(this.scene, mats);
    this.island = buildIsland(this.scene, mats, kit, media);
    kit.build(this.scene);
    this.colliders = kit.colliders;
    this.makePlayer();
    this.makeMarkers();
    this.makeReceipts();
    this.makeGoalMark();
    this.crumbs = new Crumbs(this.scene);
    this.wildlife = makeWildlife(this.scene, mats);
    this.bike = makeBike(mats);
    this.bike.position.set(BIKE_SPOT[0], 0, BIKE_SPOT[1]);
    this.bike.rotation.y = 0.9;
    this.scene.add(this.bike);
    this.applyLight();
    this.bind();
    this.resize();
    this.clock = performance.now();
    this.renderer.setAnimationLoop(() => this.frame());
  }

  lights() {
    this.sun = new THREE.DirectionalLight("#fff", 2);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(2048, 2048);
    this.sun.shadow.bias = -0.0004;
    this.sun.shadow.normalBias = 0.04;
    this.sun.shadow.radius = 3;
    this.hemi = new THREE.HemisphereLight("#fff", "#aaa", 1.5);
    this.scene.add(this.sun, this.sun.target, this.hemi);
    this.setShadowSpan(38);
    this.dome = new THREE.Mesh(
      new THREE.SphereGeometry(300, 32, 16),
      new THREE.ShaderMaterial({
        side: THREE.BackSide,
        depthWrite: false,
        uniforms: {
          top: { value: new THREE.Color() },
          horizon: { value: new THREE.Color() },
        },
        vertexShader: `varying float vH; void main(){ vH = normalize(position).y; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
        fragmentShader: `varying float vH; uniform vec3 top,horizon; void main(){ gl_FragColor = vec4(mix(horizon, top, smoothstep(0.0,0.4,vH)),1.0);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
      }),
    );
    this.scene.add(this.dome);
  }
  setShadowSpan(span) {
    if (this.span === span) return;
    this.span = span;
    Object.assign(this.sun.shadow.camera, {
      left: -span,
      right: span,
      top: span,
      bottom: -span,
      near: 1,
      far: 110,
    });
    this.sun.shadow.camera.updateProjectionMatrix();
  }
  applyLight() {
    const t = this.dusk;
    const color = (target, key) =>
      target.set(DAY[key]).lerp(new THREE.Color(DUSK[key]), t);
    color(this.dome.material.uniforms.top.value, "top");
    color(this.dome.material.uniforms.horizon.value, "horizon");
    color(this.scene.fog.color, "horizon");
    const water = this.ground.water.material.uniforms;
    color(water.uHorizon.value, "horizon");
    color(water.uSea.value, "sea");
    color(water.uShallow.value, "shallow");
    color(water.uFoam.value, "foam");
    color(this.sun.color, "sun");
    color(this.hemi.color, "sky");
    color(this.hemi.groundColor, "ground");
    this.sun.intensity = mix(DAY.sunPower, DUSK.sunPower, t);
    this.hemi.intensity = mix(DAY.fill, DUSK.fill, t);
    this.sunOffset = SUN_DAY.clone().lerp(SUN_DUSK, t).multiplyScalar(2);
    this.mats.glow.emissiveIntensity = 0.1 + t * 2;
  }

  makePlayer() {
    this.player = makePerson(this.mats, {
      coat: "red",
      style: "hat",
      hat: "clay",
      hair: "#4a2c1d",
      scarf: "gold",
      board: true,
    });
    // A flat red copy drawn only where something hides the player.
    const hidden = new THREE.MeshBasicMaterial({
      color: "#e5594c",
      depthFunc: THREE.GreaterDepth,
      depthWrite: false,
    });
    const meshes = [];
    this.player.traverse((o) => o.isMesh && meshes.push(o));
    for (const m of meshes) {
      m.renderOrder = 3;
      const ghost = new THREE.Mesh(m.geometry, hidden);
      ghost.renderOrder = 2;
      m.add(ghost);
    }
    this.scene.add(this.player);
  }

  makeMarkers() {
    this.markers = {};
    const inked = textTexture(512, 512, (g) => {
      g.translate(256, 256);
      g.rotate(-0.18);
      g.strokeStyle = g.fillStyle = C.red;
      g.lineWidth = 16;
      g.beginPath();
      g.arc(0, 0, 222, 0, 7);
      g.stroke();
      g.lineWidth = 6;
      g.beginPath();
      g.arc(0, 0, 196, 0, 7);
      g.stroke();
      g.font = '84px "Bagel Fat One"';
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.fillText("CHECKED", 0, 6);
      g.globalCompositeOperation = "destination-out";
      for (let i = 0; i < 240; i++) {
        g.globalAlpha = Math.random() * 0.5;
        g.beginPath();
        g.arc(
          (Math.random() - 0.5) * 480,
          (Math.random() - 0.5) * 480,
          Math.random() * 8,
          0,
          7,
        );
        g.fill();
      }
    });
    for (const [id, s] of Object.entries(STATIONS)) {
      if (id === "sebas" || id === "lighthouse") continue;
      const stamp = makeStamp(this.mats, 0.72);
      stamp.position.set(s.spot[0], 2.6, s.spot[1]);
      const decal = new THREE.Mesh(
        new THREE.PlaneGeometry(3.6, 3.6).rotateX(-Math.PI / 2),
        new THREE.MeshStandardMaterial({
          map: inked,
          transparent: true,
          depthWrite: false,
          roughness: 1,
          polygonOffset: true,
          polygonOffsetFactor: -2,
        }),
      );
      decal.position.set(s.spot[0], 0.03, s.spot[1]);
      decal.receiveShadow = true;
      decal.visible = false;
      this.scene.add(stamp, decal);
      this.markers[id] = { stamp, decal, done: false, drop: 0 };
    }
  }

  makeReceipts() {
    const map = textTexture(256, 384, (g, w, h) => {
      g.fillStyle = "#fffaf0";
      g.fillRect(0, 0, w, h);
      g.fillStyle = "#26241f";
      g.font = '46px "Bagel Fat One"';
      g.textAlign = "center";
      g.fillText("RECEIPT", w / 2, 66);
      [110, 146, 182, 218].forEach((y, i) => {
        g.fillRect(30, y, 90 + ((i * 37) % 50), 10);
        g.fillRect(w - 80, y, 50, 10);
      });
      g.fillStyle = C.red;
      g.fillRect(30, 278, w - 60, 40);
    });
    const shape = new THREE.PlaneGeometry(0.72, 1.08, 1, 12);
    const p = shape.attributes.position;
    for (let i = 0; i < p.count; i++)
      p.setZ(i, Math.sin(p.getY(i) * 3.4) * 0.09);
    shape.computeVertexNormals();
    const material = new THREE.MeshStandardMaterial({
      map,
      side: THREE.DoubleSide,
      roughness: 0.85,
      emissive: "#fffaf0",
      emissiveIntensity: 0.12,
    });
    this.receipts = Object.entries(RECEIPT_SPOTS).map(([id, [x, z]]) => {
      const mesh = new THREE.Mesh(shape, material);
      mesh.castShadow = true;
      mesh.position.set(x, 1.1, z);
      this.scene.add(mesh);
      return { id, mesh, x, z, taken: 0 };
    });
  }

  makeGoalMark() {
    this.goalMark = new THREE.Mesh(
      new THREE.RingGeometry(0.34, 0.48, 32).rotateX(-Math.PI / 2),
      new THREE.MeshBasicMaterial({
        color: C.red,
        transparent: true,
        depthWrite: false,
      }),
    );
    this.goalMark.position.y = 0.05;
    this.goalMark.visible = false;
    this.scene.add(this.goalMark);
  }

  // --- public controls -----------------------------------------------------
  setMode(mode) {
    this.mode = mode;
    this.keys.clear();
    this.camRate = this.reduced ? 30 : 0.6;
    if (mode === "title") this.on.engine?.(0);
    if (mode !== "title") this.setShadowSpan(22);
  }
  setInset(x, y) {
    this.insetTarget = { x, y };
  }
  setProgress(done, total, finished) {
    this.duskTarget = done.size / total;
    if (finished && !this.litTarget && this.ready) this.party = 7;
    this.litTarget = finished ? 1 : 0;
    for (const [id, m] of Object.entries(this.markers)) {
      if (done.has(id) && !m.done) {
        m.done = true;
        m.drop = this.ready ? 0.001 : 1;
      }
      if (!done.has(id)) {
        m.done = false;
        m.drop = 0;
      }
    }
  }
  setReceipts(taken) {
    for (const r of this.receipts) r.taken = taken.has(r.id) ? r.taken || 1 : 0;
  }
  focus(id) {
    this.focusId = id;
    this.goal = null;
    this.keys.clear();
    if (id) this.on.engine?.(0);
    this.camRate = this.reduced ? 30 : 1;
    if (id === "sebas") this.wave = 1.6;
    if (id) this.face(id);
  }
  face(id) {
    const { center, spot } = STATIONS[id];
    this.angle = Math.atan2(center[0] - spot[0], center[1] - spot[1]);
  }
  travel(id) {
    const [x, z] = STATIONS[id].spot;
    const from = this.pos.clone();
    const dist = Math.hypot(x - from.x, z - from.z);
    this.goal = null;
    if (dist < 0.8) return this.on.arrive?.(id);
    if (this.reduced) {
      this.pos.set(x, 0, z);
      this.face(id);
      return this.on.arrive?.(id);
    }
    this.on.sound?.("jump");
    this.hop = {
      id,
      from,
      x,
      z,
      t: 0,
      length: THREE.MathUtils.clamp(dist / 20, 0.75, 1.7),
      height: 3 + dist * 0.16,
    };
    this.angle = Math.atan2(x - from.x, z - from.z);
  }

  mount() {
    if (this.riding || this.hop) return;
    this.riding = true;
    this.goal = null;
    this.pos.x = this.bike.position.x;
    this.pos.z = this.bike.position.z;
    this.angle = this.bike.rotation.y;
    this.on.sound?.("land");
    this.on.ride?.(true);
  }
  dismount() {
    if (!this.riding) return;
    this.riding = false;
    this.goal = null;
    this.vel.set(0, 0, 0);
    this.bike.userData.lean.rotation.z = 0;
    // Step off to the left, or wherever there's room.
    this.pos.x += Math.cos(this.angle) * 1.05;
    this.pos.z -= Math.sin(this.angle) * 1.05;
    this.collide();
    this.on.engine?.(0);
    this.on.ride?.(false);
  }

  // --- input ---------------------------------------------------------------
  bind() {
    const map = {
      ArrowUp: "u",
      KeyW: "u",
      ArrowDown: "d",
      KeyS: "d",
      ArrowLeft: "l",
      KeyA: "l",
      ArrowRight: "r",
      KeyD: "r",
    };
    const typing = (e) =>
      e.target instanceof HTMLElement &&
      e.target.closest("input, textarea, select, dialog, [role=dialog]");
    this.listeners = [
      [
        window,
        "keydown",
        (e) => {
          if (
            this.mode !== "play" ||
            this.focusId ||
            e.ctrlKey ||
            e.metaKey ||
            e.altKey ||
            typing(e)
          )
            return;
          if (map[e.code]) {
            e.preventDefault();
            this.goal = null;
            this.keys.add(map[e.code]);
          } else if (
            e.code === "Space" &&
            !(
              e.target instanceof HTMLButtonElement ||
              e.target instanceof HTMLAnchorElement
            )
          ) {
            e.preventDefault();
            this.jump();
          }
        },
      ],
      [window, "keyup", (e) => this.keys.delete(map[e.code])],
      [window, "blur", () => this.keys.clear()],
      [
        this.canvas,
        "pointerdown",
        (e) => {
          if (this.mode !== "play" || this.focusId || this.hop || e.button)
            return;
          this.canvas.setPointerCapture(e.pointerId);
          this.press = { x: e.clientX, y: e.clientY, at: performance.now() };
          this.aim();
        },
      ],
      [
        this.canvas,
        "pointermove",
        (e) => {
          if (this.press)
            Object.assign(this.press, { x: e.clientX, y: e.clientY });
        },
      ],
      [this.canvas, "pointerup", () => this.release()],
      [this.canvas, "pointercancel", () => (this.press = null)],
      [
        this.canvas,
        "webglcontextlost",
        (e) => {
          e.preventDefault();
          this.on.lost?.();
        },
      ],
    ];
    for (const [t, name, fn] of this.listeners) t.addEventListener(name, fn);
    this.observer = new ResizeObserver(() => this.resize());
    this.observer.observe(this.canvas.parentElement);
  }
  release() {
    if (!this.press) return;
    const held = performance.now() - this.press.at;
    this.press = null;
    if (held > 350) {
      this.goal = null;
      return;
    }
    if (!this.goal) return;
    const at = this.lastTap;
    const seen = (x, y, z) => {
      const v = new THREE.Vector3(x, y, z).project(this.camera);
      return Math.hypot(
        ((v.x + 1) / 2) * this.width - at.x,
        ((1 - v.y) / 2) * this.height - at.y,
      );
    };
    const receipt = this.receipts.find(
      (r) => !r.taken && seen(r.x, 1.1, r.z) < 38,
    );
    const b = this.bike.position;
    const bike = !this.riding && !receipt && seen(b.x, 0.6, b.z) < 44;
    if (receipt || bike) {
      const to = receipt || b;
      this.walkTo(to.x, to.z, bike ? "bike" : undefined);
      return;
    }
    // A tap on a stand walks to its counter and opens it.
    const hit = Object.entries(STATIONS)
      .map(([id, s]) => [
        id,
        s,
        Math.min(
          Math.hypot(this.goal.x - s.center[0], this.goal.z - s.center[1]) /
            s.hit,
          Math.hypot(this.goal.x - s.spot[0], this.goal.z - s.spot[1]) / 1.8,
        ),
      ])
      .filter(([, , d]) => d < 1)
      .sort((a, b) => a[2] - b[2])[0];
    if (!hit) return this.walkTo(this.goal.x, this.goal.z);
    const [x, z] = hit[1].spot;
    if (Math.hypot(x - this.pos.x, z - this.pos.z) < 0.7) {
      this.goal = null;
      this.on.arrive?.(hit[0]);
    } else this.walkTo(x, z, hit[0]);
  }
  walkTo(x, z, open) {
    const steps = this.route(x, z);
    this.goal = { ...steps[0], rest: steps.slice(1), open };
    this.stuck = 0;
    const end = steps.at(-1);
    this.goalMark.position.set(
      end.x,
      this.groundAt(end.x, end.z) + 0.06,
      end.z,
    );
    this.goalMark.userData.t = 0;
    this.goalMark.visible = true;
  }

  // --- finding a way around things ------------------------------------------
  makeGrid() {
    this.grid = new Uint8Array(GRID * GRID);
    const p = { x: 0, z: 0 };
    for (let i = 0; i < this.grid.length; i++) {
      const x = ((i % GRID) - GRID / 2) * CELL;
      const z = (Math.floor(i / GRID) - GRID / 2) * CELL;
      p.x = x;
      p.z = z;
      this.push(p);
      this.grid[i] = Math.hypot(p.x - x, p.z - z) < 0.02 ? 1 : 0;
    }
  }
  clear(a, b) {
    const n = Math.ceil(Math.hypot(b.x - a.x, b.z - a.z) / 0.2);
    const p = { x: 0, z: 0 };
    for (let i = 1; i < n; i++) {
      const x = mix(a.x, b.x, i / n);
      const z = mix(a.z, b.z, i / n);
      p.x = x;
      p.z = z;
      this.push(p);
      if (Math.hypot(p.x - x, p.z - z) > 0.05) return false;
    }
    return true;
  }
  // Breadth-first over the grid, then cut the corners. Ends at the nearest
  // spot the player can stand on when the target itself is blocked.
  route(x, z) {
    const start = { x: this.pos.x, z: this.pos.z };
    const end = { x, z };
    this.push(end);
    if (this.clear(start, end)) return [end];
    if (!this.grid) this.makeGrid();
    const cell = (v) =>
      THREE.MathUtils.clamp(Math.round(v / CELL + GRID / 2), 1, GRID - 2);
    const point = (i) => ({
      x: ((i % GRID) - GRID / 2) * CELL,
      z: (Math.floor(i / GRID) - GRID / 2) * CELL,
    });
    const from = cell(start.z) * GRID + cell(start.x);
    const parent = new Int32Array(this.grid.length).fill(-1);
    parent[from] = from;
    const queue = [from];
    let best = from;
    let bestD = Infinity;
    for (let q = 0; q < queue.length; q++) {
      const i = queue[q];
      const p = point(i);
      const d = Math.hypot(p.x - end.x, p.z - end.z);
      if (d < bestD) {
        best = i;
        bestD = d;
      }
      if (d < CELL * 0.75) break;
      for (const n of [i - 1, i + 1, i - GRID, i + GRID])
        if (parent[n] < 0 && this.grid[n]) {
          parent[n] = i;
          queue.push(n);
        }
    }
    const cells = bestD < CELL * 1.5 ? [end] : [];
    for (let i = best; i !== from; i = parent[i]) cells.unshift(point(i));
    if (!cells.length) return [end];
    const steps = [];
    let here = start;
    for (let i = 0; i < cells.length;) {
      let far = i;
      for (let j = cells.length - 1; j > i; j--)
        if (this.clear(here, cells[j])) {
          far = j;
          break;
        }
      here = cells[far];
      steps.push(here);
      i = far + 1;
    }
    return steps;
  }
  aim() {
    const box = this.canvas.getBoundingClientRect();
    this.lastTap = { x: this.press.x - box.left, y: this.press.y - box.top };
    const ndc = new THREE.Vector2(
      ((this.press.x - box.left) / box.width) * 2 - 1,
      -((this.press.y - box.top) / box.height) * 2 + 1,
    );
    this.ray ||= new THREE.Raycaster();
    this.ray.setFromCamera(ndc, this.camera);
    const point = this.ray.ray.intersectPlane(
      new THREE.Plane(new THREE.Vector3(0, 1, 0), 0),
      new THREE.Vector3(),
    );
    if (point) this.goal = { x: point.x, z: point.z };
  }
  jump() {
    if (this.pos.y <= 0.001 && !this.hop) {
      this.vy = 6.4;
      this.on.sound?.("jump");
    }
  }

  // --- simulation ----------------------------------------------------------
  collide() {
    const b = this.bike.position;
    if (!this.riding && !this.hop) {
      const dx = this.pos.x - b.x;
      const dz = this.pos.z - b.z;
      const d = Math.hypot(dx, dz);
      if (d < 0.85 && d > 1e-4) {
        this.pos.x += (dx / d) * (0.85 - d);
        this.pos.z += (dz / d) * (0.85 - d);
      }
    }
    this.push(this.pos);
  }
  // Moves a point out of anything solid and back onto the island.
  push(p) {
    const me = 0.42;
    for (const c of this.colliders) {
      const dx = p.x - c.x;
      const dz = p.z - c.z;
      if (c.r !== undefined) {
        const d = Math.hypot(dx, dz);
        const min = c.r + me;
        if (d < min && d > 1e-4) {
          p.x += (dx / d) * (min - d);
          p.z += (dz / d) * (min - d);
        }
        continue;
      }
      const cos = Math.cos(c.ry);
      const sin = Math.sin(c.ry);
      let lx = cos * dx - sin * dz;
      let lz = sin * dx + cos * dz;
      const ox = c.hw + me - Math.abs(lx);
      const oz = c.hd + me - Math.abs(lz);
      if (ox > 0 && oz > 0) {
        if (ox < oz) lx += Math.sign(lx || 1) * ox;
        else lz += Math.sign(lz || 1) * oz;
        p.x = c.x + cos * lx + sin * lz;
        p.z = c.z - sin * lx + cos * lz;
      }
    }
    const onPier = Math.abs(p.x) < 1.35 && p.z > 25;
    if (onPier) {
      p.z = Math.min(p.z, 35.7);
      if (p.z > 27.6) p.x = THREE.MathUtils.clamp(p.x, -1.05, 1.05);
    } else {
      // The whole beach is walkable, down to ankle-deep water.
      const r = Math.hypot(p.x, p.z);
      const max = islandRadius(Math.atan2(p.z, p.x)) - 0.25;
      if (r > max) {
        p.x *= max / r;
        p.z *= max / r;
      }
    }
  }
  // Height of the sand, which slopes off toward the water.
  groundAt(x, z) {
    if (Math.abs(x) < 1.35 && z > 27.1) return 0;
    const f = Math.hypot(x, z) / islandRadius(Math.atan2(z, x));
    return -2.2 * THREE.MathUtils.smoothstep(f, 0.945, 1.08);
  }

  move(dt) {
    if (this.hop) {
      const h = this.hop;
      h.t = Math.min(1, h.t + dt / h.length);
      const e = h.t * h.t * (3 - 2 * h.t);
      this.pos.set(
        mix(h.from.x, h.x, e),
        Math.sin(Math.PI * e) * h.height,
        mix(h.from.z, h.z, e),
      );
      if (h.t === 1) {
        this.hop = null;
        this.pos.y = 0;
        this.vel.set(0, 0, 0);
        this.squash = 1;
        this.face(h.id);
        this.on.sound?.("land");
        this.on.arrive?.(h.id);
      }
      return;
    }
    let ix = 0;
    let iz = 0;
    if (this.mode === "play" && !this.focusId) {
      if (this.keys.has("l")) ix -= 1;
      if (this.keys.has("r")) ix += 1;
      if (this.keys.has("u")) iz -= 1;
      if (this.keys.has("d")) iz += 1;
      if (this.press) this.aim();
      if (!ix && !iz && this.goal) {
        const dx = this.goal.x - this.pos.x;
        const dz = this.goal.z - this.pos.z;
        const d = Math.hypot(dx, dz);
        const { open, rest } = this.goal;
        const last = !rest?.length;
        const near = last ? (open === "bike" ? 1.3 : 0.3) : 0.45;
        if (d < near * (this.riding ? 2 : 1)) {
          if (!last) this.goal = { ...rest[0], rest: rest.slice(1), open };
          else {
            if (!this.press) this.goal = null;
            if (open === "bike") this.mount();
            else if (open) this.on.arrive?.(open);
          }
        } else {
          const ease = last ? Math.min(1, d / (this.riding ? 3 : 0.8)) : 1;
          ix = (dx / d) * ease;
          iz = (dz / d) * ease;
        }
      }
    }
    const len = Math.hypot(ix, iz);
    if (len > 1) {
      ix /= len;
      iz /= len;
    }
    const wading = this.floor < -0.36 && this.pos.y < 0.05;
    const speed = (this.riding ? 14.5 : 7.6) * (wading ? 0.62 : 1);
    const k = this.riding ? damp(len ? 3.4 : 2.6, dt) : damp(len ? 11 : 14, dt);
    this.vel.x += (ix * speed - this.vel.x) * k;
    this.vel.z += (iz * speed - this.vel.z) * k;
    const bx = this.pos.x;
    const bz = this.pos.z;
    this.pos.x += this.vel.x * dt;
    this.pos.z += this.vel.z * dt;
    this.collide();
    const moved =
      Math.hypot(this.pos.x - bx, this.pos.z - bz) / Math.max(dt, 1e-4);
    if (this.goal && !this.press) {
      this.stuck = moved < 1.2 ? this.stuck + dt : 0;
      if (this.stuck > 0.45) {
        const open = this.goal.open;
        this.goal = null;
        this.stuck = 0;
        if (open && open !== "bike") this.travel(open);
      }
    }
    if (len > 0.05) {
      const want = Math.atan2(ix, iz);
      const diff = Math.atan2(
        Math.sin(want - this.angle),
        Math.cos(want - this.angle),
      );
      this.angle += diff * damp(this.riding ? 8 : 13, dt);
      this.turn = diff;
    } else this.turn = 0;
    if (this.vy || this.pos.y > 0) {
      this.vy -= 19 * dt;
      this.pos.y += this.vy * dt;
      if (this.pos.y <= 0) {
        this.pos.y = 0;
        this.vy = 0;
        this.squash = 0.7;
        this.puff(wading ? "splash" : "dust");
        this.on.sound?.(wading ? "splash" : "land");
      }
    }
    this.speed = moved;
    this.floor = mix(
      this.floor,
      this.groundAt(this.pos.x, this.pos.z),
      damp(18, dt),
    );
    if (this.riding) {
      this.on.engine?.(Math.min(1, moved / 14.5));
      this.trail += moved * dt;
      if (this.trail > 0.9 && this.pos.y === 0) {
        this.trail = 0;
        this.puff(wading ? "splash" : "dust", -0.8);
      }
    } else if (this.pos.y === 0 && moved > 0.6) {
      const before = Math.floor(this.stepPhase / Math.PI);
      this.stepPhase += moved * dt * 1.75;
      if (Math.floor(this.stepPhase / Math.PI) !== before) {
        this.puff(wading ? "splash" : "dust");
        this.on.sound?.(wading ? "splash" : "step");
      }
    }
  }

  puff(kind, ahead = 0) {
    if (this.reduced) return;
    this.crumbs.burst(
      kind,
      this.pos.x + Math.sin(this.angle) * ahead,
      this.pos.y + (kind === "splash" ? -0.5 : this.floor + 0.08),
      this.pos.z + Math.cos(this.angle) * ahead,
    );
  }

  animatePlayer(dt) {
    const { body, head, legL, legR, armL, armR } = this.player.userData;
    this.player.position.copy(this.pos);
    this.player.position.y += this.hop ? 0 : this.floor;
    this.player.rotation.y = this.angle;
    if (this.riding) {
      const { lean, wheels } = this.bike.userData;
      this.bike.position.copy(this.player.position);
      this.bike.rotation.y = this.angle;
      const pace = Math.min(1, (this.speed || 0) / 12);
      const want = THREE.MathUtils.clamp(-(this.turn || 0), -0.5, 0.5) * pace;
      lean.rotation.z = mix(lean.rotation.z, want, damp(7, dt));
      for (const w of wheels) w.rotation.x += (this.speed || 0) * dt * 2.7;
      body.position.set(0, 0.33, -0.3);
      body.scale.setScalar(1);
      body.rotation.set(0.16 + pace * 0.14, 0, lean.rotation.z);
      head.rotation.x = -0.12 - pace * 0.1;
      legL.rotation.x = legR.rotation.x = -0.95;
      legL.rotation.z = -0.32;
      legR.rotation.z = 0.32;
      armL.rotation.x = armR.rotation.x = -1.2;
      return;
    }
    body.position.z = 0;
    legL.rotation.z = legR.rotation.z = 0;
    const air = this.pos.y > 0.05;
    const run = air ? 0 : Math.min(1, (this.speed || 0) / 6);
    const swing = Math.sin(this.stepPhase) * run;
    legL.rotation.x = air ? 0.6 : swing * 0.95;
    legR.rotation.x = air ? -0.5 : -swing * 0.95;
    armL.rotation.x = air ? -2.3 : -swing * 0.6;
    armR.rotation.x = air ? -2.3 : swing * 0.8;
    this.squash = Math.max(0, this.squash - dt * 4.5);
    const s = Math.sin(this.squash * Math.PI) * 0.22;
    body.scale.set(1 + s * 0.7, 1 - s, 1 + s * 0.7);
    body.position.y =
      Math.abs(Math.sin(this.stepPhase)) * 0.09 * run +
      (run || this.reduced ? 0 : Math.sin(this.time * 2.2) * 0.012);
    body.rotation.x = run * 0.12;
    body.rotation.z = Math.sin(this.stepPhase) * 0.05 * run;
    head.rotation.x = -run * 0.08;
  }

  updateNear() {
    let best = null;
    if (this.mode === "play" && !this.hop) {
      let bestD = 2.3;
      for (const [id, s] of Object.entries(STATIONS)) {
        const d = Math.hypot(this.pos.x - s.spot[0], this.pos.z - s.spot[1]);
        if (d < bestD) {
          best = id;
          bestD = d;
        }
      }
      const b = this.bike.position;
      if (
        !best &&
        !this.riding &&
        Math.hypot(this.pos.x - b.x, this.pos.z - b.z) < 1.9
      )
        best = "bike";
    }
    if (best !== this.near) {
      this.near = best;
      this.on.near?.(best);
    }
  }

  updateProps(dt) {
    const t = this.time;
    for (const [id, m] of Object.entries(this.markers)) {
      if (!m.done) {
        m.stamp.visible = this.focusId !== id;
        m.decal.visible = false;
        m.stamp.scale.setScalar(0.72);
        m.stamp.position.y =
          2.55 +
          (this.reduced ? 0 : Math.sin(t * 2.2 + m.stamp.position.x) * 0.16);
        m.stamp.rotation.y = this.reduced ? 0 : t * 0.9;
        continue;
      }
      if (m.drop < 1) {
        m.drop = Math.min(1, m.drop + dt * (this.reduced ? 20 : 1.6));
        const fall = Math.min(1, m.drop / 0.45);
        m.stamp.visible = true;
        m.stamp.scale.setScalar(1.5);
        m.stamp.position.y =
          m.drop < 0.45
            ? mix(4.6, 0.05, fall ** 3)
            : mix(0.05, 5, ((m.drop - 0.45) / 0.55) ** 2);
        if (m.drop > 0.45 && !m.decal.visible) {
          m.decal.visible = true;
          this.shake = this.reduced ? 0 : 1;
          if (!this.reduced)
            this.crumbs.burst(
              "confetti",
              m.decal.position.x,
              0.4,
              m.decal.position.z,
            );
          this.on.sound?.("stamp");
        }
      } else {
        m.stamp.visible = false;
        m.decal.visible = true;
      }
    }
    for (const r of this.receipts) {
      if (r.taken) {
        if (r.taken < 2) {
          r.taken = Math.min(2, r.taken + dt * 2.2);
          const u = r.taken - 1;
          r.mesh.position.y = 1.1 + u * 2.2;
          r.mesh.rotation.y += dt * 14;
          r.mesh.scale.setScalar(Math.max(0.001, 1 - u * u));
        }
        r.mesh.visible = r.taken < 2;
        continue;
      }
      r.mesh.visible = true;
      r.mesh.scale.setScalar(1);
      if (!this.reduced) {
        r.mesh.position.y = 1.1 + Math.sin(t * 1.8 + r.x) * 0.12;
        r.mesh.rotation.y = Math.sin(t * 0.9 + r.z) * 0.8;
      }
      if (
        this.mode === "play" &&
        !this.hop &&
        Math.hypot(this.pos.x - r.x, this.pos.z - r.z) < 1.15
      ) {
        r.taken = 1;
        if (!this.reduced) this.crumbs.burst("coin", r.x, 1.2, r.z);
        this.on.receipt?.(r.id);
      }
    }
    this.crumbs.update(dt);
    if (this.party > 0 && !this.reduced) {
      const before = Math.floor(this.party * 2.2);
      this.party -= dt;
      if (Math.floor(this.party * 2.2) !== before) {
        const s = this.pos;
        this.crumbs.burst(
          "firework",
          s.x + (Math.random() - 0.5) * 17,
          6.5 + Math.random() * 4,
          s.z - 8 - Math.random() * 7,
        );
        this.on.sound?.("firework");
      }
    }
    if (this.goalMark.visible) {
      const u = (this.goalMark.userData.t += dt * 1.6);
      this.goalMark.scale.setScalar(1 + u * 0.8);
      this.goalMark.material.opacity = Math.max(0, 1 - u);
      if (u >= 1) this.goalMark.visible = false;
    }
    const sebas = this.island.sebas.userData;
    this.wave = Math.max(0, this.wave - dt);
    const close = this.near === "sebas" || this.mode === "title";
    sebas.armR.rotation.z = mix(
      sebas.armR.rotation.z,
      this.wave || (close && Math.sin(t * 0.8) > 0.55)
        ? 2.5 + Math.sin(t * 9) * 0.28
        : 0.18,
      damp(10, dt),
    );
    const look = Math.atan2(this.pos.x - 5.3, this.pos.z - 17.9);
    sebas.head.rotation.y = mix(
      sebas.head.rotation.y,
      this.mode === "play" ? THREE.MathUtils.clamp(look, -0.9, 0.9) : 0,
      damp(5, dt),
    );
  }

  updateCamera(dt) {
    const w = this.width;
    const h = this.height;
    const tall = w / h < 0.8;
    const wantPos = new THREE.Vector3();
    const wantLook = new THREE.Vector3();
    if (this.mode === "title") {
      const sway = this.reduced ? 0 : Math.sin(this.time * 0.13) * 6;
      const far = tall ? 1.5 : 1;
      wantPos.set(sway, 32 * far, 70 * far);
      wantLook.set(0, 1, 1);
    } else if (this.focusId) {
      const s = STATIONS[this.focusId];
      const near =
        this.focusId === "sebas"
          ? 0.62
          : this.focusId === "lighthouse"
            ? 1.45
            : 1.05;
      const x = mix(s.center[0], s.spot[0], 0.4);
      const z = mix(s.center[1], s.spot[1], 0.4);
      const back = tall ? near * 1.5 : near;
      wantPos.set(x, s.height + 6.6 * back, z + 15.5 * back);
      wantLook.set(x, s.height, z);
    } else {
      const far = (tall ? 1.18 : 1) * (this.riding ? 1.22 : 1);
      wantPos.set(
        this.pos.x,
        12.6 * far + this.pos.y * 0.45,
        this.pos.z + 15.2 * far,
      );
      wantLook.set(this.pos.x, 1.2 + this.pos.y * 0.4, this.pos.z - 1.6);
    }
    this.camRate = mix(
      this.camRate,
      this.reduced ? 30 : this.mode === "title" ? 2 : this.focusId ? 3.4 : 6,
      damp(1.4, dt),
    );
    const k = this.ready ? damp(this.camRate, dt) : 1;
    this.camPos.lerp(wantPos, k);
    this.camLook.lerp(wantLook, k);
    this.camera.position.copy(this.camPos);
    if (this.shake > 0) {
      this.shake = Math.max(0, this.shake - dt * 2.6);
      this.camera.position.y +=
        Math.sin(this.time * 70) * 0.22 * this.shake ** 2;
    }
    this.camera.lookAt(this.camLook);
    // Keep haze behind the island however far the camera pulls back.
    this.scene.fog.near = this.camPos.distanceTo(this.camLook) + 22;
    this.scene.fog.far = this.scene.fog.near + 105;
    const ik = this.ready ? damp(this.reduced ? 30 : 4, dt) : 1;
    this.inset.x = mix(this.inset.x, this.insetTarget.x, ik);
    this.inset.y = mix(this.inset.y, this.insetTarget.y, ik);
    this.camera.setViewOffset(w, h, this.inset.x, this.inset.y, w, h);
  }

  frame() {
    const now = performance.now();
    const raw = (now - this.clock) / 1000;
    this.clock = now;
    const dt = Math.min(raw, 0.05);
    this.step(dt);
    this.renderer.render(this.scene, this.camera);
    if (!this.ready) {
      this.ready = true;
      this.on.ready?.();
    }
    this.tune(raw);
  }
  step(dt) {
    this.time += dt;
    this.move(dt);
    this.animatePlayer(dt);
    this.updateNear();
    this.updateProps(dt);
    if (!this.reduced || !this.ready) {
      for (const fn of this.island.animated) fn(this.time);
      this.wildlife(this.time, this.dusk);
    }
    this.ground.water.material.uniforms.uTime.value = this.reduced
      ? 0
      : this.time;
    if (Math.abs(this.dusk - this.duskTarget) > 0.002) {
      this.dusk = mix(
        this.dusk,
        this.duskTarget,
        this.ready ? damp(1.2, dt) : 1,
      );
      this.applyLight();
    }
    this.lit = mix(this.lit, this.litTarget, damp(1.5, dt));
    this.island.beamMaterial.uniforms.uPower.value = this.lit;
    this.island.beam.visible = this.lit > 0.01;
    this.island.beam.rotation.y = this.reduced ? 0.5 : this.time * 0.35;
    this.island.lamp.material.emissiveIntensity = this.lit * 2.4;
    this.updateCamera(dt);
    this.on.tick?.(this.pos.x, this.pos.z, this.angle);
    const center =
      this.mode === "title"
        ? this.sun.target.position.set(0, 0, 0)
        : this.sun.target.position.set(
            Math.round(this.camLook.x * 2) / 2,
            0,
            Math.round((this.camLook.z - 2) * 2) / 2,
          );
    this.sun.position.copy(center).add(this.sunOffset);
  }
  // Trade sharpness for smoothness on slower machines.
  tune(raw) {
    if (raw > 0.25) return;
    this.frames++;
    this.slow += raw;
    if (this.frames < 80) return;
    const average = this.slow / this.frames;
    this.frames = this.slow = 0;
    if (average < 0.027) return;
    if (this.dpr > 1) {
      this.dpr = Math.max(1, this.dpr - 0.4);
      this.renderer.setPixelRatio(this.dpr);
      this.resize();
    } else if (this.sun.shadow.mapSize.x > 1024) {
      this.sun.shadow.mapSize.set(1024, 1024);
      this.sun.shadow.map?.dispose();
      this.sun.shadow.map = null;
    }
  }
  resize() {
    const box = this.canvas.parentElement.getBoundingClientRect();
    this.width = Math.max(1, box.width);
    this.height = Math.max(1, box.height);
    this.renderer.setSize(this.width, this.height, false);
    this.camera.aspect = this.width / this.height;
    this.camera.updateProjectionMatrix();
  }
  dispose() {
    this.renderer.setAnimationLoop(null);
    this.on.engine?.(0);
    this.observer.disconnect();
    for (const [t, name, fn] of this.listeners) t.removeEventListener(name, fn);
    this.scene.traverse((o) => {
      o.geometry?.dispose();
      for (const m of [].concat(o.material || [])) {
        m.map?.dispose();
        m.dispose();
      }
    });
    this.renderer.dispose();
  }
}
