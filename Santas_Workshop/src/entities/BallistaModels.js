import * as THREE from 'three';
import { PropBuilder, paint } from './BakedMesh.js';
import { buildElf } from './ElfModels.js';

/**
 * Elf crews for the Candy Cane tower.
 * Level 1 is a candy-cane crossbow, level 2 a stacked pair of them, level 3 a candy Gatling gun.
 * Looks only: damage, range and cost still come from Config.js.
 */
const RED = paint(0xdc2626);
const WHITE = paint(0xfff7f7);
const WOOD = paint(0x8a5a33);
const DARK_WOOD = paint(0x5c3419);
const IRON = paint(0x334155);
const STEEL = paint(0x94a3b8);
const BRASS = paint(0xd97706);
const GOLD = paint(0xfbbf24);
const GREEN = paint(0x15803d);
const COAL = paint(0x1b2330);
const ROPE = paint(0xf1e3c6);
const GLOW = paint(0xfef08a, true);

const GLASS = new THREE.MeshLambertMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.3, depthWrite: false });
GLASS.userData.shared = true;

const HALF_PI = Math.PI / 2;
const ALONG_Z = [HALF_PI, 0, 0];
const ALONG_X = [0, 0, HALF_PI];

// Crossbow measurements, shared by the model and its animation
const BOW = { pivotX: 0.07, z: 0.6, tip: 0.68, drawn: -0.2, loose: 0.56, flex: 0.3 };
const BELT_PITCH = Math.PI / 8;

/** Flat red-and-white peppermint, its round faces along Y before `r` is applied */
function addPeppermint(b, radius, height, { p = [0, 0, 0], r = [0, 0, 0], slices = 12 } = {}) {
  const step = (Math.PI * 2) / slices;
  for (let i = 0; i < slices; i++) {
    b.add(new THREE.CylinderGeometry(radius, radius, height, 2, 1, false, i * step, step), i % 2 ? RED : WHITE, { p, r });
  }
}

/** One crossbow: fixed stock, two bendy candy cane arms, a string and a candy bolt */
function buildCrossbow(fancy) {
  const root = new THREE.Group();
  const trim = fancy ? GOLD : BRASS;
  const b = new PropBuilder();
  b.add(new THREE.BoxGeometry(0.17, 0.13, 1.2), fancy ? RED : WOOD, { p: [0, 0, 0.14] });
  for (const sx of [-1, 1]) b.add(new THREE.BoxGeometry(0.045, 0.04, 1.14), fancy ? GOLD : DARK_WOOD, { p: [sx * 0.063, 0.08, 0.15] });
  for (const z of [-0.36, 0.3]) b.add(new THREE.BoxGeometry(0.2, 0.15, 0.07), trim, { p: [0, 0, z] });
  b.add(new THREE.BoxGeometry(0.3, 0.17, 0.12), trim, { p: [0, 0.01, BOW.z] });
  root.add(b.build());

  const arms = [-1, 1].map((side) => {
    const arm = new THREE.Group();
    arm.position.set(side * BOW.pivotX, 0.06, BOW.z);
    const a = new PropBuilder();
    a.caneRod([[0, 0, 0], [side * 0.28, 0, 0.04], [side * 0.56, 0, 0.0], [side * 0.74, 0, 0.01], [side * 0.83, 0, 0.1], [side * 0.78, 0, 0.2], [side * 0.68, 0, 0.2]], 0.058, 0.085);
    a.add(new THREE.CylinderGeometry(0.068, 0.068, 0.05, 8), trim, { p: [side * BOW.tip, 0, 0], r: ALONG_X });
    arm.add(a.build());
    root.add(arm);
    return arm;
  });

  // The string is a V one unit wide and deep, stretched to fit every frame
  const string = new THREE.Group();
  string.position.y = 0.11;
  const s = new PropBuilder();
  for (const side of [-1, 1]) {
    s.add(new THREE.CylinderGeometry(0.016, 0.016, Math.SQRT2, 5), ROPE, { p: [side * 0.5, 0, 0.5], r: [HALF_PI, 0, -side * Math.PI / 4] });
  }
  string.add(s.build({ shadow: false }));
  root.add(string);

  // Sharpened candy cane with holly-leaf feathers
  const bolt = new THREE.Group();
  bolt.position.y = 0.12;
  const c = new PropBuilder();
  c.caneRod([[0, 0, 0.02], [0, 0, 0.42], [0, 0, 0.84]], 0.04, 0.085);
  c.add(new THREE.ConeGeometry(0.052, 0.17, 7), WHITE, { p: [0, 0, 0.92], r: ALONG_Z });
  for (const sx of [-1, 1]) c.add(new THREE.BoxGeometry(0.1, 0.015, 0.16), GREEN, { p: [sx * 0.05, 0.02, 0.1], r: [0, sx * 0.4, 0] });
  bolt.add(c.build());
  root.add(bolt);

  const muzzle = new THREE.Object3D();
  muzzle.position.set(0, 0.12, 0.85);
  root.add(muzzle);
  return { root, gun: { muzzle, kick: 0, arms, string, bolt } };
}

