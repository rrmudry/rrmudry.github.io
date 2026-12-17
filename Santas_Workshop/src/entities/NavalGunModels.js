import * as THREE from 'three';
import { PropBuilder, paint } from './BakedMesh.js';

/**
 * Twin naval deck gun for the Nutcracker tower, worked by a nutcracker gun crew.
 * Looks only: damage, range and cost still come from Config.js.
 */
const WHITE = paint(0xfffaf3);
const RED = paint(0xdc2626);
const GOLD = paint(0xfbbf24);
const BRASS = paint(0xd97706);
const BLACK = paint(0x1b2330);
const IRON = paint(0x334155);
const SKIN = paint(0xfcd9a4);
const ROSY = paint(0xf28b82);
const BOOT = paint(0x111827);
const EMBER = paint(0xff8a1f, true);
const LAMP_GREEN = paint(0x4ade80, true);
const LAMP_RED = paint(0xff4d4d, true);

const HALF_PI = Math.PI / 2;
const REST_ELEVATION = 0.5;

// Paint jobs: battleship grey, parade red trim, royal crimson and gold
const LIVERY = [
  { body: paint(0x7f93aa), dark: paint(0x5b6d84), trim: paint(0xa9b8ca), tube: IRON, spring: [paint(0x3b485a), paint(0x9fb0c4)], coat: paint(0x2f6fb5), helmet: paint(0x8fb4d9) },
  { body: paint(0x8496ab), dark: paint(0xa61b2b), trim: GOLD, tube: IRON, spring: [RED, WHITE], coat: paint(0xc81e2f), helmet: paint(0x3f6fa8) },
  { body: paint(0x9f1427), dark: paint(0x6f0d1b), trim: GOLD, tube: paint(0x27303f), spring: [RED, WHITE], coat: paint(0xb3122e), helmet: GOLD }
];

