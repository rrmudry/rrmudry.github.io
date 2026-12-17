import * as THREE from 'three';
import { PropBuilder, paint } from './BakedMesh.js';

/**
 * Snowman mortar teams for the Snowball tower.
 * Level 1 is a light mortar on a bipod, level 2 a wheeled field mortar, level 3 a giant siege mortar.
 * Looks only: damage, range and cost still come from Config.js.
 */
const SNOW = paint(0xf8fafc);
const SNOW_SHADE = paint(0xdbe7f3);
const COAL = paint(0x1b2330);
const CARROT = paint(0xf97316);
const STICK = paint(0x6b4423);
const IRON = paint(0x334155);
const GUNMETAL = paint(0x475569);
const STEEL = paint(0x94a3b8);
const BRASS = paint(0xd97706);
const GOLD = paint(0xfbbf24);
const RED = paint(0xdc2626);
const LEATHER = paint(0x8a5a33);
const CANVAS = paint(0xb08d5b);
const CRATE = paint(0x4d7c4a);
const CRATE_DARK = paint(0x386036);
const ROCK = paint(0x7b8798);
const FUR = paint(0xe6f1fb);
const FUR_SHADE = paint(0xb9d5ec);
const YETI_SKIN = paint(0x5b9bd0);
const ICE = paint(0x67d8ff, true);

const HALF_PI = Math.PI / 2;

// Paint jobs: plain field grey, brass-trimmed winter blue, deep navy with gold and glowing ice
const LIVERY = [
  { plate: paint(0x64809c), dark: paint(0x3d536b), trim: STEEL, coat: paint(0x4a6f96), helmet: paint(0x5d7f9f), scarf: RED },
  { plate: paint(0x3f74a8), dark: paint(0x2b4d73), trim: BRASS, coat: paint(0x2f5f95), helmet: paint(0x35648f), scarf: RED },
  { plate: paint(0x24457a), dark: paint(0x172c52), trim: GOLD, coat: paint(0x1f3d73), helmet: paint(0x28508a), scarf: GOLD }
];

/** Finned snow bomb, nose along +Z, centered on the origin */
function addBomb(b, { p = [0, 0, 0], r = [0, 0, 0], s = 1 } = {}) {
  const turn = new THREE.Euler(...r);
  const at = (z) => new THREE.Vector3(0, 0, z * s).applyEuler(turn).add(new THREE.Vector3(...p)).toArray();
  const along = new THREE.Euler().setFromQuaternion(
    new THREE.Quaternion().setFromEuler(turn).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(HALF_PI, 0, 0)))
  ).toArray().slice(0, 3);
  b.add(new THREE.SphereGeometry(0.1, 9, 7), SNOW, { p: at(0.03), r, s: [s, s, s * 1.25] });
  b.add(new THREE.CylinderGeometry(0.103, 0.103, 0.035, 9), BRASS, { p: at(0.02), r: along, s });
  b.add(new THREE.ConeGeometry(0.035, 0.1, 6), CARROT, { p: at(0.19), r: along, s });
  b.add(new THREE.CylinderGeometry(0.07, 0.03, 0.14, 7), IRON, { p: at(-0.13), r: along, s });
  b.add(new THREE.BoxGeometry(0.16, 0.014, 0.09), STEEL, { p: at(-0.2), r, s });
  b.add(new THREE.BoxGeometry(0.014, 0.16, 0.09), STEEL, { p: at(-0.2), r, s });
}