function buildCrank(trim = BRASS) {
  const crank = new THREE.Group();
  const w = new PropBuilder();
  w.add(new THREE.TorusGeometry(0.12, 0.024, 5, 14), trim, { r: [0, HALF_PI, 0] });
  w.add(new THREE.BoxGeometry(0.025, 0.23, 0.03), GOLD);
  w.add(new THREE.BoxGeometry(0.025, 0.03, 0.23), GOLD);
  w.add(new THREE.CylinderGeometry(0.02, 0.02, 0.22, 6), IRON, { r: ALONG_X });
  crank.add(w.build());
  return crank;
}

/** Small candy cane standing up, hook at the top */
function addCane(b, [x, y, z], height, turn = 0, lean = 0) {
  const c = Math.cos(turn);
  const s = Math.sin(turn);
  b.caneRod([[0, 0], [lean * 0.5, height * 0.5], [lean, height * 0.85], [lean + 0.045, height], [lean + 0.11, height * 0.97], [lean + 0.125, height * 0.86]]
    .map(([d, up]) => [x + d * c, y + up, z - d * s]), 0.028, 0.07);
}

export function buildCandyBallista(tier = 0) {
  const root = new THREE.Group();
  const turret = new THREE.Group();
  root.add(turret);

  // ---- Peppermint turntable (stays still) ----
  const base = new PropBuilder();
  base.add(new THREE.CylinderGeometry(0.98, 1.04, 0.12, 18), [WOOD, STEEL, GOLD][tier], { p: [0, 0.06, 0] });
  addPeppermint(base, 0.93, 0.12, { p: [0, 0.16, 0] });
  if (tier > 0) base.add(new THREE.TorusGeometry(0.94, 0.035, 5, 24), GOLD, { p: [0, 0.215, 0], r: ALONG_Z });
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + 0.26;
    base.add(new THREE.SphereGeometry(0.065, 7, 6), tier === 2 ? RED : i % 2 ? GREEN : RED, { p: [Math.sin(a) * 1.0, 0.12, Math.cos(a) * 1.0] });
  }
  root.add(base.build());

  turret.position.y = 0.22;
  const m = new PropBuilder(); // turns with the gun
  const cradle = new THREE.Group(); // tips up and down
  turret.add(cradle);
  const guns = [];
  const crew = [];
  const enlist = (look, role, x, z, face, y = 0, size = 1) => {
    const elf = buildElf(look);
    elf.root.position.set(x, y, z);
    elf.root.rotation.y = face;
    elf.root.scale.setScalar(size);
    turret.add(elf.root);
    crew.push({ role, torso: elf.torso, head: elf.head, left: elf.leftArm, right: elf.rightArm, phase: crew.length * 1.9 });
    return elf;
  };
  let crank = null;
  let drum = null;
  let spinner = null;
  let belt = null;
  const wrappers = [];

  if (tier < 2) {
    const trim = tier ? GOLD : BRASS;
    const pivotY = tier ? 0.62 : 0.66;
    cradle.position.set(0, pivotY, 0.1);
    // Stand: post, two splayed feet and a fork holding the crossbow
    m.add(new THREE.CylinderGeometry(0.08, 0.12, pivotY - 0.12, 8), tier ? RED : WOOD, { p: [0, (pivotY - 0.12) / 2, 0.1] });
    for (const sx of [-1, 1]) {
      m.add(new THREE.BoxGeometry(0.09, 0.5, 0.09), tier ? GOLD : DARK_WOOD, { p: [sx * 0.17, 0.2, 0.2], r: [-0.35, 0, sx * 0.5] });
      m.add(new THREE.BoxGeometry(0.05, tier ? 0.62 : 0.26, 0.15), trim, { p: [sx * 0.13, pivotY + (tier ? 0.14 : -0.04), 0.1] });
      m.add(new THREE.SphereGeometry(0.05, 7, 6), trim, { p: [sx * 0.16, pivotY, 0.1] });
    }
    m.add(new THREE.BoxGeometry(0.31, 0.06, 0.16), trim, { p: [0, pivotY - 0.15, 0.1] });
    // Bracket reaching back to the winding wheel
    m.add(new THREE.BoxGeometry(0.07, 0.07, 0.5), trim, { p: [0.13, 0.36, -0.14] });

    const bows = tier ? [-0.02, 0.34] : [0];
    for (const y of bows) {
      const bow = buildCrossbow(tier > 0);
      bow.root.position.y = y;
      if (tier) bow.root.scale.setScalar(0.9);
      cradle.add(bow.root);
      guns.push(bow.gun);
    }

    crank = buildCrank(trim);
    crank.position.set(0.2, 0.36, -0.36);
    turret.add(crank);

    if (tier === 0) {
      enlist({ tunic: 0x15803d, hat: 0xdc2626 }, 'winder', 0, -0.68, 0);
      // Spare bolts in a little barrel
      m.add(new THREE.CylinderGeometry(0.15, 0.13, 0.28, 10), WOOD, { p: [-0.6, 0.14, -0.3] });
      for (const y of [0.06, 0.22]) m.add(new THREE.CylinderGeometry(0.155, 0.15, 0.035, 10), IRON, { p: [-0.6, y, -0.3] });
      addCane(m, [-0.65, 0.1, -0.33], 0.5, 2.4, 0.05);
      addCane(m, [-0.56, 0.1, -0.32], 0.46, 0.3, 0.05);
      addCane(m, [-0.6, 0.1, -0.24], 0.52, 4.5, 0.05);
    } else {
      // Peppermint drum feeding both bows from the side
      drum = new THREE.Group();
      drum.position.set(-0.3, 0.17, -0.08);
      const d = new PropBuilder();
      addPeppermint(d, 0.27, 0.17, { r: ALONG_X, slices: 10 });
      d.add(new THREE.TorusGeometry(0.27, 0.035, 5, 18), GOLD, { p: [-0.07, 0, 0], r: [0, HALF_PI, 0] });
      d.add(new THREE.SphereGeometry(0.075, 8, 6), GOLD, { p: [-0.09, 0, 0] });
      drum.add(d.build());
      cradle.add(drum);
      const post = new PropBuilder();
      post.add(new THREE.BoxGeometry(0.07, 0.36, 0.12), GOLD, { p: [0, 0.17, -0.22] });
      cradle.add(post.build());

      enlist({ tunic: 0x991b1b, hat: 0xdc2626, goggles: true }, 'winder', 0.04, -0.68, 0);
      const loader = enlist({ tunic: 0x15803d, hat: 0x15803d, beard: true }, 'loader', -0.72, -0.28, 0.95);
      const armful = new PropBuilder();
      for (let i = 0; i < 4; i++) addCane(armful, [-0.13 + i * 0.07, 0.2 + (i % 2) * 0.04, 0.3 + (i % 2) * 0.05], 0.42, i, 0.03);
      loader.torso.add(armful.build());
      // Crate of refills
      m.add(new THREE.BoxGeometry(0.34, 0.2, 0.26), WOOD, { p: [0.64, 0.1, -0.22], r: [0, 0.4, 0] });
      for (let i = 0; i < 3; i++) addCane(m, [0.55 + i * 0.08, 0.12, -0.18 - i * 0.04], 0.36, i * 2, 0.04);
    }
  } else {
    // ---- Royal Candy Gatling ----
    const pivotY = 0.76;
    cradle.position.set(0, pivotY, 0.08);
    m.add(new THREE.CylinderGeometry(0.11, 0.2, 0.46, 10), RED, { p: [0, 0.23, 0.08] });
    m.add(new THREE.CylinderGeometry(0.21, 0.24, 0.07, 12), GOLD, { p: [0, 0.035, 0.08] });
    m.add(new THREE.BoxGeometry(0.62, 0.07, 0.2), GOLD, { p: [0, 0.47, 0.08] });
    for (const sx of [-1, 1]) {
      m.add(new THREE.BoxGeometry(0.06, 0.36, 0.18), GOLD, { p: [sx * 0.29, 0.64, 0.08] });
      m.add(new THREE.SphereGeometry(0.065, 8, 6), RED, { p: [sx * 0.31, pivotY, 0.08] });
    }

    const h = new PropBuilder();
    const along = (z) => ({ p: [0, 0, z], r: ALONG_Z });
    h.add(new THREE.CylinderGeometry(0.25, 0.25, 0.42, 14), RED, along(-0.04));
    for (const z of [-0.24, 0.17]) h.add(new THREE.CylinderGeometry(0.275, 0.275, 0.06, 14), GOLD, along(z));
    h.add(new THREE.CylinderGeometry(0.2, 0.1, 0.1, 12), GOLD, along(-0.31));
    // Spade grips
    for (const sx of [-1, 1]) {
      h.add(new THREE.CylinderGeometry(0.022, 0.022, 0.18, 6), STEEL, { p: [sx * 0.15, -0.04, -0.36], r: ALONG_Z });
      h.add(new THREE.CylinderGeometry(0.032, 0.032, 0.17, 7), COAL, { p: [sx * 0.15, -0.04, -0.45] });
    }
    // Crown on top
    h.add(new THREE.CylinderGeometry(0.17, 0.14, 0.09, 12), GOLD, { p: [0, 0.3, -0.03] });
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      h.add(new THREE.ConeGeometry(0.05, 0.14, 5), GOLD, { p: [Math.sin(a) * 0.14, 0.4, -0.03 + Math.cos(a) * 0.14] });
      h.add(new THREE.SphereGeometry(0.031, 6, 5), i % 2 ? RED : GLOW, { p: [Math.sin(a) * 0.145, 0.48, -0.03 + Math.cos(a) * 0.145] });
    }
    cradle.add(h.build());

    // Six candy-striped barrels that spin together
    spinner = new THREE.Group();
    const s = new PropBuilder();
    const len = 0.92;
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const x = Math.sin(a) * 0.145;
      const y = Math.cos(a) * 0.145;
      s.caneRod([[x, y, 0.18], [x, y, 0.18 + len / 2], [x, y, 0.18 + len]], 0.056, 0.12);
      s.add(new THREE.CylinderGeometry(0.036, 0.036, 0.02, 7), COAL, { p: [x, y, 0.18 + len + 0.01], r: ALONG_Z });
    }
    s.add(new THREE.CylinderGeometry(0.06, 0.06, len - 0.06, 8), STEEL, along(0.18 + len / 2));
    for (const z of [0.55, 0.98]) s.add(new THREE.TorusGeometry(0.2, 0.034, 5, 18), GOLD, { p: [0, 0, z] });
    s.add(new THREE.BoxGeometry(0.36, 0.06, 0.04), GOLD, { p: [0, 0, 0.98] });
    s.add(new THREE.BoxGeometry(0.06, 0.36, 0.04), GOLD, { p: [0, 0, 0.98] });
    spinner.add(s.build());
    cradle.add(spinner);
    const muzzle = new THREE.Object3D();
    muzzle.position.set(0, 0.1, 0.18 + len + 0.08);
    cradle.add(muzzle);
    guns.push({ muzzle, kick: 0 });

    // Candy jar with a belt of canes arching over into the gun
    const jar = [-0.67, 0.06];
    m.add(new THREE.CylinderGeometry(0.23, 0.25, 0.1, 12), GOLD, { p: [jar[0], 0.05, jar[1]] });
    m.add(new THREE.TorusGeometry(0.205, 0.03, 5, 16), GOLD, { p: [jar[0], 0.6, jar[1]], r: ALONG_Z });
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      addCane(m, [jar[0] + Math.sin(a) * 0.11, 0.1, jar[1] + Math.cos(a) * 0.11], 0.52 + (i % 3) * 0.07, a * 1.7, 0.02);
    }
    const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.22, 0.5, 14, 1, true), GLASS);
    glass.position.set(jar[0], 0.35, jar[1]);
    turret.add(glass);

    belt = new THREE.Group();
    belt.position.set(-0.43, 0.74, jar[1]);
    const l = new PropBuilder();
    for (let i = -1; i < 9; i++) {
      const a = i * BELT_PITCH;
      const x = Math.cos(a) * 0.24;
      const y = Math.sin(a) * 0.24;
      for (let k = 0; k < 4; k++) l.add(new THREE.CylinderGeometry(0.034, 0.034, 0.075, 6), k % 2 ? RED : WHITE, { p: [x, y, -0.105 + k * 0.07], r: ALONG_Z });
      l.add(new THREE.BoxGeometry(0.02, 0.1, 0.06), GOLD, { p: [Math.cos(a + BELT_PITCH / 2) * 0.235, Math.sin(a + BELT_PITCH / 2) * 0.235, 0], r: [0, 0, a + BELT_PITCH / 2] });
    }
    belt.add(l.build());
    turret.add(belt);

    crank = buildCrank(GOLD);
    crank.position.set(0.4, 0.68, -0.14);
    turret.add(crank);
    m.add(new THREE.BoxGeometry(0.05, 0.06, 0.26), GOLD, { p: [0.31, 0.68, -0.06] });

    // Gunner's velvet stool and a step for the elf on the crank
    m.add(new THREE.CylinderGeometry(0.2, 0.2, 0.08, 10), RED, { p: [0, 0.27, -0.72] });
    m.add(new THREE.CylinderGeometry(0.21, 0.21, 0.04, 10), GOLD, { p: [0, 0.22, -0.72] });
    m.add(new THREE.CylinderGeometry(0.05, 0.09, 0.22, 8), GOLD, { p: [0, 0.11, -0.72] });
    m.add(new THREE.CylinderGeometry(0.22, 0.24, 0.3, 10), WOOD, { p: [0.72, 0.15, -0.14] });

    enlist({ tunic: 0x991b1b, hat: 0xfbbf24, goggles: true, legs: true }, 'gunner', 0, -0.74, 0, 0.3, 0.92);
    enlist({ tunic: 0x15803d, hat: 0xdc2626, beard: true }, 'cranker', 0.72, -0.14, -HALF_PI, 0.3, 0.9);
    enlist({ tunic: 0xdc2626, hat: 0x15803d, hair: 0x9a4a1c }, 'feeder', -0.68, -0.46, 0.25, 0.08, 0.9);
    const lookout = enlist({ tunic: 0xf1f5f9, hat: 0xdc2626 }, 'lookout', 0.62, 0.52, 0.15, 0, 0.9);
    const scope = new PropBuilder();
    scope.add(new THREE.CylinderGeometry(0.038, 0.032, 0.2, 8), GOLD, { p: [0.07, 0.15, 0.26], r: ALONG_Z });
    scope.add(new THREE.CylinderGeometry(0.052, 0.046, 0.18, 8), BRASS, { p: [0.07, 0.15, 0.44], r: ALONG_Z });
    scope.add(new THREE.CylinderGeometry(0.058, 0.058, 0.03, 8), GOLD, { p: [0.07, 0.15, 0.53], r: ALONG_Z });
    lookout.head.add(scope.build());
    lookout.rightArm.position.set(0.19, 0.5, 0.09);

    // Twists of wrapper that fly out the side
    for (let i = 0; i < 2; i++) {
      const w = new THREE.Group();
      const b = new PropBuilder();
      b.add(new THREE.SphereGeometry(0.045, 6, 5), i ? RED : WHITE);
      for (const sx of [-1, 1]) b.add(new THREE.ConeGeometry(0.05, 0.08, 5), i ? WHITE : RED, { p: [sx * 0.07, 0, 0], r: [0, 0, sx * HALF_PI] });
      w.add(b.build({ shadow: false }));
      turret.add(w);
      wrappers.push(w);
    }
  }
  turret.add(m.build());

  const aim = { near: -0.1, far: 0.02, air: 0.5 };
  return {
    root,
    turret,
    crewGun: true,
    stillInFastMode: [
      tier === 2 ? null : crank,
      ...guns.flatMap((g) => (g.arms ? [...g.arms, g.string] : [])),
      ...crew.flatMap((n) => (n.role === 'lookout' ? [n.head, n.right] : [n.head, n.left, n.right]))
    ].filter(Boolean),
    crewRig: {
      kind: 'ballista',
      turret,
      cradle,
      guns,
      nextGun: 0,
      crew,
      crank,
      drum,
      spinner,
      belt,
      wrappers,
      aim,
      spin: 0,
      beltTurn: 0,
      drumTurn: 0,
      heat: 0,
      lastRecoil: 0,
      elevation: 0.1,
      targetElevation: null
    },
    muzzleOffset: new THREE.Vector3(0, 1, 1)
  };
}

