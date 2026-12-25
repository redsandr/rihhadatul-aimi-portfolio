import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

export const C = {
  clay: "#f2eadb",
  paper: "#fffaf0",
  red: "#d92b1f",
  redDeep: "#a81f18",
  ink: "#26241f",
  suit: "#2b2a2d",
  wood: "#a87850",
  woodDark: "#75503a",
  thatch: "#85694f",
  leaf: "#7fa03c",
  leafLight: "#9cb84c",
  stem: "#3f6f4f",
  palm: "#5f8d57",
  teal: "#5f8f86",
  gold: "#e6b244",
  skin: "#dba37a",
  sand: "#ecd9b2",
  stone: "#cfc6b4",
  grill: "#3a3735",
};

export const ISLAND =
  "30.0 + 1.5*sin(2.0*a+0.5) + 1.2*sin(3.0*a-1.0) + 0.7*sin(5.0*a+2.0)";
export const islandRadius = (a) =>
  30 +
  1.5 * Math.sin(2 * a + 0.5) +
  1.2 * Math.sin(3 * a - 1) +
  0.7 * Math.sin(5 * a + 2);

// Faint lumps so surfaces read as clay instead of plastic.
function clayBump() {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const g = canvas.getContext("2d");
  g.fillStyle = "#808080";
  g.fillRect(0, 0, size, size);
  for (let i = 0; i < 260; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const r = 6 + Math.random() * 26;
    const v = Math.random() > 0.5 ? 255 : 0;
    for (const dx of [-size, 0, size])
      for (const dy of [-size, 0, size]) {
        const grad = g.createRadialGradient(
          x + dx,
          y + dy,
          0,
          x + dx,
          y + dy,
          r,
        );
        grad.addColorStop(0, `rgba(${v},${v},${v},.13)`);
        grad.addColorStop(1, `rgba(${v},${v},${v},0)`);
        g.fillStyle = grad;
        g.fillRect(x + dx - r, y + dy - r, r * 2, r * 2);
      }
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  return texture;
}

export function makeMaterials() {
  const bumpMap = clayBump();
  const cache = {};
  const get = (name) =>
    (cache[name] ||= new THREE.MeshStandardMaterial({
      color: C[name] || name,
      roughness: 0.88,
      bumpMap,
      bumpScale: 1.4,
    }));
  get.glow = new THREE.MeshStandardMaterial({
    color: "#ffe3b0",
    emissive: "#ffb347",
    emissiveIntensity: 0.15,
    roughness: 0.6,
  });
  get.ember = new THREE.MeshStandardMaterial({
    color: "#ff7a2f",
    emissive: "#ff5a1c",
    emissiveIntensity: 1.6,
  });
  return get;
}

export const geo = {
  box: (w, h, d, r = 0.07) =>
    new RoundedBoxGeometry(
      w,
      h,
      d,
      2,
      Math.min(r, w / 2.01, h / 2.01, d / 2.01),
    ),
  ball: (r) => new THREE.SphereGeometry(r, 20, 14),
  cyl: (top, bottom, h, seg = 18) =>
    new THREE.CylinderGeometry(top, bottom, h, seg),
  capsule: (r, h) => new THREE.CapsuleGeometry(r, h, 5, 12),
  // Profiles must run bottom to top or the surface turns inside out.
  lathe: (points, seg = 28) => {
    const up =
      points[0][1] <= points.at(-1)[1] ? points : [...points].reverse();
    return new THREE.LatheGeometry(
      up.map(([x, y]) => new THREE.Vector2(x, y)),
      seg,
    );
  },
  prism: (w, h, d) => {
    const shape = new THREE.Shape();
    shape.moveTo(-w / 2, 0);
    shape.lineTo(w / 2, 0);
    shape.lineTo(0, h);
    shape.closePath();
    const g = new THREE.ExtrudeGeometry(shape, {
      depth: d,
      bevelEnabled: true,
      bevelSize: 0.08,
      bevelThickness: 0.08,
      bevelSegments: 2,
    });
    g.translate(0, 0, -d / 2);
    return g;
  },
};

// Collects static pieces and merges them into one mesh per material.
export class Kit {
  constructor(mats) {
    this.mats = mats;
    this.buckets = new Map();
    this.matrix = new THREE.Matrix4();
    this.colliders = [];
  }
  at(x, y, z, ry, build) {
    const saved = this.matrix.clone();
    this.matrix
      .multiply(new THREE.Matrix4().makeTranslation(x, y, z))
      .multiply(new THREE.Matrix4().makeRotationY(ry));
    build(this);
    this.matrix.copy(saved);
  }
  add(
    g,
    mat,
    [x, y, z] = [0, 0, 0],
    [rx, ry, rz] = [0, 0, 0],
    scale = [1, 1, 1],
  ) {
    const material = typeof mat === "string" ? this.mats(mat) : mat;
    const local = new THREE.Matrix4().compose(
      new THREE.Vector3(x, y, z),
      new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)),
      new THREE.Vector3(...scale),
    );
    const piece = g.index ? g.toNonIndexed() : g;
    for (const key of Object.keys(piece.attributes))
      if (!["position", "normal", "uv"].includes(key))
        piece.deleteAttribute(key);
    piece.applyMatrix4(local).applyMatrix4(this.matrix);
    piece.clearGroups();
    if (!this.buckets.has(material)) this.buckets.set(material, []);
    this.buckets.get(material).push(piece);
  }
  // y is the bottom of the shape for box and cyl, the center for ball.
  box(w, h, d, mat, x, y, z, rot, r) {
    this.add(geo.box(w, h, d, r), mat, [x, y + h / 2, z], rot);
  }
  cyl(top, bottom, h, mat, x, y, z, rot, seg) {
    this.add(geo.cyl(top, bottom, h, seg), mat, [x, y + h / 2, z], rot);
  }
  ball(r, mat, x, y, z, scale) {
    this.add(geo.ball(r), mat, [x, y, z], undefined, scale);
  }
  // Colliders are in local space; the current matrix places them.
  blockCircle(x, z, r) {
    const p = new THREE.Vector3(x, 0, z).applyMatrix4(this.matrix);
    this.colliders.push({ x: p.x, z: p.z, r });
  }
  blockBox(x, z, w, d) {
    const p = new THREE.Vector3(x, 0, z).applyMatrix4(this.matrix);
    const e = this.matrix.elements;
    this.colliders.push({
      x: p.x,
      z: p.z,
      hw: w / 2,
      hd: d / 2,
      ry: Math.atan2(-e[2], e[0]),
    });
  }
  build(parent) {
    for (const [material, pieces] of this.buckets) {
      const merged = mergeGeometries(pieces);
      pieces.forEach((g) => g.dispose());
      const mesh = new THREE.Mesh(merged, material);
      mesh.castShadow = mesh.receiveShadow = true;
      parent.add(mesh);
    }
    this.buckets.clear();
  }
}