/** Snowman soldier facing +Z, feet at y = 0, a bit under 1 unit tall */
function buildSnowTrooper({ coat, helmet, scarf, hat = 'helmet', pack = false, antenna = false, goggles = false, crouch = false }) {
  const root = new THREE.Group();
  const torso = new THREE.Group();
  root.add(torso);
  const drop = crouch ? 0.1 : 0;

  const b = new PropBuilder();
  // Snowy base peeking out from under a winter coat
  b.add(new THREE.SphereGeometry(0.22, 11, 8), SNOW, { p: [0, 0.15, 0], s: [1, 0.8, 1] });
  b.add(new THREE.CylinderGeometry(0.15, 0.225, 0.3 - drop, 11), coat, { p: [0, 0.33 - drop / 2, 0] });
  b.add(new THREE.CylinderGeometry(0.185, 0.19, 0.05, 11), LEATHER, { p: [0, 0.32 - drop / 2, 0] });
  b.add(new THREE.BoxGeometry(0.07, 0.055, 0.03), GOLD, { p: [0, 0.32 - drop / 2, 0.19] });
  b.add(new THREE.SphereGeometry(0.165, 11, 8), coat, { p: [0, 0.48 - drop, 0] });
  for (const y of [0.42, 0.5]) b.add(new THREE.SphereGeometry(0.024, 6, 5), COAL, { p: [0, y - drop, 0.165] });
  b.add(new THREE.TorusGeometry(0.115, 0.045, 6, 12), scarf, { p: [0, 0.61 - drop, 0], r: [HALF_PI, 0, 0] });
  b.add(new THREE.BoxGeometry(0.07, 0.2, 0.03), scarf, { p: [0.1, 0.51 - drop, 0.145], r: [-0.15, 0, 0.2] });
  if (pack) {
    b.add(new THREE.BoxGeometry(0.24, 0.24, 0.13), CANVAS, { p: [0, 0.47 - drop, -0.2] });
    b.add(new THREE.CylinderGeometry(0.055, 0.055, 0.3, 8), LEATHER, { p: [0, 0.62 - drop, -0.2], r: [0, 0, HALF_PI] });
  }
  if (antenna) {
    b.add(new THREE.BoxGeometry(0.24, 0.28, 0.13), IRON, { p: [0, 0.48, -0.21] });
    b.add(new THREE.SphereGeometry(0.03, 6, 5), ICE, { p: [-0.07, 0.56, -0.285] });
    b.add(new THREE.CylinderGeometry(0.01, 0.014, 0.75, 5), COAL, { p: [0.09, 0.95, -0.22] });
    b.add(new THREE.SphereGeometry(0.035, 6, 5), RED, { p: [0.09, 1.33, -0.22] });
  }
  torso.add(b.build());

  const head = new THREE.Group();
  head.position.y = 0.64 - drop;
  torso.add(head);
  const h = new PropBuilder();
  h.add(new THREE.SphereGeometry(0.15, 12, 9), SNOW, { p: [0, 0.1, 0] });
  h.add(new THREE.ConeGeometry(0.032, 0.19, 7), CARROT, { p: [0, 0.095, 0.22], r: [HALF_PI, 0, 0] });
  for (const sx of [-1, 1]) {
    h.add(new THREE.SphereGeometry(0.024, 6, 5), COAL, { p: [sx * 0.055, 0.135, 0.135] });
    h.add(new THREE.BoxGeometry(0.065, 0.016, 0.02), COAL, { p: [sx * 0.058, 0.175, 0.137], r: [0, 0, sx * 0.3] });
    h.add(new THREE.SphereGeometry(0.015, 5, 4), COAL, { p: [sx * 0.045, 0.045, 0.14] });
  }
  h.add(new THREE.SphereGeometry(0.015, 5, 4), COAL, { p: [0, 0.035, 0.145] });
  if (hat === 'helmet') {
    h.add(new THREE.SphereGeometry(0.178, 12, 6, 0, Math.PI * 2, 0, HALF_PI), helmet, { p: [0, 0.15, -0.005], s: [1, 0.85, 1.05] });
    h.add(new THREE.CylinderGeometry(0.18, 0.205, 0.035, 12), helmet, { p: [0, 0.15, 0] });
    h.add(new THREE.TorusGeometry(0.165, 0.018, 5, 10, Math.PI), STEEL, { p: [0, 0.145, -0.005], r: [0, HALF_PI, 0], s: [1.04, 0.95, 1] });
    if (goggles) {
      for (const sx of [-1, 1]) {
        h.add(new THREE.CylinderGeometry(0.047, 0.047, 0.04, 8), BRASS, { p: [sx * 0.055, 0.215, 0.17], r: [HALF_PI - 0.3, 0, 0] });
        h.add(new THREE.CylinderGeometry(0.034, 0.034, 0.045, 8), ICE, { p: [sx * 0.055, 0.217, 0.174], r: [HALF_PI - 0.3, 0, 0] });
      }
    }
  } else {
    // Officer's peaked cap
    h.add(new THREE.CylinderGeometry(0.2, 0.15, 0.1, 12), helmet, { p: [0, 0.27, 0], r: [-0.12, 0, 0] });
    h.add(new THREE.CylinderGeometry(0.155, 0.155, 0.045, 12), RED, { p: [0, 0.215, 0] });
    h.add(new THREE.BoxGeometry(0.2, 0.02, 0.11), COAL, { p: [0, 0.2, 0.17], r: [0.3, 0, 0] });
    h.add(new THREE.OctahedronGeometry(0.04, 0), GOLD, { p: [0, 0.275, 0.175] });
  }
  head.add(h.build());

  const arm = (side) => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.15, 0.5 - drop, 0.03);
    const a = new PropBuilder();
    a.add(new THREE.CylinderGeometry(0.05, 0.042, 0.17, 7), coat, { p: [0, 0, 0.07], r: [HALF_PI, 0, 0] });
    a.add(new THREE.CylinderGeometry(0.02, 0.024, 0.17, 5), STICK, { p: [0, 0, 0.2], r: [HALF_PI, 0, 0] });
    a.add(new THREE.SphereGeometry(0.055, 7, 6), scarf, { p: [0, 0, 0.3] });
    pivot.add(a.build());
    torso.add(pivot);
    return pivot;
  };
  return { root, torso, head, left: arm(-1), right: arm(1) };
}