/** A wooden nutcracker sailor. Local +Z is the way they face; feet rest at y = 0 when standing. */
function buildNutcracker({ coat, hat = 'helmet', hatColor = BLACK, beard = WHITE, seated = false, headset = false }) {
  const root = new THREE.Group();
  const torso = new THREE.Group();
  torso.position.y = seated ? 0.04 : 0.3;
  root.add(torso);

  const b = new PropBuilder();
  const hip = -torso.position.y;
  for (const sx of [-0.08, 0.08]) {
    if (seated) {
      b.add(new THREE.BoxGeometry(0.11, 0.11, 0.34), WHITE, { p: [sx * 1.15, 0.03, 0.15] });
      b.add(new THREE.BoxGeometry(0.11, 0.28, 0.11), BOOT, { p: [sx * 1.15, -0.13, 0.31] });
      b.add(new THREE.BoxGeometry(0.12, 0.07, 0.19), BOOT, { p: [sx * 1.15, -0.26, 0.35] });
    } else {
      b.add(new THREE.BoxGeometry(0.12, 0.18, 0.13), WHITE, { p: [sx, hip + 0.22, 0] });
      b.add(new THREE.BoxGeometry(0.13, 0.16, 0.17), BOOT, { p: [sx, hip + 0.08, 0.02] });
    }
  }
  b.add(new THREE.CylinderGeometry(0.155, 0.18, 0.36, 9), coat, { p: [0, 0.18, 0] });
  b.add(new THREE.CylinderGeometry(0.183, 0.183, 0.055, 9), BOOT, { p: [0, 0.07, 0] });
  b.add(new THREE.BoxGeometry(0.07, 0.06, 0.03), GOLD, { p: [0, 0.07, 0.18] });
  for (const y of [0.17, 0.25, 0.32]) {
    b.add(new THREE.BoxGeometry(0.17, 0.018, 0.02), GOLD, { p: [0, y, 0.16] });
  }
  for (const sx of [-1, 1]) {
    b.add(new THREE.CylinderGeometry(0.08, 0.07, 0.045, 8), GOLD, { p: [sx * 0.17, 0.36, 0] });
  }
  torso.add(b.build());

  const head = new THREE.Group();
  head.position.y = 0.38;
  torso.add(head);
  const h = new PropBuilder();
  h.add(new THREE.CylinderGeometry(0.135, 0.135, 0.27, 10), SKIN, { p: [0, 0.135, 0] });
  for (const sx of [-1, 1]) {
    h.add(new THREE.SphereGeometry(0.036, 7, 6), WHITE, { p: [sx * 0.055, 0.19, 0.118] });
    h.add(new THREE.SphereGeometry(0.019, 6, 5), BLACK, { p: [sx * 0.053, 0.19, 0.15] });
    h.add(new THREE.BoxGeometry(0.07, 0.02, 0.025), beard, { p: [sx * 0.055, 0.236, 0.128], r: [0, 0, sx * -0.28] });
    h.add(new THREE.SphereGeometry(0.03, 6, 5), ROSY, { p: [sx * 0.088, 0.135, 0.1] });
    h.add(new THREE.ConeGeometry(0.03, 0.12, 5), beard, { p: [sx * 0.055, 0.112, 0.142], r: [0, 0, sx * 1.35] });
    // Fluffy side hair
    h.add(new THREE.SphereGeometry(0.06, 6, 5), beard, { p: [sx * 0.135, 0.1, -0.03], s: [0.6, 1.5, 1] });
  }
  h.add(new THREE.SphereGeometry(0.13, 8, 6), beard, { p: [0, 0.13, -0.05], s: [1.05, 1, 0.85] });
  h.add(new THREE.ConeGeometry(0.026, 0.07, 5), ROSY, { p: [0, 0.15, 0.155], r: [HALF_PI, 0, 0] });
  h.add(new THREE.BoxGeometry(0.13, 0.034, 0.02), WHITE, { p: [0, 0.082, 0.13] });

  if (hat === 'helmet') {
    h.add(new THREE.SphereGeometry(0.175, 12, 6, 0, Math.PI * 2, 0, HALF_PI), hatColor, { p: [0, 0.235, -0.005], s: [1, 0.95, 1.05] });
    h.add(new THREE.CylinderGeometry(0.178, 0.198, 0.032, 12), hatColor, { p: [0, 0.235, 0.005] });
  } else {
    h.add(new THREE.CylinderGeometry(0.165, 0.14, 0.26, 10), hatColor, { p: [0, 0.39, 0] });
    h.add(new THREE.CylinderGeometry(0.17, 0.17, 0.035, 10), GOLD, { p: [0, 0.515, 0] });
    h.add(new THREE.CylinderGeometry(0.148, 0.148, 0.035, 10), GOLD, { p: [0, 0.275, 0] });
    h.add(new THREE.BoxGeometry(0.22, 0.02, 0.1), BLACK, { p: [0, 0.262, 0.15], r: [0.2, 0, 0] });
    h.add(new THREE.OctahedronGeometry(0.05, 0), GOLD, { p: [0, 0.4, 0.15] });
    h.add(new THREE.SphereGeometry(0.06, 7, 6), RED, { p: [0, 0.57, 0.04], s: [0.8, 1.5, 0.8] });
  }
  if (headset) {
    for (const sx of [-1, 1]) {
      h.add(new THREE.CylinderGeometry(0.075, 0.075, 0.06, 9), BLACK, { p: [sx * 0.165, 0.15, 0], r: [0, 0, HALF_PI] });
      h.add(new THREE.CylinderGeometry(0.045, 0.045, 0.07, 8), RED, { p: [sx * 0.17, 0.15, 0], r: [0, 0, HALF_PI] });
    }
  }
  head.add(h.build());

  // Chattering jaw and beard
  const jaw = new THREE.Group();
  jaw.position.set(0, 0.06, 0.115);
  const j = new PropBuilder();
  j.add(new THREE.BoxGeometry(0.14, 0.035, 0.05), SKIN, { p: [0, -0.008, 0.01] });
  j.add(new THREE.ConeGeometry(0.09, 0.17, 6), beard, { p: [0, -0.1, 0.015], r: [Math.PI, 0, 0], s: [1, 1, 0.6] });
  jaw.add(j.build());
  head.add(jaw);

  const arm = (side) => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.19, 0.31, 0.01);
    const a = new PropBuilder();
    a.add(new THREE.CylinderGeometry(0.05, 0.045, 0.3, 7), coat, { p: [0, 0, 0.14], r: [HALF_PI, 0, 0] });
    a.add(new THREE.CylinderGeometry(0.057, 0.057, 0.05, 7), GOLD, { p: [0, 0, 0.26], r: [HALF_PI, 0, 0] });
    a.add(new THREE.SphereGeometry(0.058, 7, 6), WHITE, { p: [0, 0, 0.32] });
    pivot.add(a.build());
    torso.add(pivot);
    return pivot;
  };

  return { root, torso, head, jaw, left: arm(-1), right: arm(1) };
}

