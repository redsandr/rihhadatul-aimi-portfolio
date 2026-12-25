import * as THREE from "three";
import { C, geo } from "./kit.js";

const recipes = {
  dust: {
    n: 2,
    colors: ["#e8d7b2", "#dcc79c"],
    size: 0.13,
    out: 0.7,
    up: 0.9,
    fall: 1.2,
    life: 0.55,
  },
  splash: {
    n: 5,
    colors: ["#f7f6ea", "#cfe6dd"],
    size: 0.09,
    out: 1.5,
    up: 3,
    fall: 10,
    life: 0.5,
  },
  confetti: {
    n: 46,
    colors: [C.red, C.gold, C.paper, C.teal],
    size: 0.12,
    out: 4.4,
    up: 7.5,
    fall: 9,
    life: 1.5,
  },
  coin: {
    n: 14,
    colors: [C.gold, C.paper],
    size: 0.09,
    out: 2.2,
    up: 3.6,
    fall: 7,
    life: 0.7,
  },
  firework: {
    n: 54,
    colors: [C.gold, "#ff8f5a", "#fff3d6", "#ff5a4a"],
    size: 0.2,
    out: 9,
    up: 0,
    fall: 2.6,
    life: 1.7,
    round: true,
  },
};

// One pool of clay crumbs for dust, splashes, confetti and fireworks.
export class Crumbs {
  constructor(scene, max = 320) {
    this.mesh = new THREE.InstancedMesh(
      new THREE.IcosahedronGeometry(1, 1),
      new THREE.MeshBasicMaterial(),
      max,
    );
    this.mesh.frustumCulled = false;
    this.items = Array.from({ length: max }, () => ({ life: 0 }));
    this.next = 0;
    this.dummy = new THREE.Object3D();
    this.color = new THREE.Color();
    this.dummy.scale.setScalar(0);
    this.dummy.updateMatrix();
    for (let i = 0; i < max; i++) {
      this.mesh.setMatrixAt(i, this.dummy.matrix);
      this.mesh.setColorAt(i, this.color);
    }
    scene.add(this.mesh);
  }
  burst(kind, x, y, z) {
    const r = recipes[kind];
    for (let i = 0; i < r.n; i++) {
      const a = Math.random() * Math.PI * 2;
      const tilt = r.round ? Math.acos(Math.random() * 2 - 1) : Math.PI / 2;
      const speed =
        r.out * (r.round ? 0.8 + Math.random() * 0.2 : Math.random());
      const slot = this.next;
      this.next = (slot + 1) % this.items.length;
      Object.assign(this.items[slot], {
        x,
        y,
        z,
        vx: Math.cos(a) * Math.sin(tilt) * speed,
        vy: r.round
          ? Math.cos(tilt) * speed
          : r.up * (0.5 + Math.random() * 0.5),
        vz: Math.sin(a) * Math.sin(tilt) * speed,
        fall: r.fall,
        size: r.size * (0.6 + Math.random() * 0.8),
        life: r.life,
        span: r.life,
      });
      this.color.set(r.colors[i % r.colors.length]);
      this.mesh.setColorAt(slot, this.color);
    }
    this.mesh.instanceColor.needsUpdate = true;
  }
  update(dt) {
    let moved = false;
    this.items.forEach((p, i) => {
      if (p.life <= 0) return;
      moved = true;
      p.life -= dt;
      p.vy -= p.fall * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.z += p.vz * dt;
      this.dummy.position.set(p.x, p.y, p.z);
      this.dummy.scale.setScalar(p.size * Math.max(0, p.life / p.span) ** 0.6);
      this.dummy.updateMatrix();
      this.mesh.setMatrixAt(i, this.dummy.matrix);
    });
    if (moved) this.mesh.instanceMatrix.needsUpdate = true;
  }
}