/** Big friendly yeti facing +Z, about 1.35 units tall */
function buildYeti() {
  const root = new THREE.Group();
  const torso = new THREE.Group();
  root.add(torso);
  const b = new PropBuilder();
  for (const sx of [-1, 1]) {
    b.add(new THREE.CylinderGeometry(0.13, 0.15, 0.24, 8), FUR, { p: [sx * 0.15, 0.14, 0] });
    b.add(new THREE.SphereGeometry(0.15, 8, 5), YETI_SKIN, { p: [sx * 0.15, 0.05, 0.07], s: [0.9, 0.45, 1.3] });
  }
  b.add(new THREE.SphereGeometry(0.34, 12, 9), FUR, { p: [0, 0.52, 0], s: [1, 1.1, 0.85] });
  b.add(new THREE.SphereGeometry(0.2, 9, 7), FUR_SHADE, { p: [0, 0.48, 0.16], s: [1, 1.2, 0.7] });
  // Shaggy tufts
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2;
    b.add(new THREE.ConeGeometry(0.08, 0.2, 5), i % 2 ? FUR : FUR_SHADE, { p: [Math.sin(a) * 0.29, 0.3, Math.cos(a) * 0.24], r: [Math.PI - Math.cos(a) * 0.4, 0, -Math.sin(a) * 0.4] });
  }
  b.add(new THREE.TorusGeometry(0.2, 0.06, 6, 12), RED, { p: [0, 0.85, 0.02], r: [HALF_PI, 0, 0] });
  b.add(new THREE.SphereGeometry(0.06, 7, 6), GOLD, { p: [0, 0.8, 0.24] });
  torso.add(b.build());

  const head = new THREE.Group();
  head.position.y = 0.88;
  torso.add(head);
  const h = new PropBuilder();
  h.add(new THREE.SphereGeometry(0.23, 12, 9), FUR, { p: [0, 0.16, 0], s: [1, 1.05, 0.95] });
  h.add(new THREE.SphereGeometry(0.17, 10, 8), YETI_SKIN, { p: [0, 0.13, 0.1], s: [1, 0.9, 0.8] });
  h.add(new THREE.ConeGeometry(0.1, 0.16, 5), FUR, { p: [0, 0.42, 0], r: [-0.2, 0, 0] });
  h.add(new THREE.BoxGeometry(0.17, 0.035, 0.03), COAL, { p: [0, 0.06, 0.225] });
  for (const sx of [-1, 1]) {
    h.add(new THREE.SphereGeometry(0.045, 8, 6), SNOW, { p: [sx * 0.07, 0.19, 0.2] });
    h.add(new THREE.SphereGeometry(0.023, 6, 5), COAL, { p: [sx * 0.066, 0.19, 0.24] });
    h.add(new THREE.BoxGeometry(0.11, 0.03, 0.05), FUR, { p: [sx * 0.07, 0.25, 0.21], r: [0, 0, sx * 0.2] });
    h.add(new THREE.ConeGeometry(0.022, 0.06, 4), SNOW, { p: [sx * 0.06, 0.085, 0.235] });
    h.add(new THREE.ConeGeometry(0.055, 0.2, 6), STEEL, { p: [sx * 0.2, 0.36, 0], r: [0, 0, sx * -0.55] });
  }
  head.add(h.build());

  const arm = (side) => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.3, 0.68, 0.04);
    const a = new PropBuilder();
    a.add(new THREE.CylinderGeometry(0.1, 0.085, 0.36, 8), FUR, { p: [0, 0, 0.16], r: [HALF_PI, 0, 0] });
    a.add(new THREE.ConeGeometry(0.1, 0.16, 5), FUR_SHADE, { p: [0, -0.07, 0.12], r: [Math.PI, 0, 0] });
    a.add(new THREE.SphereGeometry(0.095, 8, 6), YETI_SKIN, { p: [0, 0, 0.38] });
    pivot.add(a.build());
    torso.add(pivot);
    return pivot;
  };
  return { root, torso, head, left: arm(-1), right: arm(1) };
}