/** One peppermint shell, nose along +Z */
function addShell(b, [x, y, z], scale = 1) {
  const s = scale;
  b.add(new THREE.CylinderGeometry(0.05 * s, 0.05 * s, 0.2 * s, 8), GOLD, { p: [x, y, z], r: [HALF_PI, 0, 0] });
  b.add(new THREE.CylinderGeometry(0.047 * s, 0.047 * s, 0.07 * s, 8), WHITE, { p: [x, y, z + 0.13 * s], r: [HALF_PI, 0, 0] });
  b.add(new THREE.ConeGeometry(0.047 * s, 0.12 * s, 8), RED, { p: [x, y, z + 0.225 * s], r: [HALF_PI, 0, 0] });
}

function addCable(b, points, color = IRON, radius = 0.018) {
  const curve = new THREE.CatmullRomCurve3(points.map((v) => new THREE.Vector3(...v)));
  b.add(new THREE.TubeGeometry(curve, 8, radius, 5), color);
}

export function buildTwinNavalTower(tier = 0) {
  const L = LIVERY[tier];
  const root = new THREE.Group();
  const turret = new THREE.Group();
  root.add(turret);

  // ---- Ribbed deck ring (stays still) ----
  const base = new PropBuilder();
  base.add(new THREE.CylinderGeometry(0.94, 1.04, 0.14, 20), L.body, { p: [0, 0.07, 0] });
  base.add(new THREE.CylinderGeometry(0.88, 0.88, 0.14, 20), L.dark, { p: [0, 0.2, 0] });
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    base.add(new THREE.BoxGeometry(0.05, 0.13, 0.11), L.trim, { p: [Math.sin(a) * 0.91, 0.2, Math.cos(a) * 0.91], r: [0, a, 0] });
  }
  root.add(base.build());

  // ---- Turning mount ----
  turret.position.y = 0.28;
  const m = new PropBuilder();
  m.add(new THREE.CylinderGeometry(0.9, 0.9, 0.06, 20), L.body, { p: [0, 0.03, 0] });
  if (tier > 0) m.add(new THREE.TorusGeometry(0.89, 0.03, 5, 22), GOLD, { p: [0, 0.06, 0], r: [HALF_PI, 0, 0] });

  // Pedestal and the round gearbox on its face
  m.add(new THREE.BoxGeometry(0.62, 0.62, 0.5), L.body, { p: [0, 0.37, 0] });
  m.add(new THREE.CylinderGeometry(0.22, 0.22, 0.07, 14), L.dark, { p: [0, 0.5, 0.27], r: [HALF_PI, 0, 0] });
  m.add(new THREE.CylinderGeometry(0.1, 0.1, 0.1, 10), L.trim, { p: [0, 0.5, 0.29], r: [HALF_PI, 0, 0] });
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    m.add(new THREE.BoxGeometry(0.032, 0.032, 0.03), L.trim, { p: [Math.sin(a) * 0.175, 0.5 + Math.cos(a) * 0.175, 0.31] });
  }
  for (const sx of [-1, 1]) {
    // Cheeks that hold the guns
    m.add(new THREE.BoxGeometry(0.1, 0.46, 0.4), L.body, { p: [sx * 0.39, 0.82, 0] });
    m.add(new THREE.CylinderGeometry(0.13, 0.13, 0.13, 12), L.trim, { p: [sx * 0.4, 0.95, 0], r: [0, 0, HALF_PI] });
    // Side arm, seat and foot pedals
    m.add(new THREE.BoxGeometry(0.42, 0.08, 0.12), L.dark, { p: [sx * 0.52, 0.36, -0.2] });
    m.add(new THREE.CylinderGeometry(0.14, 0.12, 0.06, 10), L.dark, { p: [sx * 0.72, 0.42, -0.22] });
    m.add(new THREE.BoxGeometry(0.22, 0.2, 0.04), L.dark, { p: [sx * 0.72, 0.53, -0.38], r: [-0.15, 0, 0] });
    m.add(new THREE.CylinderGeometry(0.03, 0.03, 0.4, 6), L.body, { p: [sx * 0.72, 0.22, -0.22] });
    for (const f of [-0.09, 0.09]) {
      m.add(new THREE.CylinderGeometry(0.07, 0.07, 0.025, 9), L.trim, { p: [sx * 0.72 + f, 0.17, 0.2], r: [HALF_PI - 0.5, 0, 0] });
    }
    m.add(new THREE.CylinderGeometry(0.022, 0.022, 0.3, 5), L.body, { p: [sx * 0.6, 0.15, 0.17], r: [0, 0, HALF_PI] });
    // White vents
    m.add(new THREE.CapsuleGeometry(0.05, 0.05, 3, 8), WHITE, { p: [sx * 0.13, 0.15, 0.28] });
  }
  // Motor, junction box and the cables between them
  m.add(new THREE.BoxGeometry(0.28, 0.24, 0.24), L.dark, { p: [-0.42, 0.2, 0.34] });
  m.add(new THREE.SphereGeometry(0.1, 10, 7), L.trim, { p: [-0.4, 0.2, 0.46], s: [1, 1, 0.6] });
  m.add(new THREE.BoxGeometry(0.28, 0.28, 0.2), L.dark, { p: [0.42, 0.22, 0.34] });
  m.add(new THREE.BoxGeometry(0.22, 0.22, 0.02), L.body, { p: [0.42, 0.22, 0.445] });
  addCable(m, [[-0.36, 0.3, 0.44], [-0.2, 0.4, 0.4], [-0.1, 0.3, 0.36], [0.02, 0.18, 0.38]]);
  addCable(m, [[-0.34, 0.14, 0.46], [-0.16, 0.08, 0.44], [0.1, 0.1, 0.42], [0.32, 0.12, 0.42]]);
  addCable(m, [[0.34, 0.34, 0.42], [0.26, 0.52, 0.36], [0.3, 0.7, 0.26], [0.36, 0.84, 0.18]]);
  addCable(m, [[0, 0.4, 0.34], [0.1, 0.3, 0.4], [0.24, 0.28, 0.42]], RED);
  // Control lamps
  m.add(new THREE.BoxGeometry(0.1, 0.16, 0.07), L.dark, { p: [-0.68, 0.16, 0.5] });
  m.add(new THREE.SphereGeometry(0.028, 6, 5), LAMP_GREEN, { p: [-0.68, 0.2, 0.54] });
  m.add(new THREE.SphereGeometry(0.028, 6, 5), LAMP_RED, { p: [-0.68, 0.12, 0.54] });

  if (tier > 0) {
    // Captain's step and back rail
    m.add(new THREE.CylinderGeometry(0.2, 0.24, 0.3, 10), L.dark, { p: [0, 0.2, -0.74] });
    m.add(new THREE.CylinderGeometry(0.23, 0.23, 0.04, 10), GOLD, { p: [0, 0.36, -0.74] });
    const rail = [];
    for (let i = 0; i <= 6; i++) {
      const a = Math.PI + (i / 6 - 0.5) * 2.2;
      rail.push([Math.sin(a) * 0.97, 0.62, Math.cos(a) * 0.97]);
      if (i % 2 === 0) m.add(new THREE.CylinderGeometry(0.02, 0.02, 0.6, 5), L.trim, { p: [Math.sin(a) * 0.93, 0.32, Math.cos(a) * 0.93] });
    }
    m.caneRod(rail, 0.032, 0.15);
    // Wreath on the gearbox
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      m.add(new THREE.IcosahedronGeometry(0.055, 0), i % 2 ? paint(0x15803d) : paint(0x1f9d4d), { p: [Math.sin(a) * 0.24, 0.5 + Math.cos(a) * 0.24, 0.32] });
    }
    m.add(new THREE.OctahedronGeometry(0.06, 0), RED, { p: [0, 0.74, 0.36], s: [1.5, 0.8, 0.8] });
  }
  if (tier === 2) {
    // Yule-fire furnace glow and a ready rack of shells
    m.add(new THREE.BoxGeometry(0.16, 0.06, 0.02), EMBER, { p: [0, 0.22, 0.26] });
    for (const sx of [-1, 1]) {
      m.add(new THREE.BoxGeometry(0.06, 0.12, 0.2), EMBER, { p: [sx * 0.43, 0.72, 0] });
      for (let i = 0; i < 2; i++) addShell(m, [sx * 0.75, 0.13 + i * 0.11, -0.52], 1);
    }
  }
  turret.add(m.build());

  // ---- Elevating guns ----
  const cradle = new THREE.Group();
  cradle.position.set(0, 0.95, 0);
  cradle.rotation.x = -REST_ELEVATION;
  turret.add(cradle);

  const c = new PropBuilder();
  const gunX = 0.17;
  const bore = 1 + tier * 0.1;
  for (const sx of [-1, 1]) {
    const x = sx * gunX;
    c.add(new THREE.BoxGeometry(0.26, 0.27, 0.56), L.body, { p: [x, 0, -0.14] });
    c.add(new THREE.BoxGeometry(0.2, 0.16, 0.2), L.dark, { p: [x, -0.03, -0.46] });
    c.add(new THREE.CylinderGeometry(0.145, 0.145, 0.07, 14), L.trim, { p: [x, 0.02, 0.16], r: [HALF_PI, 0, 0] });
    // Open loading tray with peppermint shells waiting
    c.add(new THREE.BoxGeometry(0.17, 0.12, 0.22), L.dark, { p: [x, 0.18, -0.24] });
    for (let i = 0; i < 2 + (tier > 1 ? 1 : 0); i++) addShell(c, [x, 0.27 + i * 0.1, -0.26], 0.95);

    // Ring sight on a bent arm, level with the seated gunner's eyes
    addCable(c, [[sx * 0.3, 0.06, 0.1], [sx * 0.42, 0.14, 0.2], [sx * 0.56, 0.12, 0.26], [sx * 0.72, 0.1, 0.26]], L.trim, 0.024);
    const sy = 0.27;
    c.add(new THREE.TorusGeometry(0.15, 0.014, 5, 16), BLACK, { p: [sx * 0.72, sy, 0.26] });
    c.add(new THREE.TorusGeometry(0.075, 0.01, 4, 12), BLACK, { p: [sx * 0.72, sy, 0.26] });
    for (let k = 0; k < 3; k++) {
      c.add(new THREE.BoxGeometry(0.012, 0.3, 0.012), BLACK, { p: [sx * 0.72, sy, 0.26], r: [0, 0, (k / 3) * Math.PI] });
    }
  }
  cradle.add(c.build());

  const tubeLen = 0.98 + tier * 0.12;
  const springLen = 0.34;
  const guns = [-1, 1].map((sx) => {
    // Springs squash as the tube slides back
    const spring = new THREE.Group();
    spring.position.set(sx * gunX, 0.02, 0.19);
    const s = new PropBuilder();
    s.add(new THREE.CylinderGeometry(0.085, 0.085, springLen, 8), BLACK, { p: [0, 0, springLen / 2], r: [HALF_PI, 0, 0] });
    for (let i = 0; i < 7; i++) {
      s.add(new THREE.TorusGeometry(0.108, 0.026, 5, 12), L.spring[i % 2], { p: [0, 0, 0.025 + i * (springLen / 7)] });
    }
    spring.add(s.build());
    cradle.add(spring);

    const tube = new THREE.Group();
    tube.position.set(sx * gunX, 0.02, 0.19 + springLen);
    const t = new PropBuilder();
    const along = (z) => ({ p: [0, 0, z], r: [HALF_PI, 0, 0] });
    t.add(new THREE.CylinderGeometry(0.13, 0.13, 0.06, 12), L.trim, along(0.02));
    t.add(new THREE.CylinderGeometry(0.062 * bore, 0.092 * bore, tubeLen, 12), L.tube, along(tubeLen / 2));
    if (tier > 0) {
      for (const f of [0.3, 0.62]) t.add(new THREE.CylinderGeometry(0.088 * bore, 0.092 * bore, 0.05, 12), GOLD, along(tubeLen * f));
    }
    // Flared flash cone
    t.add(new THREE.CylinderGeometry(0.115 * bore, 0.064 * bore, 0.22, 12), tier === 2 ? GOLD : BLACK, along(tubeLen + 0.08));
    t.add(new THREE.TorusGeometry(0.112 * bore, 0.018, 5, 14), tier === 0 ? L.trim : RED, { p: [0, 0, tubeLen + 0.19] });
    t.add(new THREE.CircleGeometry(0.1 * bore, 12), tier === 2 ? EMBER : BOOT, { p: [0, 0, tubeLen + 0.194] });
    tube.add(t.build());
    const muzzle = new THREE.Object3D();
    muzzle.position.z = tubeLen + 0.26;
    tube.add(muzzle);
    cradle.add(tube);
    return { spring, tube, muzzle, baseZ: tube.position.z, kick: 0 };
  });

  // ---- Crew: 2 gunners, then a captain, then 2 loaders ----
  const crew = [];
  const wheels = [];
  for (const sx of [-1, 1]) {
    const n = buildNutcracker({ coat: L.coat, hat: 'helmet', hatColor: L.helmet, seated: true, beard: sx < 0 ? WHITE : paint(0x7c4a21) });
    n.root.position.set(sx * 0.72, 0.44, -0.22);
    turret.add(n.root);
    crew.push({ ...n, role: 'gunner', side: sx });

    const wheel = new THREE.Group();
    wheel.position.set(sx * 0.72, 0.7, 0.16);
    const w = new PropBuilder();
    w.add(new THREE.TorusGeometry(0.105, 0.022, 5, 14), BRASS, { r: [0, HALF_PI, 0] });
    w.add(new THREE.BoxGeometry(0.02, 0.2, 0.025), GOLD);
    w.add(new THREE.BoxGeometry(0.02, 0.025, 0.2), GOLD);
    w.add(new THREE.CylinderGeometry(0.02, 0.02, 0.4, 5), BLACK, { r: [0, 0, HALF_PI] });
    wheel.add(w.build());
    turret.add(wheel);
    wheels.push(wheel);
  }
  if (tier > 0) {
    const n = buildNutcracker({ coat: L.coat, hat: 'shako', hatColor: tier === 2 ? GOLD : BLACK, headset: true });
    n.root.position.set(0, 0.38, -0.74);
    // Microphone in the right glove
    const mic = new PropBuilder();
    mic.add(new THREE.CylinderGeometry(0.035, 0.045, 0.1, 8), BLACK, { p: [0, 0.05, 0.33] });
    mic.add(new THREE.SphereGeometry(0.045, 7, 6), GOLD, { p: [0, 0.11, 0.33] });
    n.right.add(mic.build());
    turret.add(n.root);
    crew.push({ ...n, role: 'captain', side: 1 });
  }
  if (tier === 2) {
    for (const sx of [-1, 1]) {
      const n = buildNutcracker({ coat: L.coat, hat: 'shako', hatColor: BLACK, beard: sx < 0 ? paint(0xd9772b) : WHITE });
      n.root.position.set(sx * 0.36, 0.06, -0.62);
      const shell = new THREE.Group();
      const sb = new PropBuilder();
      addShell(sb, [0, 0, 0], 1.25);
      shell.add(sb.build());
      shell.position.set(sx * -0.19, 0.03, 0.38);
      n[sx < 0 ? 'left' : 'right'].add(shell);
      turret.add(n.root);
      crew.push({ ...n, role: 'loader', side: sx, gun: sx < 0 ? 0 : 1, shell });
    }
  }

  return {
    root,
    turret,
    crewGun: true,
    stillInFastMode: [
      ...wheels,
      ...guns.map((g) => g.spring),
      ...crew.flatMap((n) => [n.head, n.jaw, n.right, n.shell, n.role === 'captain' ? null : n.left])
    ],
    crewRig: {
      kind: 'naval',
      turret,
      cradle,
      guns,
      crew,
      wheels,
      nextGun: 0,
      lastRecoil: 0,
      lastYaw: 0,
      elevation: REST_ELEVATION,
      targetElevation: null,
      aim: { near: 0.3, far: 0.3, air: 0.75 }
    },
    muzzleOffset: new THREE.Vector3(0, 1.9, 1.5)
  };
}