// Gulls by day, fireflies once the light goes.
export function makeWildlife(scene, mats) {
  const wing = geo.box(0.95, 0.06, 0.34, 0.03);
  const gulls = Array.from({ length: 5 }, (_, i) => {
    const bird = new THREE.Group();
    const body = new THREE.Mesh(geo.ball(0.2), mats("paper"));
    body.scale.set(0.8, 0.75, 1.9);
    const wings = [-1, 1].map((s) => {
      const pivot = new THREE.Group();
      const m = new THREE.Mesh(wing, mats(i % 2 ? "paper" : "stone"));
      m.position.x = s * 0.5;
      m.castShadow = true;
      pivot.add(m);
      bird.add(pivot);
      return pivot;
    });
    bird.add(body);
    scene.add(bird);
    return {
      bird,
      wings,
      r: 15 + i * 4.2,
      y: 9 + (i % 3) * 1.7,
      v: 0.17 - i * 0.012,
      a: i * 1.9,
    };
  });
  const flies = new THREE.InstancedMesh(
    new THREE.IcosahedronGeometry(0.065, 1),
    new THREE.MeshBasicMaterial({ color: "#ffe08a" }),
    60,
  );
  flies.frustumCulled = false;
  scene.add(flies);
  const dummy = new THREE.Object3D();
  return (t, dusk) => {
    for (const g of gulls) {
      const a = g.a + t * g.v;
      g.bird.position.set(
        Math.cos(a) * g.r,
        g.y + Math.sin(t * 0.5 + g.a) * 0.8,
        Math.sin(a) * g.r,
      );
      g.bird.rotation.set(0, -a, -0.22);
      const beat =
        Math.sin(t * 5 + g.a) * 0.45 * Math.max(0.15, Math.sin(t * 0.6 + g.a));
      g.wings[0].rotation.z = -beat - 0.1;
      g.wings[1].rotation.z = beat + 0.1;
    }
    flies.visible = dusk > 0.35;
    if (!flies.visible) return;
    for (let i = 0; i < 60; i++) {
      const a = i * 2.4;
      const r = 5 + ((i * 7.3) % 20);
      dummy.position.set(
        Math.cos(a) * r + Math.sin(t * 0.5 + i) * 0.9,
        0.8 + Math.sin(t * 0.7 + i * 1.7) * 0.5 + (i % 4) * 0.35,
        Math.sin(a) * r + Math.cos(t * 0.4 + i * 2) * 0.9,
      );
      dummy.scale.setScalar(Math.max(0, Math.sin(t * 1.6 + i * 1.3)) * dusk);
      dummy.updateMatrix();
      flies.setMatrixAt(i, dummy.matrix);
    }
    flies.instanceMatrix.needsUpdate = true;
  };
}

// An electric motorbike, after the startup in the Aureon receipt.
export function makeBike(mats) {
  const root = new THREE.Group();
  const lean = new THREE.Group();
  root.add(lean);
  const mesh = (g, mat, x, y, z, rx = 0, parent = lean) => {
    const m = new THREE.Mesh(g, typeof mat === "string" ? mats(mat) : mat);
    m.position.set(x, y, z);
    m.rotation.x = rx;
    m.castShadow = m.receiveShadow = true;
    parent.add(m);
    return m;
  };
  const wheels = [-0.72, 0.78].map((z) => {
    const hub = new THREE.Group();
    hub.position.set(0, 0.36, z);
    lean.add(hub);
    mesh(
      new THREE.TorusGeometry(0.27, 0.1, 10, 24).rotateY(Math.PI / 2),
      "ink",
      0,
      0,
      0,
      0,
      hub,
    );
    for (let i = 0; i < 3; i++)
      mesh(
        geo.box(0.05, 0.46, 0.06, 0.02),
        "stone",
        0,
        0,
        0,
        (i * Math.PI) / 3,
        hub,
      );
    return hub;
  });
  mesh(geo.box(0.34, 0.42, 0.72, 0.1), "teal", 0, 0.52, 0.02);
  mesh(geo.box(0.36, 0.1, 0.5, 0.04), "gold", 0, 0.52, 0.02);
  mesh(geo.box(0.36, 0.24, 0.62, 0.11), "clay", 0, 0.83, 0.28, 0.1);
  mesh(geo.box(0.32, 0.13, 0.78, 0.06), "ink", 0, 0.79, -0.4, 0.06);
  mesh(geo.box(0.16, 0.12, 0.6, 0.05), "teal", 0, 0.5, -0.5, 0.35);
  for (const x of [-0.13, 0.13])
    mesh(geo.cyl(0.04, 0.04, 0.85), "stone", x, 0.72, 0.68, -0.32);
  const bar = mesh(geo.cyl(0.035, 0.035, 0.84), "ink", 0, 1.13, 0.5);
  bar.rotation.z = Math.PI / 2;
  mesh(geo.ball(0.13), mats.glow, 0, 0.95, 0.74);
  mesh(geo.box(0.16, 0.07, 0.05, 0.02), "red", 0, 0.82, -0.8);
  root.userData = { lean, wheels };
  return root;
}