function addWheel(b, x, y, z, radius, rim, hub, width = 0.1) {
  const sideways = [0, 0, HALF_PI];
  b.add(new THREE.TorusGeometry(radius, width * 0.55, 6, 18), rim, { p: [x, y, z], r: [0, HALF_PI, 0], s: [1, 1, 1.2] });
  b.add(new THREE.CylinderGeometry(radius * 0.26, radius * 0.26, width * 1.9, 9), hub, { p: [x, y, z], r: sideways });
  for (let i = 0; i < 4; i++) {
    b.add(new THREE.BoxGeometry(width * 0.5, radius * 1.9, radius * 0.17), rim, { p: [x, y, z], r: [(i / 4) * Math.PI, 0, 0] });
  }
}

/** Six-armed snowflake badge on a surface facing +Z (after rotation r) */
function addSnowflake(b, p, size, color, r = [0, 0, 0]) {
  for (let i = 0; i < 3; i++) {
    b.add(new THREE.BoxGeometry(size * 0.16, size, 0.02), color, { p, r: [r[0], r[1], r[2] + (i / 3) * Math.PI] });
  }
  b.add(new THREE.OctahedronGeometry(size * 0.2, 0), color, { p, r });
}

function addCrate(b, x, z, turn) {
  const c = Math.cos(turn);
  const s = Math.sin(turn);
  const put = (dx, dz) => [x + dx * c + dz * s, z - dx * s + dz * c];
  b.add(new THREE.BoxGeometry(0.46, 0.17, 0.3), CRATE, { p: [x, 0.145, z], r: [0, turn, 0] });
  b.add(new THREE.BoxGeometry(0.4, 0.03, 0.24), CRATE_DARK, { p: [x, 0.225, z], r: [0, turn, 0] });
  const [lx, lz] = put(0, -0.19);
  b.add(new THREE.BoxGeometry(0.46, 0.26, 0.035), CRATE, { p: [lx, 0.33, lz], r: [-0.35, turn, 0] });
  for (const dz of [-0.07, 0.07]) {
    const [bx, bz] = put(0, dz);
    addBomb(b, { p: [bx, 0.28, bz], r: [0, turn + HALF_PI, 0], s: 0.85 });
  }
}