/** World position of the barrel that fires next */
export function getCrewGunMuzzle(parts) {
  const rig = parts.crewRig;
  return rig.guns[rig.nextGun].muzzle.getWorldPosition(new THREE.Vector3());
}

export function animateNavalRig(rig, dt, t, recoil) {
  // A jump in recoil means a shot just left: kick that barrel, then hand over to the other one
  if (recoil > rig.lastRecoil) {
    rig.guns[rig.nextGun].kick = 1;
    rig.nextGun = 1 - rig.nextGun;
  }
  rig.lastRecoil = recoil;

  for (const g of rig.guns) {
    g.kick = Math.max(0, g.kick - dt * 2.4);
    // Snap back, then slide home on the spring
    const slide = 0.24 * g.kick * g.kick;
    g.tube.position.z = g.baseZ - slide;
    g.spring.scale.z = 1 - slide / 0.34;
  }
  const blast = Math.max(rig.guns[0].kick, rig.guns[1].kick);

  const idle = rig.targetElevation === null;
  const goal = idle ? REST_ELEVATION + Math.sin(t * 0.7) * 0.16 : rig.targetElevation;
  const climb = (goal - rig.elevation) * Math.min(1, dt * 5);
  rig.elevation += climb;
  rig.cradle.rotation.x = -rig.elevation - blast * blast * 0.05;

  // The handwheels really do follow the aiming: one for turning, one for raising
  let yawStep = rig.turret.rotation.y - rig.lastYaw;
  if (Math.abs(yawStep) > 1) yawStep = 0;
  rig.lastYaw = rig.turret.rotation.y;
  rig.wheels[0].rotation.x += yawStep * 9 + dt * 0.5;
  rig.wheels[1].rotation.x += climb * 16 + dt * 0.5;

  for (let i = 0; i < rig.crew.length; i++) {
    const n = rig.crew[i];
    const wob = Math.sin(t * 2.1 + i * 1.7);
    n.torso.rotation.x = -0.14 * blast + wob * 0.025;
    n.jaw.position.y = 0.06 - Math.abs(Math.sin(t * 30 + i)) * 0.035 * blast;

    if (n.role === 'gunner') {
      const a = rig.wheels[i].rotation.x;
      n.left.rotation.set(0.1 + Math.sin(a) * 0.2, 0.3, 0);
      n.right.rotation.set(0.1 - Math.sin(a) * 0.2, -0.3, 0);
      n.head.rotation.x = -rig.elevation * 0.35;
      n.head.rotation.y = idle ? Math.sin(t * 0.9 + i * 2) * 0.35 : 0;
    } else if (n.role === 'captain') {
      // Shouting orders into the microphone and pointing at the enemy
      const shout = Math.max(blast, Math.sin(t * 1.3) > 0.1 ? 0.8 : 0);
      n.jaw.position.y = 0.06 - Math.abs(Math.sin(t * 11)) * 0.05 * shout;
      n.right.rotation.set(-0.75, -0.62, 0);
      n.left.rotation.set(idle ? 0.9 + wob * 0.15 : -0.35 + Math.sin(t * 7) * 0.12, idle ? -0.3 : -0.1, 0);
      n.head.rotation.y = idle ? Math.sin(t * 0.8) * 0.5 : Math.sin(t * 5) * 0.08;
      n.head.rotation.x = -0.12 * shout;
    } else {
      // Loaders: shove a fresh shell in right after their barrel fires, then fetch another
      const k = rig.guns[n.gun].kick;
      const push = k > 0 ? Math.sin(Math.min(1, (1 - k) * 1.5) * Math.PI) : 0;
      const up = -0.35 - push * 0.55;
      // Outside arm reaches inward so it clears the seated gunner
      n.left.rotation.set(up, n.side < 0 ? 0.6 : 0.05, 0);
      n.right.rotation.set(up, n.side > 0 ? -0.6 : -0.05, 0);
      n.torso.rotation.x += push * 0.28;
      n.shell.visible = k === 0 || k > 0.55;
      n.head.rotation.y = n.side * -0.25 + wob * 0.08;
    }
  }
}
