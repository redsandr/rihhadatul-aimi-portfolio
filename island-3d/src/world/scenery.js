import * as THREE from "three";
import {
  C,
  ISLAND,
  geo,
  islandRadius,
  makePerson,
  textTexture,
} from "./kit.js";

// center: what the camera frames. spot: where the player stands. hit: tap radius.
export const STATIONS = {
  sebas: { center: [5.4, 18], spot: [3.7, 19.5], hit: 2.6, height: 1.6 },
  ledger: { center: [-17, 0.5], spot: [-13.4, 5.6], hit: 5.8, height: 2.6 },
  rag: { center: [-10, -14.5], spot: [-9, -9.6], hit: 5, height: 2.6 },
  lighthouse: {
    center: [2.4, -24.4],
    spot: [2.4, -19.6],
    hit: 3.6,
    height: 4.5,
  },
  gallery: { center: [14, -13], spot: [13.4, -8.2], hit: 7, height: 2.4 },
  cognifi: { center: [20, 2.4], spot: [17.4, 7], hit: 5.2, height: 1.8 },
  sate: { center: [14.5, 14.2], spot: [13.4, 17], hit: 3.4, height: 1.6 },
  fskill: { center: [-13, 15], spot: [-10.4, 18.4], hit: 4.6, height: 2 },
};
export const HUB = [0, 6];

export const RECEIPT_SPOTS = {
  flyrank: [0.2, 13.5],
  flowistic: [-22.5, 7.5],
  degree: [-1.8, 1],
  thesis: [-4.4, -20],
  beauty: [24.4, -4],
  peran: [21.4, 13],
  paknek: [8.8, 10.4],
  aureon: [0, 32.5],
  audit: [-18.4, -9.6],
  threed: [6.6, -17.8],
  manifesto: [-7.4, 25.4],
};

const WORLD = 72;

function paintGround() {
  const size = 2048;
  const k = size / WORLD;
  const rand = mulberry(7);
  const p = (x, z) => [(x + WORLD / 2) * k, (z + WORLD / 2) * k];
  return textTexture(size, size, (g) => {
    g.fillStyle = C.sand;
    g.fillRect(0, 0, size, size);
    const outline = (inset, wobble) => {
      g.beginPath();
      for (let i = 0; i <= 240; i++) {
        const a = (i / 240) * Math.PI * 2;
        const r =
          islandRadius(a) -
          inset -
          wobble * (Math.sin(a * 17) + Math.sin(a * 29 + 2));
        g[i ? "lineTo" : "moveTo"](...p(Math.cos(a) * r, Math.sin(a) * r));
      }
      g.closePath();
    };
    outline(3, 0.16);
    g.fillStyle = "#c3cb92";
    g.fill();
    outline(3.6, 0.2);
    g.fillStyle = "#aebf80";
    g.fill();
    g.save();
    g.clip();
    for (let i = 0; i < 90; i++) {
      const [x, y] = p((rand() - 0.5) * 60, (rand() - 0.5) * 60);
      const r = (2 + rand() * 5) * k;
      const grad = g.createRadialGradient(x, y, 0, x, y, r);
      const tint = rand() > 0.5 ? "198,208,140" : "146,172,112";
      grad.addColorStop(0, `rgba(${tint},.42)`);
      grad.addColorStop(1, `rgba(${tint},0)`);
      g.fillStyle = grad;
      g.fillRect(x - r, y - r, r * 2, r * 2);
    }
    g.restore();

    // Paths: soft dabs along a curve from the plaza to each stand.
    const targets = Object.values(STATIONS)
      .map((s) => s.spot)
      .concat([[0, 29]]);
    for (const [pass, color, width] of [
      [0, "#d3c795", 1.55],
      [1, "#ead9ae", 1.25],
    ]) {
      g.fillStyle = color;
      for (const [tx, tz] of targets) {
        const bend = (tx * 3 + tz * 7) % 2 > 0 ? 0.12 : -0.12;
        const mx = (HUB[0] + tx) / 2 + (tz - HUB[1]) * bend;
        const mz = (HUB[1] + tz) / 2 - (tx - HUB[0]) * bend;
        for (let i = 0; i <= 90; i++) {
          const t = i / 90;
          const x = (1 - t) ** 2 * HUB[0] + 2 * t * (1 - t) * mx + t * t * tx;
          const z = (1 - t) ** 2 * HUB[1] + 2 * t * (1 - t) * mz + t * t * tz;
          const [cx, cy] = p(
            x + Math.sin(i * 0.9) * 0.1,
            z + Math.cos(i * 0.7) * 0.1,
          );
          g.beginPath();
          g.arc(cx, cy, (width + Math.sin(i * 1.7 + pass) * 0.08) * k, 0, 7);
          g.fill();
        }
        g.beginPath();
        g.arc(...p(tx, tz), (width + 0.95) * k, 0, 7);
        g.fill();
      }
      g.beginPath();
      g.arc(...p(...HUB), (width + 3.6) * k, 0, 7);
      g.fill();
    }
    // Plaza rings.
    const [hx, hy] = p(...HUB);
    g.strokeStyle = "#cdb886";
    g.lineWidth = 0.09 * k;
    for (const r of [1.7, 2.9, 4.1]) {
      g.beginPath();
      g.arc(hx, hy, r * k, 0, 7);
      g.stroke();
      const n = Math.round(r * 5);
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2 + r;
        g.beginPath();
        g.moveTo(hx + Math.cos(a) * r * k, hy + Math.sin(a) * r * k);
        g.lineTo(
          hx + Math.cos(a) * (r + 1.2) * k,
          hy + Math.sin(a) * (r + 1.2) * k,
        );
        if (r < 4) g.stroke();
      }
    }
    for (let i = 0; i < 2600; i++) {
      const a = rand() * 7;
      const r = Math.sqrt(rand()) * 29;
      const [x, y] = p(Math.cos(a) * r, Math.sin(a) * r);
      g.fillStyle =
        rand() > 0.5 ? "rgba(255,250,225,.25)" : "rgba(110,120,70,.16)";
      g.beginPath();
      g.ellipse(x, y, 1.5 + rand() * 3, 1 + rand() * 2, rand() * 3, 0, 7);
      g.fill();
    }
  });
}