export function buildMortarTeam(tier = 0) {
  const L = LIVERY[tier];
  const root = new THREE.Group();
  const turret = new THREE.Group();
  root.add(turret);

  // ---- Packed snow emplacement (stays still) ----
  const base = new PropBuilder();
  base.add(new THREE.CylinderGeometry(1.0, 1.06, 0.1, 18), tier === 2 ? L.dark : IRON, { p: [0, 0.05, 0] });
  base.add(new THREE.CylinderGeometry(0.93, 1.0, 0.1, 18), SNOW_SHADE, { p: [0, 0.14, 0] });
  if (tier > 0) base.add(new THREE.TorusGeometry(1.01, 0.03, 5, 22), L.trim, { p: [0, 0.1, 0], r: [HALF_PI, 0, 0] });
  // A low wall of snow and stones around the edge
  for (let i = 0; i < 11; i++) {
    const a = (i / 11) * Math.PI * 2 + 0.3;
    const size = 0.1 + ((i * 7) % 4) * 0.022;
    base.add(new THREE.DodecahedronGeometry(size, 0), i % 4 === 0 ? ROCK : SNOW, {
      p: [Math.sin(a) * 0.95, 0.2, Math.cos(a) * 0.95], r: [i, i * 2, 0], s: [1.2, 0.75, 1]
    });
  }
  root.add(base.build());

  turret.position.y = 0.19;
  const m = new PropBuilder();
  const cradle = new THREE.Group();
  const tube = new THREE.Group();
  cradle.add(tube);
  turret.add(cradle);
  const t = new PropBuilder();
  const along = (z, x = 0, y = 0) => ({ p: [x, y, z], r: [HALF_PI, 0, 0] });
  const crew = [];
  let tubeLen;
  let aim;
  const enlist = (person, role, x, z, face, y = 0) => {
    person.root.position.set(x, y, z);
    person.root.rotation.y = face;
    turret.add(person.root);
    crew.push({ ...person, role, phase: crew.length * 1.7 });
    return person;
  };
  const kit = { coat: L.coat, helmet: L.helmet, scarf: L.scarf };
  let bombSize = 1;

  if (tier === 0) {
    // ---- Light mortar: tube, base plate and bipod ----
    tubeLen = 1.12;
    aim = { rest: 1.08, near: 1.2, far: 0.98 };
    cradle.position.set(0, 0.1, -0.3);
    m.add(new THREE.CylinderGeometry(0.27, 0.31, 0.06, 8), L.dark, { p: [0, 0.03, -0.32] });
    m.add(new THREE.SphereGeometry(0.11, 9, 6), L.plate, { p: [0, 0.07, -0.3] });
    for (let i = 0; i < 4; i++) m.add(new THREE.BoxGeometry(0.03, 0.04, 0.5), L.plate, { p: [0, 0.06, -0.32], r: [0, (i / 4) * Math.PI, 0] });
    // Bipod legs, cross brace and feet
    for (const sx of [-1, 1]) {
      m.add(new THREE.CylinderGeometry(0.028, 0.034, 0.86, 7), STEEL, { p: [sx * 0.17, 0.4, 0.27], r: [-0.33, 0, sx * 0.34] });
      m.add(new THREE.CylinderGeometry(0.07, 0.08, 0.035, 8), IRON, { p: [sx * 0.31, 0.02, 0.41] });
    }
    m.add(new THREE.CylinderGeometry(0.018, 0.018, 0.4, 6), STEEL, { p: [0, 0.3, 0.3], r: [0, 0, HALF_PI] });
    m.add(new THREE.CylinderGeometry(0.035, 0.035, 0.34, 8), BRASS, { p: [0, 0.79, 0.13], r: [0, 0, HALF_PI] });

    t.add(new THREE.CylinderGeometry(0.125, 0.14, tubeLen, 14), GUNMETAL, along(tubeLen / 2));
    t.add(new THREE.SphereGeometry(0.14, 10, 7), IRON, { p: [0, 0, 0.02] });
    t.add(new THREE.TorusGeometry(0.135, 0.024, 6, 16), L.trim, { p: [0, 0, tubeLen - 0.02] });
    for (const z of [0.3, 0.72]) t.add(new THREE.CylinderGeometry(0.15, 0.15, 0.07, 14), IRON, along(z));
    t.add(new THREE.CylinderGeometry(0.105, 0.105, 0.012, 12), COAL, along(tubeLen + 0.004));
    // Little brass sight
    t.add(new THREE.CylinderGeometry(0.03, 0.03, 0.16, 7), BRASS, along(0.78, -0.2, 0.02));

    // Bedroll and a pile of bombs
    m.add(new THREE.CylinderGeometry(0.085, 0.085, 0.32, 9), CANVAS, { p: [-0.5, 0.1, 0.55], r: [0, 0.5, HALF_PI] });
    for (const d of [-0.08, 0.08]) m.add(new THREE.CylinderGeometry(0.092, 0.092, 0.03, 9), LEATHER, { p: [-0.5 + d * 0.88, 0.1, 0.55 - d * 0.48], r: [0, 0.5, HALF_PI] });
    addBomb(m, { p: [0.42, 0.11, 0.62], r: [0, 2.2, 0] });
    addBomb(m, { p: [0.6, 0.11, 0.48], r: [0, 2.2, 0] });
    addBomb(m, { p: [0.51, 0.27, 0.55], r: [0, 2.2, 0] });

    enlist(buildSnowTrooper({ ...kit, pack: true, crouch: true }), 'gunner', -0.58, 0.02, 1.35);
    enlist(buildSnowTrooper({ ...kit, pack: true }), 'loader', 0.56, -0.2, -1.3);
  } else if (tier === 1) {
    // ---- Field mortar: wheels, split shield and a long trail ----
    tubeLen = 1.0;
    aim = { rest: 0.86, near: 1.02, far: 0.72 };
    cradle.position.set(0, 0.52, 0);
    for (const sx of [-1, 1]) addWheel(m, sx * 0.5, 0.35, 0.12, 0.32, L.dark, BRASS, 0.12);
    m.add(new THREE.CylinderGeometry(0.05, 0.05, 1.0, 8), IRON, { p: [0, 0.35, 0.12], r: [0, 0, HALF_PI] });
    m.add(new THREE.BoxGeometry(0.62, 0.15, 0.36), L.plate, { p: [0, 0.35, 0.14] });
    m.add(new THREE.BoxGeometry(0.2, 0.13, 1.0), L.plate, { p: [0, 0.2, -0.42], r: [-0.22, 0, 0] });
    m.add(new THREE.BoxGeometry(0.4, 0.09, 0.14), IRON, { p: [0, 0.07, -0.86] });
    for (const sx of [-1, 1]) {
      m.add(new THREE.BoxGeometry(0.07, 0.36, 0.3), L.plate, { p: [sx * 0.22, 0.48, 0] });
      m.add(new THREE.CylinderGeometry(0.075, 0.075, 0.1, 10), BRASS, { p: [sx * 0.25, 0.52, 0], r: [0, 0, HALF_PI] });
      // Shield plate, trimmed and bearing a snowflake
      m.add(new THREE.BoxGeometry(0.36, 0.66, 0.05), L.plate, { p: [sx * 0.37, 0.75, 0.33], r: [-0.3, sx * 0.2, 0] });
      m.add(new THREE.BoxGeometry(0.39, 0.05, 0.075), BRASS, { p: [sx * 0.37, 1.06, 0.235], r: [-0.3, sx * 0.2, 0] });
      addSnowflake(m, [sx * 0.39, 0.78, 0.365], 0.22, SNOW, [-0.3, sx * 0.2, 0]);
      for (const y of [0.52, 0.96]) m.add(new THREE.SphereGeometry(0.025, 5, 4), BRASS, { p: [sx * 0.5, y, 0.42 - (y - 0.52) * 0.3] });
    }

    t.add(new THREE.CylinderGeometry(0.17, 0.2, tubeLen, 16), GUNMETAL, along(tubeLen / 2 - 0.14));
    t.add(new THREE.CylinderGeometry(0.22, 0.2, 0.16, 16), IRON, along(-0.16));
    t.add(new THREE.CylinderGeometry(0.2, 0.2, 0.1, 16), BRASS, along(tubeLen - 0.17));
    t.add(new THREE.CylinderGeometry(0.215, 0.215, 0.06, 16), BRASS, along(0.26));
    t.add(new THREE.CylinderGeometry(0.15, 0.15, 0.012, 14), COAL, along(tubeLen - 0.112));
    for (const sx of [-1, 1]) t.add(new THREE.CylinderGeometry(0.04, 0.04, 0.5, 7), STEEL, along(0.12, sx * 0.16, -0.14));

    addCrate(m, 0.62, 0.58, -0.5);
    bombSize = 1.3;
    enlist(buildSnowTrooper({ ...kit, pack: true }), 'gunner', -0.6, -0.34, 0.9);
    enlist(buildSnowTrooper({ ...kit, pack: true }), 'loader', 0.38, -0.62, -0.6);
    enlist(buildSnowTrooper({ ...kit, antenna: true, goggles: true }), 'spotter', 0.8, -0.1, 0.1);
  } else {
    // ---- Siege mortar: giant barrel between curved armor plates ----
    tubeLen = 1.2;
    aim = { rest: 0.8, near: 0.98, far: 0.66 };
    cradle.position.set(0, 0.74, -0.02);
    for (const sx of [-1, 1]) {
      addWheel(m, sx * 0.64, 0.42, 0.1, 0.38, IRON, GOLD, 0.17);
      // Iron tread blocks
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        m.add(new THREE.BoxGeometry(0.24, 0.05, 0.13), L.dark, { p: [sx * 0.64, 0.42 + Math.cos(a) * 0.46, 0.1 + Math.sin(a) * 0.46], r: [a, 0, 0] });
      }
      // Curved side armor
      for (let i = 0; i < 4; i++) {
        const a = -0.5 + i * 0.5;
        m.add(new THREE.BoxGeometry(0.09, 0.72, 0.34), L.plate, { p: [sx * (0.46 + Math.cos(a) * 0.03), 0.98 + Math.cos(a) * 0.1, 0.02 + Math.sin(a) * 0.42], r: [a * 0.45, 0, 0] });
        m.add(new THREE.BoxGeometry(0.12, 0.06, 0.35), GOLD, { p: [sx * 0.48, 1.345 + Math.cos(a) * 0.1, 0.02 + Math.sin(a) * 0.5], r: [a * 0.45, 0, 0] });
      }
      addSnowflake(m, [sx * 0.55, 1.04, 0.06], 0.32, ICE, [0, HALF_PI, 0]);
      m.add(new THREE.CylinderGeometry(0.12, 0.12, 0.16, 12), GOLD, { p: [sx * 0.4, 0.74, -0.02], r: [0, 0, HALF_PI] });
    }
    // Armored front box with a fringe of icicles and a tow rope
    m.add(new THREE.BoxGeometry(0.84, 0.46, 0.42), L.plate, { p: [0, 0.42, 0.36] });
    m.add(new THREE.BoxGeometry(0.9, 0.06, 0.47), GOLD, { p: [0, 0.66, 0.36] });
    m.add(new THREE.BoxGeometry(0.84, 0.09, 0.06), L.dark, { p: [0, 0.26, 0.58] });
    for (let i = 0; i < 6; i++) {
      m.add(new THREE.ConeGeometry(0.05, 0.22, 5), i % 2 ? ICE : SNOW, { p: [-0.35 + i * 0.14, 0.14, 0.59], r: [Math.PI, 0, 0] });
    }
    for (const x of [-0.24, 0, 0.24]) m.add(new THREE.BoxGeometry(0.13, 0.09, 0.03), x ? GOLD : ICE, { p: [x, 0.48, 0.58] });
    m.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[-0.46, 0.22, 0.56], [-0.3, 0.05, 0.78], [0.3, 0.05, 0.78], [0.46, 0.22, 0.56]].map((v) => new THREE.Vector3(...v))), 10, 0.028, 5), CANVAS);
    m.add(new THREE.BoxGeometry(0.34, 0.2, 0.8), L.dark, { p: [0, 0.22, -0.45] });

    t.add(new THREE.CylinderGeometry(0.27, 0.32, tubeLen, 18), GUNMETAL, along(tubeLen / 2 - 0.26));
    t.add(new THREE.SphereGeometry(0.33, 14, 9), IRON, { p: [0, 0, -0.26] });
    t.add(new THREE.CylinderGeometry(0.325, 0.305, 0.17, 18), GOLD, along(tubeLen - 0.32));
    for (const z of [0.08, 0.38]) t.add(new THREE.CylinderGeometry(0.34, 0.34, 0.09, 18), L.dark, along(z));
    t.add(new THREE.CylinderGeometry(0.325, 0.325, 0.035, 18), ICE, along(0.23));
    t.add(new THREE.CylinderGeometry(0.245, 0.245, 0.012, 16), COAL, along(tubeLen - 0.23));
    for (const sx of [-1, 1]) {
      t.add(new THREE.CylinderGeometry(0.06, 0.06, 0.62, 8), STEEL, along(0.18, sx * 0.24, -0.24));
      t.add(new THREE.CylinderGeometry(0.04, 0.04, 0.7, 8), GOLD, along(0.24, sx * 0.24, -0.24));
    }

    bombSize = 2.1;
    enlist(buildYeti(), 'loader', 0.44, -0.74, -0.45).root.scale.setScalar(1.15);
    enlist(buildSnowTrooper({ ...kit, hat: 'cap' }), 'officer', -0.3, -0.78, 0.25, 0.16);
    enlist(buildSnowTrooper({ ...kit, pack: true }), 'gunner', -0.82, -0.32, 0.95);
    enlist(buildSnowTrooper({ ...kit, antenna: true, goggles: true }), 'spotter', 0.86, -0.2, 0.15);
    m.add(new THREE.CylinderGeometry(0.22, 0.25, 0.16, 10), L.dark, { p: [-0.3, 0.08, -0.78] });
  }
  turret.add(m.build());
  tube.add(t.build());
  cradle.rotation.x = -aim.rest;
  const muzzle = new THREE.Object3D();
  muzzle.position.z = tier === 0 ? tubeLen + 0.1 : tubeLen - (tier === 1 ? 0.02 : 0.12);
  tube.add(muzzle);

  // Things the crew holds
  let crank = null;
  let bomb = null;
  for (const n of crew) {
    if (n.role === 'loader') {
      bomb = new THREE.Group();
      const b = new PropBuilder();
      addBomb(b, { r: [-HALF_PI, 0, 0], s: bombSize });
      bomb.add(b.build());
      // Snowmen hold it up in one mitten; the yeti cradles the giant one across both arms
      if (tier === 2) bomb.position.set(-0.28, 0.2, 0.34);
      else bomb.position.set(0, 0.06 * bombSize, 0.32);
      if (tier === 2) bomb.rotation.z = HALF_PI;
      n.right.add(bomb);
    } else if (n.role === 'gunner') {
      // Brass aiming wheel in front of the gunner's mittens
      crank = new THREE.Group();
      const w = new PropBuilder();
      w.add(new THREE.TorusGeometry(0.1, 0.02, 5, 14), BRASS);
      w.add(new THREE.BoxGeometry(0.19, 0.022, 0.02), GOLD);
      w.add(new THREE.BoxGeometry(0.022, 0.19, 0.02), GOLD);
      w.add(new THREE.CylinderGeometry(0.018, 0.018, 0.18, 6), IRON, { p: [0, 0, 0.09], r: [HALF_PI, 0, 0] });
      crank.add(w.build());
      crank.position.set(0, tier === 0 ? 0.42 : 0.52, 0.36);
      n.root.add(crank);
    } else if (n.role === 'spotter') {
      const g = new PropBuilder();
      for (const sx of [-1, 1]) {
        g.add(new THREE.CylinderGeometry(0.045, 0.035, 0.15, 8), COAL, { p: [sx * 0.055, 0.135, 0.22], r: [HALF_PI, 0, 0] });
        g.add(new THREE.CylinderGeometry(0.036, 0.036, 0.012, 8), ICE, { p: [sx * 0.055, 0.135, 0.3], r: [HALF_PI, 0, 0] });
      }
      g.add(new THREE.BoxGeometry(0.08, 0.04, 0.06), BRASS, { p: [0, 0.145, 0.21] });
      n.head.add(g.build());
    }
  }

  return {
    root,
    turret,
    crewGun: true,
    stillInFastMode: [
      crank,
      ...crew.flatMap((n) => (n.role === 'loader' ? [n.head] : n.role === 'officer' ? [n.head, n.right] : [n.head, n.left, n.right]))
    ].filter(Boolean),
    crewRig: {
      kind: 'mortar',
      turret,
      cradle,
      guns: [{ tube, muzzle }],
      nextGun: 0,
      crew,
      crank,
      bomb,
      cradled: tier === 2,
      aim,
      kick: 0,
      throwBack: 0.12 + tier * 0.05,
      lastRecoil: 0,
      elevation: aim.rest,
      targetElevation: null
    },
    muzzleOffset: new THREE.Vector3(0, 1.4, 0.6)
  };
}