const ease = (x) => {
  const c = Math.max(0, Math.min(1, x));
  return c * c * (3 - 2 * c);
};

function animateCrossbow(g, dt, speed) {
  g.kick = Math.max(0, g.kick - dt * speed);
  const since = 1 - g.kick; // 0 right at the shot, 1 once wound back
  const pull = g.kick > 0 ? ease((since - 0.16) / 0.7) : 1;
  // A little twang right after the release
  const twang = since < 0.2 ? Math.sin(since * 60) * 0.12 * (1 - since * 5) : 0;
  const bend = BOW.flex * pull + twang;
  g.arms[0].rotation.y = -bend;
  g.arms[1].rotation.y = bend;
  const tipX = BOW.pivotX + Math.cos(bend) * BOW.tip;
  const tipZ = BOW.z - Math.sin(bend) * BOW.tip;
  const nock = Math.min(tipZ - 0.02, BOW.loose + (BOW.drawn - BOW.loose) * pull);
  g.string.position.z = nock;
  g.string.scale.set(tipX, 1, tipZ - nock);
  g.bolt.position.z = nock;
  g.bolt.visible = g.kick === 0 || since > 0.4;
  return pull;
}

export function animateBallistaRig(rig, dt, t, recoil) {
  // A jump in recoil means a shot just left
  if (recoil > rig.lastRecoil) {
    rig.guns[rig.nextGun].kick = 1;
    rig.nextGun = (rig.nextGun + 1) % rig.guns.length;
    rig.heat = 1;
    rig.drumTurn += Math.PI / 5;
    rig.shots = (rig.shots || 0) + 1;
  }
  rig.lastRecoil = recoil;
  rig.heat = Math.max(0, rig.heat - dt * 0.9);

  const idle = rig.targetElevation === null;
  const busy = !idle || rig.heat > 0;
  const goal = idle ? 0.16 + Math.sin(t * 0.8) * 0.14 : rig.targetElevation;
  rig.elevation += (goal - rig.elevation) * Math.min(1, dt * 6);

  let winding = 0;
  let kick = 0;
  if (rig.spinner) {
    const [g] = rig.guns;
    g.kick = Math.max(0, g.kick - dt * 6);
    kick = g.kick;
    // Barrels wind up for a fight and coast down after it
    const testRev = Math.sin(t * 0.7) > 0.85 ? 5 : 0.4;
    rig.spin += ((busy ? 17 : testRev) - rig.spin) * Math.min(1, dt * (busy ? 5 : 1.3));
    rig.spinner.rotation.z += rig.spin * dt;
    rig.crank.rotation.x += rig.spin * dt * 0.7;
    rig.spinner.position.z = (Math.random() - 0.5) * 0.02 * kick;
    rig.beltTurn = (rig.beltTurn + (busy ? rig.spin * dt * 0.13 : 0)) % BELT_PITCH;
    rig.belt.rotation.z = -rig.beltTurn;

    rig.wrappers.forEach((w, i) => {
      if ((rig.shots || 0) % 2 === i && rig.launched !== rig.shots && rig.shots) {
        rig.launched = rig.shots;
        w.userData.age = 0;
        w.userData.push = 0.8 + Math.random() * 0.5;
      }
      const age = (w.userData.age = (w.userData.age ?? 9) + dt);
      w.visible = age < 0.55;
      w.position.set(0.3 + age * 1.5 * w.userData.push, 0.9 + age * 1.9 - age * age * 6.2, 0.22 + age * 0.3);
      w.rotation.set(age * 14, age * 9, i);
    });
  } else {
    const speed = rig.guns.length > 1 ? 1.7 : 2.4;
    for (const g of rig.guns) {
      const pull = animateCrossbow(g, dt, speed);
      if (g.kick > 0) winding = Math.max(winding, Math.sin(pull * Math.PI));
      kick = Math.max(kick, (g.kick - 0.7) / 0.3);
    }
    rig.crank.rotation.x -= dt * (0.8 + winding * 20);
    if (rig.drum) rig.drum.rotation.x += (rig.drumTurn - rig.drum.rotation.x) * Math.min(1, dt * 12);
  }
  kick = Math.max(0, kick);
  rig.cradle.rotation.x = -rig.elevation - kick * 0.05;

  for (const n of rig.crew) {
    const wob = Math.sin(t * 2.4 + n.phase);
    n.torso.rotation.set(0, 0, wob * 0.03);
    n.head.rotation.y = busy ? 0 : Math.sin(t * 1.1 + n.phase) * 0.4;

    if (n.role === 'winder') {
      // Right hand winds the string back, left hand works the trigger
      const a = rig.crank.rotation.x;
      n.right.rotation.set(Math.sin(a) * 0.3, 0.05, 0);
      n.left.rotation.set(-0.25 + kick * 0.4, 0.35, 0);
      n.torso.rotation.x = 0.08 - kick * 0.2 + winding * 0.06 * Math.sin(a);
      n.head.rotation.x = -rig.elevation * 0.5;
    } else if (n.role === 'loader') {
      // Hugs the candy canes and pops one into the drum after each shot
      n.right.rotation.set(-0.05 - kick * 0.9, -0.25, 0);
      n.left.rotation.set(-0.05, 0.25, 0);
      n.torso.rotation.x = 0.04 + kick * 0.16;
    } else if (n.role === 'gunner') {
      const shake = kick * Math.sin(t * 70) * 0.05;
      n.left.rotation.set(-0.08 + shake, 0.06, 0);
      n.right.rotation.set(-0.08 - shake, -0.06, 0);
      n.torso.rotation.x = 0.08 - kick * 0.05 + shake * 0.5;
      n.head.rotation.x = -rig.elevation * 0.6;
    } else if (n.role === 'cranker') {
      const a = rig.crank.rotation.x;
      n.left.rotation.set(Math.sin(a) * 0.32, 0.4, 0);
      n.right.rotation.set(Math.sin(a) * 0.32, -0.4, 0);
      n.torso.rotation.x = 0.06 + Math.cos(a) * 0.1 * Math.min(1, rig.spin / 8);
    } else if (n.role === 'feeder') {
      // Hand over hand, keeping the belt moving
      const pass = busy ? Math.sin(t * 11) : wob * 0.3;
      n.left.rotation.set(-0.55 + pass * 0.3, 0.2, 0);
      n.right.rotation.set(-0.55 - pass * 0.3, -0.1, 0);
      n.torso.rotation.x = 0.1 + pass * 0.03;
    } else {
      // Lookout: one hand on the spyglass, the other pointing at the sky
      n.right.rotation.set(-1.0, -0.28, 0);
      n.left.rotation.set(busy ? -0.75 - rig.elevation * 0.5 + Math.sin(t * 9) * 0.12 : 0.6 + wob * 0.15, -0.15, 0);
      n.head.rotation.set(-0.05, 0, 0); // stays lined up with the spyglass; the whole body turns instead
      n.torso.rotation.y = busy ? 0 : Math.sin(t * 0.6) * 0.5;
    }
  }
}