export function makePerson(mats, options = {}) {
  const {
    coat = "clay",
    legs = "ink",
    hair = "ink",
    style = "short",
    seated = false,
  } = options;
  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);
  const mesh = (g, mat, x = 0, y = 0, z = 0, parent = body) => {
    const m = new THREE.Mesh(g, typeof mat === "string" ? mats(mat) : mat);
    m.position.set(x, y, z);
    m.castShadow = true;
    m.receiveShadow = true;
    parent.add(m);
    return m;
  };
  const limb = (x, y, r, h, mat, foot) => {
    const pivot = new THREE.Group();
    pivot.position.set(x, y, 0);
    body.add(pivot);
    mesh(geo.capsule(r, h), mat, 0, -h / 2 - r * 0.4, 0, pivot);
    if (foot)
      mesh(geo.ball(r * 1.25), foot, 0, -h - r * 0.9, 0.05, pivot).scale.set(
        1,
        0.7,
        1.5,
      );
    else mesh(geo.ball(r * 1.12), "skin", 0, -h - r * 1.2, 0, pivot);
    return pivot;
  };
  const legL = limb(-0.14, 0.52, 0.105, 0.26, legs, "ink");
  const legR = limb(0.14, 0.52, 0.105, 0.26, legs, "ink");
  mesh(
    geo.lathe([
      [0, 0.36],
      [0.33, 0.36],
      [0.35, 0.42],
      [0.29, 0.75],
      [0.25, 0.98],
      [0.15, 1.1],
      [0, 1.13],
    ]),
    coat,
  );
  const armL = limb(-0.29, 1.0, 0.085, 0.32, coat);
  const armR = limb(0.29, 1.0, 0.085, 0.32, coat);
  armL.rotation.z = -0.18;
  armR.rotation.z = 0.18;

  const head = new THREE.Group();
  head.position.y = 1.42;
  body.add(head);
  mesh(geo.ball(0.33), "skin", 0, 0, 0, head).scale.set(1, 0.96, 0.95);
  for (const x of [-0.12, 0.12])
    mesh(geo.ball(0.038), "ink", x, 0, 0.3, head).scale.set(1, 1.35, 0.6);
  if (style === "hat") {
    mesh(
      geo.lathe([
        [0, 0.42],
        [0.2, 0.41],
        [0.29, 0.3],
        [0.33, 0.12],
        [0.52, 0.02],
        [0.5, -0.02],
        [0.3, 0.01],
      ]),
      options.hat || "clay",
      0,
      0.05,
      0,
      head,
    );
    mesh(geo.ball(0.3), hair, 0, -0.04, -0.09, head);
  } else {
    mesh(geo.ball(0.35), hair, 0, 0.07, -0.07, head).scale.set(
      1.02,
      0.95,
      0.95,
    );
  }
  if (style === "curtain") {
    // Middle-parted waves, like the ID photo.
    for (const s of [-1, 1]) {
      const lock = mesh(geo.ball(0.17), hair, s * 0.15, 0.24, 0.17, head);
      lock.scale.set(1.05, 0.72, 0.8);
      lock.rotation.z = s * -0.5;
      mesh(geo.ball(0.13), hair, s * 0.3, 0.1, 0.1, head).scale.set(
        0.7,
        1.3,
        0.9,
      );
      mesh(geo.ball(0.13), hair, s * 0.27, -0.13, -0.12, head).scale.set(
        0.8,
        1.2,
        1,
      );
    }
  }
  if (style === "peci")
    mesh(geo.cyl(0.29, 0.32, 0.24), "ink", 0, 0.3, -0.03, head);
  if (style === "hijab") {
    mesh(geo.ball(0.39), options.hijab || "teal", 0, 0.02, -0.08, head);
    mesh(geo.ball(0.33), options.hijab || "teal", 0, -0.32, 0, head).scale.set(
      1,
      0.6,
      0.95,
    );
    mesh(geo.ball(0.3), "skin", 0, 0, 0.09, head).scale.set(0.85, 0.9, 0.9);
    for (const x of [-0.1, 0.1])
      mesh(geo.ball(0.036), "ink", x, 0, 0.35, head).scale.set(1, 1.35, 0.6);
  }
  if (options.suit) {
    mesh(geo.box(0.2, 0.34, 0.06, 0.03), "paper", 0, 0.92, 0.23).rotation.x =
      -0.14;
    mesh(geo.box(0.07, 0.36, 0.05, 0.02), "ink", 0, 0.9, 0.27).rotation.x =
      -0.14;
    mesh(geo.box(0.12, 0.04, 0.05, 0.015), "paper", 0.17, 0.9, 0.245);
  }
  if (options.scarf)
    mesh(
      new THREE.TorusGeometry(0.17, 0.07, 8, 18),
      options.scarf,
      0,
      1.09,
      0,
    ).rotation.x = Math.PI / 2;
  if (options.board) {
    mesh(
      geo.box(0.3, 0.4, 0.04, 0.02),
      "wood",
      0,
      -0.42,
      0.12,
      armL,
    ).rotation.x = -0.9;
    mesh(
      geo.box(0.25, 0.33, 0.04, 0.02),
      "paper",
      0,
      -0.4,
      0.14,
      armL,
    ).rotation.x = -0.9;
  }
  if (seated) {
    legL.rotation.x = legR.rotation.x = -1.45;
    body.position.y = -0.02;
  }
  root.userData = { body, head, legL, legR, armL, armR };
  return root;
}

export function textTexture(width, height, draw) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  draw(canvas.getContext("2d"), width, height);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}