const ease = (x) => {
  const c = Math.max(0, Math.min(1, x));
  return c * c * (3 - 2 * c);
};

export function animateMortarRig(rig, dt, t, recoil) {
  if (recoil > rig.lastRecoil) rig.kick = 1;
  rig.lastRecoil = recoil;
  rig.kick = Math.max(0, rig.kick - dt * 1.35);
  const since = 1 - rig.kick; // 0 right at the shot, 1 once reloaded

  // The tube slams down, then eases back up
  const slam = rig.kick > 0 ? Math.pow(Math.max(0, 1 - since * 2.4), 2) : 0;
  const [gun] = rig.guns;
  gun.tube.position.z = -slam * rig.throwBack;

  const idle = rig.targetElevation === null;
  const goal = idle ? rig.aim.rest + Math.sin(t * 0.6) * 0.07 : rig.targetElevation;
  const climb = (goal - rig.elevation) * Math.min(1, dt * 5);
  rig.elevation += climb;
  rig.cradle.rotation.x = -rig.elevation;
  if (rig.crank) rig.crank.rotation.z += climb * 18 + dt * 0.6;

  // Everyone ducks from the blast
  const duck = rig.kick > 0 ? Math.max(0, 1 - since * 3.2) : 0;

  for (const n of rig.crew) {
    const wob = Math.sin(t * 2 + n.phase);
    n.torso.scale.y = 1 - duck * 0.13 + wob * 0.012;
    n.torso.rotation.x = duck * 0.16;
    n.torso.rotation.z = wob * 0.03;

    if (n.role === 'loader') {
      // Fetch a bomb, heave it up over the muzzle, drop it in
      const empty = rig.kick > 0 && since < 0.3;
      const lift = rig.kick > 0 ? ease((since - 0.3) / 0.4) : 1;
      if (rig.cradled) {
        const up = 0.55 - lift * (0.6 + wob * 0.04);
        n.left.rotation.set(up, 0.1, 0);
        n.right.rotation.set(up, 0, 0);
      } else {
        const up = 0.4 - lift * (1.3 + wob * 0.04);
        n.left.rotation.set(0.1 - lift * 0.35, 0.3, 0);
        n.right.rotation.set(up, 0.6, 0);
        rig.bomb.rotation.x = -up * 0.85; // keep the nose pointing at the sky
      }
      rig.bomb.visible = !empty;
      n.head.rotation.x = -lift * 0.2;
    } else if (n.role === 'gunner') {
      const a = rig.crank.rotation.z;
      n.left.rotation.set(Math.sin(a) * 0.16, 0.32, 0);
      n.right.rotation.set(-Math.sin(a) * 0.16, -0.32, 0);
      n.head.rotation.y = wob * 0.15;
    } else if (n.role === 'spotter') {
      // Binoculars up, sweeping the road
      n.left.rotation.set(-0.8, 0.34, 0);
      n.right.rotation.set(-0.8, -0.34, 0);
      n.torso.rotation.y = idle ? Math.sin(t * 0.5) * 0.5 : Math.sin(t * 1.4) * 0.08;
    } else {
      // Officer: arm up, then a sharp chop to call the shot
      const chop = rig.kick > 0 ? Math.max(0, 1 - since * 2.2) : 0;
      n.left.rotation.set(-1.25 + chop * 1.5 + wob * 0.08, -0.15, 0);
      n.right.rotation.set(0.7, 0.1, 0);
      n.head.rotation.y = idle ? Math.sin(t * 0.8) * 0.45 : 0;
    }
  }
}