export function mulberry(seed) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function buildGround(scene, mats) {
  const rings = [
    0, 0.3, 0.6, 0.8, 0.9, 0.945, 0.96, 0.975, 0.99, 1.005, 1.03, 1.08,
  ];
  const seg = 180;
  const pos = [];
  const uv = [];
  const index = [];
  rings.forEach((f, ri) => {
    for (let s = 0; s <= seg; s++) {
      const a = (s / seg) * Math.PI * 2;
      const r = islandRadius(a) * f;
      const x = Math.cos(a) * r;
      const z = Math.sin(a) * r;
      const edge = THREE.MathUtils.smoothstep(f, 0.945, 1.08);
      pos.push(x, -edge * 2.2, z);
      uv.push(x / WORLD + 0.5, 1 - (z / WORLD + 0.5));
      if (ri && s) {
        const b = ri * (seg + 1) + s;
        const c = b - seg - 1;
        index.push(c - 1, c, b, c - 1, b, b - 1);
      }
    }
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(index);
  g.computeVertexNormals();
  const ground = new THREE.Mesh(
    g,
    new THREE.MeshStandardMaterial({
      map: paintGround(),
      roughness: 0.95,
      side: THREE.DoubleSide,
    }),
  );
  ground.receiveShadow = true;
  scene.add(ground);

  const water = new THREE.Mesh(
    new THREE.CircleGeometry(260, 64).rotateX(-Math.PI / 2),
    new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uSea: { value: new THREE.Color() },
        uShallow: { value: new THREE.Color() },
        uFoam: { value: new THREE.Color() },
        uHorizon: { value: new THREE.Color() },
      },
      vertexShader: `varying vec3 vW; void main(){ vec4 w = modelMatrix*vec4(position,1.0); vW = w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }`,
      fragmentShader: `
        varying vec3 vW; uniform float uTime; uniform vec3 uSea,uShallow,uFoam,uHorizon;
        float R(float a){ return ${ISLAND}; }
        void main(){
          float a = atan(vW.z, vW.x); float len = length(vW.xz); float d = len - R(a);
          vec3 c = mix(uShallow, uSea, smoothstep(-0.5, 9.0, d));
          float wave = sin(d*1.25 - uTime*0.8 + 0.7*sin(a*9.0 + uTime*0.25) + 0.4*sin(a*23.0));
          float foam = smoothstep(0.9, 0.97, wave) * (1.0 - smoothstep(1.5, 9.0, d));
          foam = max(foam, 1.0 - smoothstep(0.1, 0.35, d - 0.25*sin(a*16.0 + uTime) - 0.2*sin(uTime*0.7)));
          float glint = smoothstep(0.985, 1.0, sin(vW.x*0.55 + sin(vW.z*0.35 + uTime*0.2)*2.0) * sin(vW.z*2.1 + uTime*0.35));
          c = mix(c, uFoam, clamp(foam*0.8 + glint*0.45*smoothstep(3.0, 14.0, d), 0.0, 1.0));
          c = mix(c, uHorizon, smoothstep(55.0, 170.0, len));
          gl_FragColor = vec4(c, 1.0);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
    }),
  );
  water.position.y = -0.62;
  scene.add(water);
  return { water };
}

function sign(k, scene, text, x, z, ry = 0) {
  k.at(x, 0, z, ry, () => {
    k.cyl(0.09, 0.11, 1.25, "woodDark", -1.15, 0, -0.08);
    k.cyl(0.09, 0.11, 1.25, "woodDark", 1.15, 0, -0.08);
    k.box(3.1, 0.82, 0.16, "wood", 0, 0.78, 0, [-0.2, 0, 0], 0.08);
    k.blockBox(0, 0, 3, 0.4);
  });
  const texture = textTexture(1024, 256, (g, w, h) => {
    let size = 150;
    g.font = `${size}px "Bagel Fat One"`;
    while (g.measureText(text).width > w - 60)
      g.font = `${(size -= 6)}px "Bagel Fat One"`;
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillStyle = "#fffaf0";
    g.fillText(text, w / 2, h / 2 + 8);
  });
  const face = new THREE.Mesh(
    new THREE.PlaneGeometry(2.96, 0.74),
    new THREE.MeshBasicMaterial({ map: texture, transparent: true }),
  );
  face.position.set(0, 1.19, 0.1);
  face.rotation.x = -0.2;
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  g.rotation.y = ry;
  g.add(face);
  scene.add(g);
}

const lathedHandle = [
  [0, 1.5],
  [0.2, 1.48],
  [0.3, 1.34],
  [0.27, 1.16],
  [0.14, 1.0],
  [0.12, 0.7],
  [0.2, 0.5],
  [0.42, 0.42],
  [0.46, 0.3],
  [0, 0.3],
];
export function makeStamp(mats, scale = 1) {
  const group = new THREE.Group();
  const handle = new THREE.Mesh(geo.lathe(lathedHandle), mats("wood"));
  const base = new THREE.Mesh(geo.cyl(0.52, 0.56, 0.3, 28), mats("red"));
  base.position.y = 0.15;
  handle.castShadow = base.castShadow = true;
  group.add(handle, base);
  group.scale.setScalar(scale);
  return group;
}

export function buildIsland(scene, mats, k, media) {
  const animated = [];
  const rand = mulberry(21);
  const dyn = (object, x, y, z, parent = scene) => {
    object.position.set(x, y, z);
    parent.add(object);
    return object;
  };

  // Ledger house, after the stilted rumoh Aceh.
  k.at(-18.6, 0, -1.6, 0.6, () => {
    for (const x of [-2, 0, 2])
      for (const z of [-2.7, 0, 2.7]) {
        k.cyl(0.32, 0.36, 0.25, "stone", x, 0, z);
        k.cyl(0.17, 0.19, 1.7, "woodDark", x, 0.1, z);
      }
    k.box(5.2, 0.28, 6.8, "woodDark", 0, 1.7, 0);
    k.box(4.5, 2.2, 6, "wood", 0, 1.95, 0);
    k.box(4.66, 0.24, 6.16, "red", 0, 2, 0);
    k.box(4.66, 0.14, 6.16, "gold", 0, 2.3, 0);
    for (const x of [-1.45, 1.45]) {
      k.box(0.9, 1.05, 0.12, "ink", x, 2.65, 3.0);
      k.box(0.3, 1.15, 0.12, "clay", x - 0.56, 2.6, 3.07, [0, 0.3, 0]);
      k.box(0.3, 1.15, 0.12, "clay", x + 0.56, 2.6, 3.07, [0, -0.3, 0]);
    }
    k.box(1.1, 1.75, 0.14, "redDeep", 0, 2.0, 3.0);
    k.ball(0.06, "gold", 0.35, 2.85, 3.12);
    k.add(geo.prism(6.2, 3.3, 7.6), "thatch", [0, 4.05, 0]);
    const slope = Math.atan2(3.3, 3.1);
    for (const s of [-1, 1])
      for (let i = 0; i < 4; i++) {
        const t = 0.12 + i * 0.25;
        k.add(
          geo.box(1.25, 0.2, 8, 0.09),
          i % 2 ? "thatch" : "woodDark",
          [s * 3.1 * (1 - t) + s * 0.08, 4.05 + 3.3 * t + 0.1, 0],
          [0, 0, -s * slope],
        );
      }
    // Carved gable.
    k.add(geo.prism(4.7, 2.45, 0.1), "clay", [0, 4.22, 3.92]);
    k.add(geo.prism(3.7, 1.9, 0.1), "red", [0, 4.36, 4.0]);
    for (const [x, y] of [
      [0, 4.8],
      [-0.8, 4.65],
      [0.8, 4.65],
      [0, 5.5],
    ])
      k.add(
        geo.box(0.42, 0.42, 0.1, 0.05),
        "gold",
        [x, y, 4.14],
        [0, 0, Math.PI / 4],
      );
    for (let i = 0; i < 6; i++)
      k.box(1.5, 0.16, 0.44, "wood", 0, 1.5 - i * 0.29, 3.55 + i * 0.36);
    k.blockBox(0, 0.9, 5.4, 9);
  });
  // The open ledger and coin columns.
  k.at(-13.6, 0, 3.2, 0, () => {
    k.box(3.4, 0.2, 1.7, "wood", 0, 0.85, 0);
    for (const x of [-1.4, 1.4])
      for (const z of [-0.6, 0.6]) k.cyl(0.1, 0.08, 0.9, "woodDark", x, 0, z);
    k.box(2.3, 0.12, 1.4, "red", 0, 1.05, 0, [0.12, 0, 0]);
    for (const s of [-1, 1]) {
      k.box(1.06, 0.14, 1.26, "paper", s * 0.54, 1.14, 0, [0.12, 0, s * 0.06]);
      for (let i = 0; i < 5; i++)
        k.box(
          i === 3 && s > 0 ? 0.5 : 0.76,
          0.02,
          0.04,
          i === 3 && s > 0 ? "red" : "ink",
          s * 0.54,
          1.32 - i * 0.024,
          -0.42 + i * 0.2,
          [0.12, 0, 0],
          0.01,
        );
    }
    [5, 9, 4, 7].forEach((n, i) => {
      for (let c = 0; c < n; c++)
        k.cyl(
          0.27,
          0.27,
          0.13,
          c % 2 ? "gold" : "#d9a136",
          2.4 + (i % 2) * 0.62 + (c % 3) * 0.02,
          c * 0.14,
          -0.5 + Math.floor(i / 2) * 0.66,
        );
    });
    k.blockBox(0.5, 0, 4.6, 1.9);
  });
  sign(k, scene, "Ledger house", -8.6, 1.8, -0.2);

  // Filing archive: a small skyline of cabinets.
  k.at(-10.2, 0, -15, 0, () => {
    const cabinets = [
      [-3.6, 0.5, 3, "teal", 0.1],
      [-2, -0.6, 6, "clay", 0],
      [-0.35, 0, 4, "teal", 0],
      [1.25, -0.7, 7, "clay", 0],
      [2.85, 0, 5, "red", 0],
      [4.4, 0.7, 2, "teal", -0.12],
    ];
    cabinets.forEach(([x, z, n, mat, ry], ci) =>
      k.at(x, 0, z, ry, () => {
        k.box(1.5, n * 0.86 + 0.16, 1.5, mat, 0, 0, 0, undefined, 0.09);
        for (let i = 0; i < n; i++) {
          const open = (ci * 3 + i) % 5 === 1 ? 0.55 : 0;
          const y = 0.12 + i * 0.86;
          k.box(
            1.28,
            0.72,
            0.16,
            mat === "clay" ? "stone" : mat === "red" ? "redDeep" : "#7aa79d",
            0,
            y,
            0.75 + open,
            undefined,
            0.05,
          );
          k.box(
            0.42,
            0.09,
            0.12,
            "ink",
            0,
            y + 0.42,
            0.88 + open,
            undefined,
            0.03,
          );
          if (open) {
            k.box(1.2, 0.56, 0.6, mat, 0, y, 0.62, undefined, 0.03);
            for (let f = 0; f < 4; f++)
              k.box(
                1.0,
                0.36,
                0.05,
                f === 2 ? "gold" : "paper",
                (f % 2) * 0.06,
                y + 0.5,
                0.62 + f * 0.15,
                [0.1, 0, 0],
                0.02,
              );
          }
        }
        k.blockBox(0, 0.2, 1.7, 2.2);
      }),
    );
    k.box(2, 0.9, 1, "wood", 1, 0, 3);
    k.box(0.9, 0.05, 0.66, "paper", 0.7, 0.92, 3, [0, 0.2, 0], 0.02);
    k.add(
      new THREE.TorusGeometry(0.34, 0.06, 10, 28),
      "ink",
      [1.5, 1.35, 3.05],
      [-0.3, -0.3, 0],
    );
    k.cyl(0.05, 0.05, 0.5, "woodDark", 1.6, 0.86, 3.12, [0, 0, 0.2]);
    k.blockBox(1, 3, 2.2, 1.2);
  });
  sign(k, scene, "Filing archive", -13.8, -10.6, 0.2);
  const sheets = new THREE.InstancedMesh(
    new THREE.PlaneGeometry(0.62, 0.84, 1, 4),
    new THREE.MeshStandardMaterial({
      color: C.paper,
      side: THREE.DoubleSide,
      roughness: 0.9,
    }),
    12,
  );
  sheets.castShadow = true;
  sheets.frustumCulled = false;
  scene.add(sheets);
  const dummy = new THREE.Object3D();
  animated.push((t) => {
    for (let i = 0; i < 12; i++) {
      const u = (t * 0.05 + i / 12) % 1;
      const a = u * Math.PI * 2.4;
      dummy.position.set(
        -8.9 + Math.cos(a) * (1 + u * 1.6),
        7.2 - u * 6,
        -14.4 + Math.sin(a) * 1.4 + u * 2.4,
      );
      dummy.rotation.set(
        Math.sin(t + i) * 0.7 - 0.6,
        a,
        Math.cos(t * 0.8 + i) * 0.5,
      );
      dummy.scale.setScalar(Math.min(1, u * 8, (1 - u) * 8));
      dummy.updateMatrix();
      sheets.setMatrixAt(i, dummy.matrix);
    }
    sheets.instanceMatrix.needsUpdate = true;
  });

  // Warung kopi.
  k.at(20.4, 0, 0.6, -0.2, () => {
    k.box(8.6, 0.16, 7.4, "wood", 0, -0.04, 0.4);
    for (let i = 0; i < 8; i++)
      k.box(
        0.05,
        0.02,
        7.2,
        "woodDark",
        -3.7 + i * 1.06,
        0.115,
        0.4,
        undefined,
        0.01,
      );
    k.box(6.2, 1.2, 1, "teal", 0, 0.1, -1.6);
    k.box(6.5, 0.14, 1.3, "wood", 0, 1.28, -1.6);
    k.box(6.2, 2.8, 0.2, "clay", 0, 0.1, -3);
    for (const x of [-1.9, 0, 1.9]) k.box(1.6, 0.1, 0.4, "wood", x, 2, -2.75);
    for (let i = 0; i < 11; i++)
      k.cyl(
        0.11,
        0.09,
        0.3,
        ["red", "gold", "teal", "paper"][i % 4],
        -2.5 + i * 0.5,
        2.1,
        -2.72,
      );
    for (const x of [-3.2, 3.2])
      k.cyl(0.09, 0.1, 3.1, "woodDark", x, 0.1, -0.6);
    for (let i = 0; i < 10; i++)
      k.box(
        0.72,
        0.14,
        3.1,
        i % 2 ? "paper" : "red",
        -3.16 + i * 0.7,
        3.05,
        -1.75,
        [0.22, 0, 0],
        0.06,
      );
    // Kettle and tall coffee filter.
    k.add(
      geo.lathe([
        [0, 0],
        [0.3, 0],
        [0.34, 0.2],
        [0.2, 0.42],
        [0, 0.46],
      ]),
      "stone",
      [-1.9, 1.42, -1.6],
    );
    k.add(
      geo.lathe([
        [0, 0],
        [0.12, 0.05],
        [0.22, 0.6],
        [0, 0.6],
      ]),
      "paper",
      [-1, 1.9, -1.6],
    );
    k.cyl(0.18, 0.16, 0.36, "gold", -1, 1.42, -1.6);
    for (const [x, z] of [
      [-2.1, 1.7],
      [1.8, 1.9],
    ]) {
      k.cyl(0.85, 0.85, 0.12, "clay", x, 0.95, z, undefined, 28);
      k.cyl(0.12, 0.3, 0.9, "woodDark", x, 0.08, z);
      for (const s of [-0.35, 0.32]) {
        k.cyl(0.14, 0.11, 0.2, "paper", x + s, 1.07, z + s * 0.4);
        k.cyl(0.11, 0.11, 0.02, "#4a2c1d", x + s, 1.27, z + s * 0.4);
      }
      for (const s of [-1.25, 1.25])
        k.cyl(0.32, 0.28, 0.56, "red", x + s, 0.08, z);
      k.blockCircle(x, z, 1.5);
    }
    k.blockBox(0, -2.1, 6.6, 2.4);
  });
  sign(k, scene, "Warung kopi", 14.6, 3.6, -0.3);
  const cafe = new THREE.Group();
  cafe.position.set(20.4, 0, 0.6);
  cafe.rotation.y = -0.2;
  scene.add(cafe);
  const guests = [
    [-3.35, 1.7, Math.PI / 2, { coat: "gold", hair: "ink" }],
    [-0.85, 1.7, -Math.PI / 2, { coat: "teal", hair: "#4a2c1d" }],
    [0.55, 1.9, Math.PI / 2, { coat: "clay", style: "hijab", hijab: "red" }],
    [3.05, 1.9, -Math.PI / 2, { coat: "#6b7a8f", hair: "ink" }],
  ].map(([x, z, ry, o]) => {
    const p = makePerson(mats, { ...o, seated: true });
    p.rotation.y = ry;
    return dyn(p, x, 0.1, z, cafe);
  });
  dyn(makePerson(mats, { coat: "paper", style: "peci" }), 1.2, 0.1, -2.3, cafe);
  const chatter = [
    "masih sempet ga?",
    "tuh kan!",
    "sayang kalau dijual",
    "PER-nya berapa?",
  ].map((text, i) => {
    const map = textTexture(512, 200, (g, w, h) => {
      g.fillStyle = "#fffaf0";
      g.beginPath();
      g.roundRect(8, 8, w - 16, h - 62, 44);
      g.fill();
      g.beginPath();
      g.moveTo(w / 2 - 30, h - 58);
      g.lineTo(w / 2 + 30, h - 58);
      g.lineTo(w / 2, h - 10);
      g.fill();
      g.fillStyle = C.ink;
      g.font = '50px "Bagel Fat One"';
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.fillText(text, w / 2, (h - 54) / 2 + 4);
    });
    const sprite = new THREE.Sprite(
      new THREE.SpriteMaterial({ map, transparent: true, depthTest: false }),
    );
    sprite.center.set(0.5, 0);
    sprite.renderOrder = 5;
    return dyn(sprite, guests[i].position.x, 2.1, guests[i].position.z, cafe);
  });
  animated.push((t) => {
    guests.forEach((p, i) => {
      p.userData.head.rotation.y = Math.sin(t * 0.7 + i * 2) * 0.3;
      p.userData.armR.rotation.x =
        -0.9 - Math.max(0, Math.sin(t * 0.9 + i * 1.7)) * 0.7;
    });
    chatter.forEach((s, i) => {
      const u = (t * 0.16 + i * 0.25) % 1;
      const size = THREE.MathUtils.clamp(
        Math.min(u * 14, (0.24 - u) * 14),
        0,
        1,
      );
      s.visible = size > 0.01;
      s.scale.set(2.6 * size, 1.02 * size, 1);
    });
  });

  // Gallery wall with the actual renders.
  const loader = new THREE.TextureLoader();
  const wall = new THREE.Group();
  wall.position.set(14, 0, -14.2);
  wall.rotation.y = -0.12;
  scene.add(wall);
  k.at(14, 0, -14.2, -0.12, () => {
    k.box(14, 0.18, 5.4, "stone", 0, -0.06, 1.6);
    k.box(13.4, 5, 0.4, "clay", 0, 0.1, 0);
    k.box(13.9, 0.3, 0.9, "woodDark", 0, 5.05, 0.15);
    for (const s of [-1, 1]) k.box(0.4, 5, 2.4, "clay", s * 6.6, 0.1, 1.1);
    for (const x of [-2.4, 2.4]) k.box(1.9, 0.5, 0.7, "wood", x, 0.12, 3.2);
    k.blockBox(0, 0.1, 14, 1);
    for (const s of [-1, 1]) k.blockBox(s * 6.6, 1.1, 0.8, 2.6);
    for (const x of [-2.4, 2.4]) k.blockBox(x, 3.2, 1.9, 0.8);
  });
  const hang = (file, x, y, w, h, crop) => {
    const texture = loader.load(media(file));
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 4;
    if (crop) {
      texture.repeat.set(...crop.repeat);
      texture.offset.set(...crop.offset);
    }
    const art = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ map: texture, color: "#f4f0ea" }),
    );
    dyn(art, x, y, 0.33, wall);
    k.at(14, 0, -14.2, -0.12, () =>
      k.box(
        w + 0.22,
        h + 0.22,
        0.14,
        "ink",
        x,
        y - h / 2 - 0.11,
        0.22,
        undefined,
        0.04,
      ),
    );
    k.at(14, 0, -14.2, -0.12, () =>
      k.add(geo.cyl(0.05, 0.13, 0.26), mats.glow, [x, 4.98, 0.85], [0.7, 0, 0]),
    );
  };
  hang("french-revolution.webp", -5.3, 2.7, 1.75, 3.11);
  hang("madness-corridor.webp", -3.1, 3.3, 1.9, 1.9);
  hang("house.webp", -3.1, 1.5, 1.9, 1.07);
  hang("witch-room-final.webp", 0.85, 2.7, 5.2, 2.93);
  hang("talion.webp", 5, 3.45, 2.5, 1.41);
  hang("tidy-room.webp", 5, 1.75, 1.6, 1.6);
  sign(k, scene, "Render gallery", 8, -9, 0.15);

  // Lighthouse.
  k.at(2.4, 0, -25, 0, () => {
    k.cyl(2.5, 2.8, 0.6, "stone", 0, 0, 0, undefined, 28);
    k.add(
      geo.lathe([
        [0, 0],
        [1.75, 0],
        [1.45, 3],
        [1.2, 6],
        [1.08, 8],
        [0, 8],
      ]),
      "clay",
      [0, 0.5, 0],
    );
    for (const [y, r1, r2] of [
      [1.7, 1.66, 1.53],
      [4.7, 1.38, 1.27],
    ])
      k.cyl(r2, r1, 1.3, "red", 0, y, 0, undefined, 28);
    k.cyl(1.6, 1.3, 0.3, "woodDark", 0, 8.4, 0, undefined, 28);
    for (let i = 0; i < 12; i++)
      k.cyl(
        0.045,
        0.045,
        0.6,
        "ink",
        Math.cos(i * 0.5236) * 1.45,
        8.7,
        Math.sin(i * 0.5236) * 1.45,
      );
    k.add(
      new THREE.TorusGeometry(1.45, 0.05, 8, 32),
      "ink",
      [0, 9.3, 0],
      [Math.PI / 2, 0, 0],
    );
    k.add(
      geo.lathe([
        [0, 1.3],
        [0.35, 1.1],
        [1.1, 0.15],
        [1.15, 0],
        [0, 0],
      ]),
      "red",
      [0, 10.1, 0],
    );
    k.ball(0.16, "gold", 0, 11.45, 0);
    k.box(1.05, 1.9, 0.3, "redDeep", 0, 0.5, 1.62);
    k.cyl(0.52, 0.52, 0.3, "redDeep", 0, 2.25, 1.62, [Math.PI / 2, 0, 0]);
    for (const y of [4, 6.9]) k.box(0.45, 0.65, 0.3, "ink", 0, y, 1.3);
    k.blockCircle(0, 0, 3);
  });
  sign(k, scene, "Lighthouse", 5.9, -20.6, -0.2);
  const lamp = new THREE.Mesh(
    geo.cyl(0.85, 0.85, 1.4, 20),
    new THREE.MeshStandardMaterial({
      color: "#cfe0d8",
      emissive: "#ffd27a",
      emissiveIntensity: 0,
      roughness: 0.3,
    }),
  );
  dyn(lamp, 2.4, 9.45, -25);
  const beam = new THREE.Group();
  const beamMaterial = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    uniforms: { uPower: { value: 0 } },
    vertexShader: `varying float vL; varying vec3 vN,vV; void main(){ vL = uv.y; vec4 p = modelViewMatrix*vec4(position,1.0); vN = normalMatrix*normal; vV = -p.xyz; gl_Position = projectionMatrix*p; }`,
    fragmentShader: `varying float vL; varying vec3 vN,vV; uniform float uPower; void main(){ float edge = pow(abs(dot(normalize(vN),normalize(vV))),1.4); gl_FragColor = vec4(1.0,0.82,0.5, pow(vL,1.6)*0.55*edge*uPower); }`,
  });
  for (const s of [-1, 1]) {
    const cone = new THREE.Mesh(
      new THREE.CylinderGeometry(0.35, 4.4, 40, 28, 1, true),
      beamMaterial,
    );
    // The narrow end is +y, so this points it at the lamp on both sides.
    cone.rotation.z = (s * Math.PI) / 2;
    cone.position.x = s * 20;
    beam.add(cone);
  }
  dyn(beam, 2.4, 9.45, -25);

  // Sate stall.
  k.at(14.8, 0, 13.6, -0.15, () => {
    k.box(4.2, 1, 1.4, "red", 0, 0.35, 0);
    k.box(4.5, 0.14, 1.7, "wood", 0, 1.32, 0);
    for (const x of [-1.5, 1.5])
      for (const z of [-0.72, 0.72])
        k.add(new THREE.TorusGeometry(0.36, 0.1, 8, 22), "ink", [x, 0.42, z]);
    for (const x of [-2, 2])
      for (const z of [-0.65, 0.65])
        k.cyl(0.06, 0.06, 1.7, "woodDark", x, 1.4, z);
    for (let i = 0; i < 7; i++)
      k.box(
        0.72,
        0.16,
        2.5,
        i % 2 ? "paper" : "gold",
        -2.1 + i * 0.7,
        3.02,
        0,
        [0.16, 0, 0],
        0.07,
      );
    k.box(2.1, 0.3, 0.8, "grill", -0.7, 1.42, 0.2);
    k.add(geo.box(1.9, 0.05, 0.6, 0.02), mats.ember, [-0.7, 1.73, 0.2]);
    for (let i = 0; i < 7; i++) {
      const x = -1.5 + i * 0.27;
      k.cyl(0.022, 0.022, 1.15, "clay", x, 1.26, 0.35, [Math.PI / 2, 0, 0], 6);
      for (let b = 0; b < 3; b++)
        k.ball(0.1, "#8a4a26", x, 1.86, -0.02 + b * 0.19, [1, 0.8, 1]);
    }
    for (let i = 0; i < 3; i++)
      k.cyl(
        0.24,
        0.17,
        0.16,
        ["paper", "teal", "paper"][i],
        0.95 + i * 0.44,
        1.46,
        0.2,
      );
    k.box(0.9, 0.8, 0.8, "wood", 3, 0, 0.4);
    k.blockBox(0.3, 0, 5.2, 1.9);
  });
  sign(k, scene, "Sate stall", 18.4, 16.6, -0.35);
  const cook = makePerson(mats, { coat: "teal", style: "peci" });
  cook.rotation.y = -0.15;
  dyn(cook, 14.2, 0, 12);
  const fan = new THREE.Mesh(geo.box(0.42, 0.42, 0.05, 0.02), mats("clay"));
  fan.position.set(0, -0.62, 0.1);
  fan.castShadow = true;
  cook.userData.armR.add(fan);
  animated.push((t) => {
    cook.userData.armR.rotation.x = -1.2 + Math.sin(t * 9) * 0.22;
    cook.userData.head.rotation.y = Math.sin(t * 0.5) * 0.4;
  });

  // Soft puffs: grill smoke, coffee steam.
  const puffs = new THREE.InstancedMesh(
    new THREE.SphereGeometry(1, 12, 9),
    new THREE.MeshStandardMaterial({
      color: "#fbf5e8",
      roughness: 1,
      transparent: true,
      opacity: 0.72,
    }),
    13,
  );
  puffs.frustumCulled = false;
  scene.add(puffs);
  animated.push((t) => {
    for (let i = 0; i < 13; i++) {
      const grill = i < 8;
      const u = (t * (grill ? 0.17 : 0.24) + i / (grill ? 8 : 5)) % 1;
      const s = Math.sin(u * Math.PI) * (grill ? 0.42 : 0.2);
      dummy.rotation.set(0, 0, 0);
      if (grill)
        dummy.position.set(
          14 + Math.sin(i * 9 + t * 0.6) * 0.3 + u * 1.3,
          2 + u * 3.6,
          14.9 - u * 0.4,
        );
      else dummy.position.set(18.7 + Math.sin(t + i) * 0.1, 2 + u * 1.5, -0.6);
      dummy.scale.setScalar(Math.max(0.001, s));
      dummy.updateMatrix();
      puffs.setMatrixAt(i, dummy.matrix);
    }
    puffs.instanceMatrix.needsUpdate = true;
  });

  // fskill workshop: a stamp press over a conveyor of journal slips.
  k.at(-13.2, 0, 14.6, 0.22, () => {
    k.box(7.4, 0.2, 5, "stone", 0, -0.06, 0);
    k.box(6.6, 0.5, 1.5, "grill", 0, 0.62, 0.7);
    for (const x of [-2.8, 0, 2.8])
      k.box(0.4, 0.62, 1.2, "woodDark", x, 0.1, 0.7);
    for (let i = 0; i < 15; i++)
      k.cyl(
        0.07,
        0.07,
        1.4,
        "stone",
        -3 + i * 0.43,
        0.44,
        0.7,
        [Math.PI / 2, 0, 0],
        10,
      );
    for (const x of [-1.5, 1.5]) k.box(0.5, 4.2, 0.6, "teal", x, 0.1, -0.5);
    k.box(3.9, 0.7, 0.9, "teal", 0, 4.05, -0.3);
    k.box(0.9, 0.5, 1.5, "teal", 0, 4.1, 0.4);
    k.add(
      geo.cyl(0.16, 0.16, 0.12),
      mats.glow,
      [-1.3, 4.4, 0.18],
      [Math.PI / 2, 0, 0],
    );
    k.add(
      geo.cyl(0.16, 0.16, 0.12),
      "red",
      [1.3, 4.4, 0.18],
      [Math.PI / 2, 0, 0],
    );
    k.box(1.3, 1, 1.3, "wood", 4, 0, 1);
    for (let i = 0; i < 4; i++)
      k.box(
        0.9,
        0.06,
        0.7,
        "paper",
        4,
        0.98 + i * 0.07,
        1,
        [0, i * 0.2, 0],
        0.02,
      );
    k.box(1.4, 1.5, 1.2, "wood", -3, 0.1, -1.4);
    k.box(1.1, 0.9, 0.12, "ink", -3, 1.62, -1.3, [-0.12, 0, 0]);
    k.box(0.9, 0.7, 0.06, "clay", -3, 1.72, -1.21, [-0.12, 0, 0]);
    k.blockBox(0.3, 0.4, 8, 3);
  });
  sign(k, scene, "fskill workshop", -15.6, 20.2, 0.2);
  const press = new THREE.Group();
  press.position.set(-13.2, 0, 14.6);
  press.rotation.y = 0.22;
  scene.add(press);
  const bigStamp = dyn(makeStamp(mats, 1.5), 0, 1.9, 0.7, press);
  const slips = [];
  for (let i = 0; i < 5; i++) {
    const slip = new THREE.Group();
    const page = new THREE.Mesh(geo.box(0.95, 0.05, 1.05, 0.02), mats("paper"));
    page.castShadow = page.receiveShadow = true;
    const mark = new THREE.Mesh(
      new THREE.RingGeometry(0.2, 0.3, 24).rotateX(-Math.PI / 2),
      new THREE.MeshBasicMaterial({ color: C.red }),
    );
    mark.position.y = 0.04;
    slip.add(page, mark);
    slip.userData.mark = mark;
    slips.push(dyn(slip, 0, 1.17, 0.7, press));
  }
  animated.push((t) => {
    const beat = (t * 0.42) % 1;
    const move = THREE.MathUtils.smoothstep(beat, 0.45, 0.95);
    const n = Math.floor(t * 0.42);
    slips.forEach((s, i) => {
      const slot = (i + n) % 5;
      const x = -2.8 + (slot + move) * 1.4;
      s.position.x = x;
      s.scale.setScalar(
        THREE.MathUtils.clamp(
          Math.min((x + 3.2) * 2.5, (3.6 - x) * 2.5),
          0.01,
          1,
        ),
      );
      s.userData.mark.visible = slot > 2 || (slot === 2 && beat > 0.2);
    });
    const down =
      Math.sin(THREE.MathUtils.clamp(beat / 0.4, 0, 1) * Math.PI) ** 3;
    bigStamp.position.y = 1.95 - down * 0.72;
  });

  // Photo booth. Indonesian ID photos use this red backdrop.
  k.at(5.4, 0, 17, -0.12, () => {
    k.box(3.2, 3.3, 0.16, "red", 0, 0.1, -0.2);
    k.box(3.2, 0.06, 1.9, "red", 0, 0, 0.7);
    for (const x of [-1.7, 1.7]) k.cyl(0.08, 0.1, 3.7, "woodDark", x, 0, -0.2);
    k.cyl(0.08, 0.08, 3.7, "woodDark", 0, 1.75, -0.2, [0, 0, Math.PI / 2]);
    k.blockBox(0, -0.1, 3.5, 0.6);
    k.blockCircle(0, 0.9, 0.6);
  });
  k.at(8.1, 0, 19.6, -2.35, () => {
    for (let i = 0; i < 3; i++)
      k.cyl(
        0.04,
        0.05,
        1.45,
        "ink",
        Math.cos(i * 2.1) * 0.27,
        0,
        Math.sin(i * 2.1) * 0.27,
        [Math.sin(i * 2.1) * -0.2, 0, Math.cos(i * 2.1) * 0.2],
        8,
      );
    k.box(0.6, 0.42, 0.42, "ink", 0, 1.4, 0);
    k.cyl(0.15, 0.17, 0.3, "stone", 0, 1.46, 0.3, [Math.PI / 2, 0, 0]);
    k.blockCircle(0, 0, 0.5);
  });
  const sebas = makePerson(mats, {
    coat: "suit",
    legs: "suit",
    style: "curtain",
    suit: true,
  });
  sebas.rotation.y = -0.05;
  dyn(sebas, 5.3, 0.05, 17.9);

  // Pier and boat.
  k.at(0, 0, 0, 0, () => {
    for (let i = 0; i < 13; i++)
      k.box(
        2.9,
        0.16,
        0.62,
        i % 3 ? "wood" : "#b5865d",
        0,
        -0.15,
        27.6 + i * 0.7,
        [0, Math.sin(i * 5) * 0.03, 0],
        0.05,
      );
    for (const z of [28.4, 32, 35.8])
      for (const x of [-1.5, 1.5]) {
        k.cyl(0.14, 0.16, 2.3, "woodDark", x, -1.7, z);
        k.ball(0.17, "clay", x, 0.62, z);
      }
  });
  const boat = new THREE.Group();
  const hullShape = geo.lathe([
    [0, -0.62],
    [0.5, -0.5],
    [0.95, -0.1],
    [1.05, 0.25],
    [0.92, 0.25],
    [0.8, -0.05],
    [0, -0.1],
  ]);
  const hull = new THREE.Mesh(hullShape, mats("red"));
  hull.scale.set(1, 1, 2.3);
  hull.castShadow = true;
  const mast = new THREE.Mesh(geo.cyl(0.06, 0.08, 3), mats("woodDark"));
  mast.position.set(0, 1.4, -0.2);
  const sailShape = new THREE.Shape(
    [
      [0, 0],
      [1.6, 0.15],
      [0, 2.3],
    ].map(([x, y]) => new THREE.Vector2(x, y)),
  );
  const sail = new THREE.Mesh(
    new THREE.ExtrudeGeometry(sailShape, {
      depth: 0.05,
      bevelSize: 0.03,
      bevelThickness: 0.03,
      bevelSegments: 2,
    }),
    mats("paper"),
  );
  sail.position.set(0.1, 0.6, -0.2);
  sail.rotation.y = -0.5;
  sail.castShadow = true;
  boat.add(hull, mast, sail);
  boat.rotation.y = 0.2;
  dyn(boat, 3.3, -0.4, 33.4);
  animated.push((t) => {
    boat.position.y = -0.36 + Math.sin(t * 1.1) * 0.07;
    boat.rotation.z = Math.sin(t * 0.8) * 0.05;
  });

  // Broccoli trees.
  const trees = [
    [-24, 3.4, 1.1],
    [-24.6, -6, 1.3],
    [-18.4, -13.4, 1.25],
    [-15, -19.6, 1.35],
    [-4.6, -23, 1.1],
    [-3.6, -13.4, 0.95],
    [7.6, -21.8, 1.05],
    [22.6, -11.6, 1.3],
    [26, -5.6, 1],
    [25.8, 7.8, 1.1],
    [21.2, 18.4, 1.05],
    [-20.6, 11, 1.2],
    [-19.6, 17.4, 1.15],
    [-6.4, 10.6, 0.85],
    [7, 0.4, 0.9],
    [-5.4, -2.8, 0.95],
    [8.4, 23.6, 0.8],
    [-22, -10.6, 0.9],
  ];
  for (const [x, z, s] of trees)
    k.at(x, 0, z, rand() * 6, () => {
      k.add(geo.cyl(0.62, 0.4, 1.7, 16), "stem", [0, 0.85 * s, 0], undefined, [
        s,
        s,
        s,
      ]);
      const n = 6;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2;
        k.ball(
          0.8 * s,
          i % 2 ? "leaf" : "leafLight",
          Math.cos(a) * 0.85 * s,
          (2 + rand() * 0.25) * s,
          Math.sin(a) * 0.85 * s,
        );
      }
      k.ball(1.02 * s, "leaf", 0, 2.6 * s, 0);
      k.blockCircle(0, 0, 0.75 * s);
    });
  // Bushes and stones.
  for (let i = 0; i < 46; i++) {
    const a = rand() * Math.PI * 2;
    const r = 9 + rand() * 18;
    const x = Math.cos(a) * r;
    const z = Math.sin(a) * r;
    const near = Object.values(STATIONS).some(
      (s) =>
        Math.hypot(x - s.spot[0], z - s.spot[1]) < 4.4 ||
        Math.hypot(x - s.center[0], z - s.center[1]) < s.hit,
    );
    if (near || Math.abs(x) < 3 || r > islandRadius(a) - 4) continue;
    if (i % 3) {
      const s = 0.3 + rand() * 0.25;
      for (let b = 0; b < 3; b++)
        k.ball(
          s * (1 - b * 0.18),
          b % 2 ? "leafLight" : "palm",
          x + b * s * 0.8,
          s * 0.6,
          z + (b % 2) * s * 0.6,
        );
    } else k.ball(0.32 + rand() * 0.3, "stone", x, 0.1, z, [1.3, 0.7, 1]);
  }

  // Coconut palms along the beach.
  const palmSpots = [
    [-27, 9],
    [-23.6, 17],
    [-19.4, 20.4],
    [9.6, 27],
    [22.8, 20.6],
    [28, 2],
    [27.6, -10],
    [16.6, -22.4],
    [-9, -26.2],
    [-28, -4],
  ];
  const crown = [];
  for (let i = 0; i < 8; i++) {
    const leaf = new THREE.SphereGeometry(1, 14, 8);
    leaf.scale(1.35, 0.07, 0.34);
    leaf.translate(1.2, 0, 0);
    const pos = leaf.attributes.position;
    for (let v = 0; v < pos.count; v++)
      pos.setY(v, pos.getY(v) + 0.35 * pos.getX(v) - 0.3 * pos.getX(v) ** 2);
    leaf.computeVertexNormals();
    leaf.rotateY((i / 8) * Math.PI * 2 + (i % 2) * 0.2);
    crown.push(leaf);
  }
  const crowns = palmSpots.map(([x, z], i) => {
    const lean = 0.8 + rand() * 0.8;
    const len = Math.hypot(x, z);
    const tip = new THREE.Vector3(
      x + (x / len) * lean,
      3.9 + rand() * 1.1,
      z + (z / len) * lean,
    );
    const curve = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(x, -0.2, z),
      new THREE.Vector3(
        x + (x / len) * lean * 0.9,
        1.6,
        z + (z / len) * lean * 0.9,
      ),
      tip,
    );
    k.add(new THREE.TubeGeometry(curve, 14, 0.17, 10), "wood");
    for (let c = 0; c < 3; c++)
      k.ball(
        0.2,
        "woodDark",
        tip.x + Math.cos(c * 2.1) * 0.25,
        tip.y - 0.2,
        tip.z + Math.sin(c * 2.1) * 0.25,
      );
    k.blockCircle(x, z, 0.45);
    return [tip, i];
  });
  const leaves = crown.map((g) => {
    const inst = new THREE.InstancedMesh(g, mats("palm"), crowns.length);
    inst.castShadow = true;
    inst.frustumCulled = false;
    scene.add(inst);
    return inst;
  });
  animated.push((t) => {
    crowns.forEach(([tip, i]) => {
      dummy.position.copy(tip);
      dummy.rotation.set(
        Math.sin(t * 0.9 + i) * 0.07,
        i * 1.3,
        Math.cos(t * 0.7 + i * 2) * 0.07,
      );
      dummy.scale.setScalar(1.15);
      dummy.updateMatrix();
      leaves.forEach((l) => l.setMatrixAt(i, dummy.matrix));
    });
    leaves.forEach((l) => (l.instanceMatrix.needsUpdate = true));
  });

  // Lamp posts around the plaza; they come on as the day ends.
  for (const [x, z] of [
    [-4.9, 9.4],
    [4.9, 9.4],
    [-5.2, 2.8],
    [5.2, 2.8],
    [-1.9, 25],
    [9.6, -5.4],
    [-6.6, -6.4],
  ]) {
    k.cyl(0.07, 0.11, 2.4, "ink", x, 0, z);
    k.add(geo.ball(0.26), mats.glow, [x, 2.6, z]);
    k.blockCircle(x, z, 0.25);
  }

  // Clouds, after the Komala render.
  const cloudMaterial = new THREE.MeshStandardMaterial({
    color: "#fbf8f1",
    roughness: 1,
    emissive: "#fbf8f1",
    emissiveIntensity: 0.16,
  });
  const clouds = [];
  for (let i = 0; i < 10; i++) {
    const cloud = new THREE.Group();
    const s = 1.5 + rand() * 1.7;
    for (const [x, y, z, r] of [
      [-1, 0, 0, 1],
      [0.95, 0.05, 0.1, 1.15],
      [0, 1.05, -0.1, 1.05],
      [1.9, -0.25, 0, 0.7],
    ]) {
      const ball = new THREE.Mesh(
        new THREE.SphereGeometry(r * s, 24, 16),
        cloudMaterial,
      );
      ball.position.set(x * s, y * s, z * s);
      cloud.add(ball);
    }
    const a = 0.25 - (i / 9) * (Math.PI + 0.5);
    dyn(cloud, 0, 0, 0);
    clouds.push({
      cloud,
      a,
      r: 44 + rand() * 22,
      y: 3 + rand() * 9,
      v: 0.004 + rand() * 0.004,
    });
  }
  animated.push((t) => {
    for (const c of clouds) {
      const a = c.a + Math.sin(t * c.v * 3) * 0.25;
      c.cloud.position.set(
        Math.cos(a) * c.r,
        c.y + Math.sin(t * 0.3 + c.r) * 0.3,
        Math.sin(a) * c.r,
      );
    }
  });

  return { animated, sebas, lamp, beam, beamMaterial, cloudMaterial };
}
