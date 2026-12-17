import * as THREE from 'three';
import { PropBuilder, paint, bakedLitMaterial } from './BakedMesh.js';
import { buildElf } from './ElfModels.js';

const RED = paint(0xc81e2f);
const DARK_RED = paint(0x8f1424);
const GREEN = paint(0x166534);
const GOLD = paint(0xfbbf24);
const BRASS = paint(0xd97706);
const IRON = paint(0x2b3646);
const STEEL = paint(0x94a3b8);
const WHITE = paint(0xfff8f5);
const WOOD = paint(0x7c4a24);

const TREAD_R = 0.31;
const TREAD_HALF = 1.08;
const LINKS = 22;
const TREAD_LEN = TREAD_HALF * 4 + Math.PI * 2 * TREAD_R;
export const RIDE_HEIGHT = 1.02;
const ROLL_BAR_Z = -0.92; // Just behind the rear passengers, so their weapons can swing freely

const GUMDROPS = [0xef4444, 0x22c55e, 0xfacc15, 0xa855f7, 0xf97316];

function buildWeapon(type) {
  const g = new THREE.Group();
  const b = new PropBuilder();
  let spinner = null;
  let muzzle = 0.9;

  if (type === 'bazooka') {
    b.caneRod([[0, 0, -0.55], [0, 0, 0.1], [0, 0, 0.75]], 0.125, 0.15);
    b.add(new THREE.CylinderGeometry(0.2, 0.13, 0.16, 12), GOLD, { p: [0, 0, 0.8], r: [Math.PI / 2, 0, 0] });
    b.add(new THREE.CylinderGeometry(0.13, 0.19, 0.16, 12), GOLD, { p: [0, 0, -0.6], r: [Math.PI / 2, 0, 0] });
    b.add(new THREE.BoxGeometry(0.06, 0.2, 0.08), IRON, { p: [0, -0.18, 0.2] });
    b.add(new THREE.BoxGeometry(0.06, 0.12, 0.2), GREEN, { p: [0, 0.18, 0.1] });
    // Loaded rocket: the hook of a candy cane poking out of the muzzle
    b.caneRod([[0, 0, 0.8], [0, 0, 1.02], [0, 0.08, 1.14], [0, 0.2, 1.1], [0, 0.22, 0.98]], 0.06, 0.09);
    muzzle = 1.1;
  } else if (type === 'gumdrop') {
    b.add(new THREE.BoxGeometry(0.22, 0.2, 0.36), IRON, { p: [0, 0, 0.02] });
    b.add(new THREE.CylinderGeometry(0.2, 0.2, 0.22, 12), paint(0x7dd3fc), { p: [0, -0.17, 0.06], r: [0, 0, Math.PI / 2] });
    GUMDROPS.forEach((c, i) => {
      const a = (i / 5) * Math.PI * 2;
      b.add(new THREE.SphereGeometry(0.075, 6, 6), paint(c), { p: [0.1, -0.17 + Math.cos(a) * 0.12, 0.06 + Math.sin(a) * 0.12] });
      b.add(new THREE.SphereGeometry(0.075, 6, 6), paint(c), { p: [-0.1, -0.17 + Math.cos(a) * 0.12, 0.06 + Math.sin(a) * 0.12] });
    });
    spinner = new THREE.Group();
    spinner.position.z = 0.2;
    const s = new PropBuilder();
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      s.add(new THREE.CylinderGeometry(0.035, 0.035, 0.72, 6), i % 2 ? RED : WHITE, { p: [Math.cos(a) * 0.09, Math.sin(a) * 0.09, 0.36], r: [Math.PI / 2, 0, 0] });
    }
    s.add(new THREE.CylinderGeometry(0.14, 0.14, 0.05, 10), GOLD, { p: [0, 0, 0.6], r: [Math.PI / 2, 0, 0] });
    s.add(new THREE.CylinderGeometry(0.14, 0.14, 0.05, 10), GOLD, { p: [0, 0, 0.2], r: [Math.PI / 2, 0, 0] });
    spinner.add(s.build());
    g.add(spinner);
    muzzle = 0.95;
  } else if (type === 'ornament') {
    b.add(new THREE.CylinderGeometry(0.2, 0.15, 0.62, 12), GREEN, { p: [0, 0, 0.3], r: [Math.PI / 2, 0, 0] });
    b.add(new THREE.TorusGeometry(0.2, 0.045, 6, 14), GOLD, { p: [0, 0, 0.62] });
    b.add(new THREE.CylinderGeometry(0.2, 0.2, 0.2, 10), BRASS, { p: [0, -0.13, 0.12], r: [0, 0, Math.PI / 2] });
    b.add(new THREE.SphereGeometry(0.165, 10, 8), paint(0x38bdf8), { p: [0, 0, 0.62] });
    b.add(new THREE.CylinderGeometry(0.04, 0.04, 0.08, 6), GOLD, { p: [0, 0, 0.81], r: [Math.PI / 2, 0, 0] });
    muzzle = 0.85;
  } else {
    // Fruitcake mortar: stovepipe with a loaf jammed in the end
    b.add(new THREE.CylinderGeometry(0.17, 0.2, 0.7, 10), IRON, { p: [0, 0.08, 0.28], r: [Math.PI / 2 - 0.45, 0, 0] });
    b.add(new THREE.TorusGeometry(0.18, 0.04, 6, 12), BRASS, { p: [0, 0.23, 0.58], r: [-0.45, 0, 0] });
    b.add(new THREE.BoxGeometry(0.25, 0.22, 0.34), paint(0x7a3f1a), { p: [0, 0.3, 0.72], r: [-0.45, 0, 0] });
    for (const [x, y, z, c] of [[0.07, 0.42, 0.68, 0xef4444], [-0.07, 0.44, 0.74, 0x22c55e], [0.02, 0.48, 0.82, 0xfacc15]]) {
      b.add(new THREE.SphereGeometry(0.04, 5, 5), paint(c), { p: [x, y, z] });
    }
    muzzle = 0.85;
  }
  g.add(b.build());
  return { group: g, spinner, muzzle };
}

/** Builds the full vehicle, facing +Z. `crew` is an ordered list of 3-4 weapon ids. */
export function buildNutcrawler(crew) {
  const root = new THREE.Group();

  /* ---- Running gear: stays on the ground ---- */
  const gear = new THREE.Group();
  root.add(gear);
  const gb = new PropBuilder();
  for (const sx of [-1, 1]) {
    const x = sx * 0.66;
    for (const z of [-TREAD_HALF, -0.36, 0.36, TREAD_HALF]) {
      const big = Math.abs(z) > 1;
      gb.add(new THREE.CylinderGeometry(big ? 0.25 : 0.2, big ? 0.25 : 0.2, 0.3, 12), big ? GOLD : WHITE, { p: [x, big ? 0.36 : 0.28, z], r: [0, 0, Math.PI / 2] });
      gb.add(new THREE.CylinderGeometry(0.11, 0.11, 0.36, 8), RED, { p: [x, big ? 0.36 : 0.28, z], r: [0, 0, Math.PI / 2] });
    }
    gb.add(new THREE.BoxGeometry(0.16, 0.12, 2.1), IRON, { p: [sx * 0.46, 0.42, 0] });
  }
  for (const z of [-0.8, 0.8]) gb.add(new THREE.CylinderGeometry(0.06, 0.06, 1.2, 8), STEEL, { p: [0, 0.42, z], r: [0, 0, Math.PI / 2] });
  gear.add(gb.build());

  const linkB = new PropBuilder();
  linkB.add(new THREE.BoxGeometry(0.4, 0.07, 0.2), IRON);
  linkB.add(new THREE.BoxGeometry(0.42, 0.05, 0.06), STEEL, { p: [0, 0.05, 0] });
  const links = new THREE.InstancedMesh(linkB.buildGeometry(), bakedLitMaterial, LINKS * 2);
  links.castShadow = true;
  links.frustumCulled = false;
  gear.add(links);

  // Tall bouncy coil springs (stretch with the suspension)
  const springs = [];
  for (const sx of [-1, 1]) {
    for (const z of [-0.82, 0.82]) {
      const sb = new PropBuilder();
      for (let i = 0; i < 5; i++) {
        sb.add(new THREE.TorusGeometry(0.095, 0.026, 5, 10), i % 2 ? WHITE : RED, { p: [0, 0.1 + i * 0.2, 0], r: [Math.PI / 2, 0.12, 0] });
      }
      sb.add(new THREE.CylinderGeometry(0.035, 0.035, 1, 6), GOLD, { p: [0, 0.5, 0] });
      const s = sb.build();
      s.position.set(sx * 0.44, 0.44, z);
      gear.add(s);
      springs.push({ mesh: s, x: sx * 0.44, z });
    }
  }

  /* ---- Sprung body ---- */
  const body = new THREE.Group();
  body.position.y = RIDE_HEIGHT;
  root.add(body);
  const b = new PropBuilder();
  b.add(new THREE.BoxGeometry(1.16, 0.14, 2.75), DARK_RED);
  for (const sx of [-1, 1]) {
    b.add(new THREE.BoxGeometry(0.09, 0.34, 1.0), RED, { p: [sx * 0.57, 0.22, -0.75] });
    b.add(new THREE.BoxGeometry(0.09, 0.2, 0.62), RED, { p: [sx * 0.57, 0.15, 0.1] });
    b.add(new THREE.BoxGeometry(0.11, 0.05, 1.0), GOLD, { p: [sx * 0.57, 0.41, -0.75] });
    // Fenders with snow on top
    b.add(new THREE.BoxGeometry(0.42, 0.06, 0.95), GREEN, { p: [sx * 0.68, 0.02, 1.0], r: [0.12, 0, 0] });
    b.add(new THREE.BoxGeometry(0.36, 0.05, 0.7), WHITE, { p: [sx * 0.68, 0.07, 0.98], r: [0.12, 0, 0] });
    b.add(new THREE.BoxGeometry(0.42, 0.06, 0.8), GREEN, { p: [sx * 0.68, 0.02, -1.0], r: [-0.1, 0, 0] });
    // Headlights
    b.add(new THREE.CylinderGeometry(0.13, 0.11, 0.12, 12), GOLD, { p: [sx * 0.36, 0.4, 1.36], r: [Math.PI / 2, 0, 0] });
    b.add(new THREE.SphereGeometry(0.105, 9, 8), paint(0xfff3b0, true), { p: [sx * 0.36, 0.4, 1.41] });
    // Antlers on the hood
    b.add(new THREE.CylinderGeometry(0.025, 0.035, 0.5, 6), WOOD, { p: [sx * 0.34, 0.68, 0.86], r: [0, 0, sx * -0.5] });
    b.add(new THREE.CylinderGeometry(0.018, 0.026, 0.28, 6), WOOD, { p: [sx * 0.36, 0.78, 0.96], r: [0.8, 0, sx * -0.2] });
    b.add(new THREE.CylinderGeometry(0.018, 0.026, 0.26, 6), WOOD, { p: [sx * 0.46, 0.9, 0.82], r: [-0.6, 0, sx * -0.9] });
    // Candy cane exhaust stacks
    b.caneRod([[sx * 0.6, 0.1, -1.2], [sx * 0.64, 0.7, -1.3], [sx * 0.64, 1.05, -1.4], [sx * 0.64, 1.14, -1.58]], 0.06, 0.12);
  }
  // Hood + nutcracker grille
  b.add(new THREE.BoxGeometry(1.04, 0.38, 0.84), GREEN, { p: [0, 0.24, 0.94] });
  b.add(new THREE.BoxGeometry(0.2, 0.04, 0.84), GOLD, { p: [0, 0.45, 0.94] });
  b.add(new THREE.BoxGeometry(0.96, 0.32, 0.06), IRON, { p: [0, 0.16, 1.37] });
  for (let i = 0; i < 7; i++) {
    b.add(new THREE.BoxGeometry(0.1, 0.13, 0.05), WHITE, { p: [-0.36 + i * 0.12, 0.1, 1.41] });
    b.add(new THREE.BoxGeometry(0.1, 0.08, 0.05), WHITE, { p: [-0.36 + i * 0.12, -0.02, 1.41] });
  }
  b.add(new THREE.TorusGeometry(0.2, 0.06, 6, 14), paint(0x22863a), { p: [0, 0.3, 1.42] });
  b.add(new THREE.SphereGeometry(0.13, 10, 9), paint(0xff2d2d, true), { p: [0, 0.3, 1.47] });
  // Bumper
  b.caneRod([[-0.72, -0.1, 1.5], [0, -0.1, 1.58], [0.72, -0.1, 1.5]], 0.085, 0.16);
  // Windshield frame, dash, roll bar
  b.add(new THREE.BoxGeometry(1.06, 0.05, 0.05), GOLD, { p: [0, 0.82, 0.42] });
  for (const sx of [-1, 1]) b.add(new THREE.BoxGeometry(0.05, 0.44, 0.05), GOLD, { p: [sx * 0.51, 0.62, 0.46], r: [-0.18, 0, 0] });
  b.add(new THREE.BoxGeometry(1.06, 0.12, 0.1), WOOD, { p: [0, 0.44, 0.48] });
  b.caneRod([[-0.56, 0.05, ROLL_BAR_Z], [-0.56, 1.1, ROLL_BAR_Z], [-0.38, 1.46, ROLL_BAR_Z], [0.38, 1.46, ROLL_BAR_Z], [0.56, 1.1, ROLL_BAR_Z], [0.56, 0.05, ROLL_BAR_Z]], 0.05, 0.15);
  // Gift crate stack and peppermint spare at the back
  b.add(new THREE.BoxGeometry(0.7, 0.4, 0.46), WOOD, { p: [0, 0.27, -1.08] });
  b.add(new THREE.BoxGeometry(0.74, 0.06, 0.5), GOLD, { p: [0, 0.48, -1.08] });
  b.add(new THREE.CylinderGeometry(0.34, 0.34, 0.14, 16), WHITE, { p: [0, 0.28, -1.44], r: [Math.PI / 2, 0, 0] });
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    b.add(new THREE.BoxGeometry(0.1, 0.26, 0.02), RED, { p: [Math.sin(a) * 0.17, 0.28 + Math.cos(a) * 0.17, -1.52], r: [0, 0, -a + 0.35] });
  }
  // Stack of gifts for a seat: lifts the front gunner so the bazooka clears the windshield frame
  b.add(new THREE.BoxGeometry(0.34, 0.32, 0.34), RED, { p: [-0.28, 0.49, -0.04] });
  b.add(new THREE.BoxGeometry(0.08, 0.325, 0.35), WHITE, { p: [-0.28, 0.49, -0.04] });
  b.add(new THREE.BoxGeometry(0.35, 0.325, 0.08), WHITE, { p: [-0.28, 0.49, -0.04] });
  b.add(new THREE.BoxGeometry(0.42, 0.28, 0.42), paint(0x7c3aed), { p: [-0.28, 0.2, -0.04] });
  b.add(new THREE.BoxGeometry(0.1, 0.285, 0.43), GOLD, { p: [-0.28, 0.2, -0.04] });
  b.add(new THREE.BoxGeometry(0.43, 0.285, 0.1), GOLD, { p: [-0.28, 0.2, -0.04] });
  body.add(b.build());

  // Steering wheel
  const wheel = new THREE.Group();
  wheel.position.set(0.28, 0.54, 0.33);
  wheel.rotation.x = 0.6; // Top leans away from the driver, so the wheel faces their chest
  const wb = new PropBuilder();
  wb.add(new THREE.TorusGeometry(0.17, 0.028, 6, 16), RED);
  wb.add(new THREE.BoxGeometry(0.32, 0.035, 0.025), GOLD);
  wb.add(new THREE.BoxGeometry(0.035, 0.16, 0.025), GOLD, { p: [0, -0.08, 0] });
  wb.add(new THREE.CylinderGeometry(0.045, 0.045, 0.04, 8), GOLD, { r: [Math.PI / 2, 0, 0] });
  const wheelSpin = wb.build();
  wheel.add(wheelSpin);
  // Steering column runs from the hub down into the dash
  const column = new PropBuilder();
  column.add(new THREE.CylinderGeometry(0.025, 0.03, 0.26, 6), IRON, { p: [0, 0, 0.14], r: [Math.PI / 2, 0, 0] });
  wheel.add(column.build());
  body.add(wheel);

  // Whip antenna with pennant
  const antenna = new THREE.Group();
  antenna.position.set(-0.5, 0.42, -1.1);
  const ab = new PropBuilder();
  ab.add(new THREE.CylinderGeometry(0.014, 0.024, 1.75, 5), STEEL, { p: [0, 0.87, 0] });
  ab.add(new THREE.SphereGeometry(0.075, 7, 7), GOLD, { p: [0, 1.78, 0] });
  ab.add(new THREE.ConeGeometry(0.16, 0.5, 3), GREEN, { p: [0, 1.55, -0.27], r: [-Math.PI / 2, 0, 0], s: [0.12, 1, 1] });
  antenna.add(ab.build());
  body.add(antenna);

  // Exhaust / smoke emitter points (body space)
  const exhausts = [new THREE.Vector3(0.64, 1.14, -1.6), new THREE.Vector3(-0.64, 1.14, -1.6)];

  /* ---- Crew ---- */
  const driver = buildElf({ tunic: 0x1d4ed8, hat: 0xdc2626, goggles: true });
  driver.root.scale.setScalar(0.92);
  driver.root.position.set(0.28, 0.1, 0.0);
  body.add(driver.root);

  const seats = [
    { p: [-0.28, 0.64, -0.04], look: { tunic: 0x15803d, hat: 0x15803d, goggles: true, legs: true, hair: 0xa8481c } }, // Nutmeg
    { p: [0.3, 0.16, -0.62], look: { tunic: 0xdc2626, hat: 0xfbbf24 } },
    { p: [-0.3, 0.16, -0.62], look: { tunic: 0x7c3aed, hat: 0x15803d, beard: true, grin: false } },
    { p: [0, 0.52, -1.08], look: { tunic: 0x15803d, hat: 0xdc2626, goggles: true, legs: true } }
  ];
  const gunners = crew.map((weaponId, i) => {
    const seat = seats[i];
    const elf = buildElf(seat.look);
    elf.root.scale.setScalar(0.92);
    elf.root.position.set(...seat.p);
    body.add(elf.root);
    const weapon = buildWeapon(weaponId);
    if (weaponId === 'bazooka') {
      // Carried on the shoulder, beside the head, with both hands on it
      weapon.group.position.set(0.35, 0.5, 0.16);
      elf.rightArm.rotation.y = 0.42;
      elf.leftArm.rotation.set(-0.1, 1.05, 0);
    } else {
      weapon.group.position.set(0, 0.46, 0.16);
    }
    elf.torso.add(weapon.group);
    return { elf, weapon, weaponId, seatY: seat.p[1], recoil: 0, cooldown: 0.4 + i * 0.22, phase: i * 1.7 };
  });

  // Headlight pool on the snow
  const beam = new THREE.Mesh(
    new THREE.CircleGeometry(1.9, 20).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({ color: 0xffe9a3, transparent: true, opacity: 0.17, blending: THREE.AdditiveBlending, depthWrite: false })
  );
  beam.scale.set(0.75, 1, 1.35);
  beam.position.set(0, 0.17, 3.4);
  gear.add(beam);

  const dummy = new THREE.Object3D();
  function setTread(distance) {
    for (let side = 0; side < 2; side++) {
      for (let i = 0; i < LINKS; i++) {
        let u = (((i / LINKS) * TREAD_LEN - distance) % TREAD_LEN + TREAD_LEN) % TREAD_LEN;
        let y, z, rx;
        const straight = TREAD_HALF * 2;
        const arc = Math.PI * TREAD_R;
        if (u < straight) {
          // Bottom run: links move backward relative to the body
          z = -TREAD_HALF + u; y = 0.05; rx = Math.PI;
        } else if ((u -= straight) < arc) {
          const a = u / TREAD_R;
          z = TREAD_HALF + Math.sin(a) * TREAD_R; y = 0.05 + TREAD_R - Math.cos(a) * TREAD_R; rx = Math.PI - a;
        } else if ((u -= arc) < straight) {
          z = TREAD_HALF - u; y = 0.05 + TREAD_R * 2; rx = 0;
        } else {
          const a = (u - straight) / TREAD_R;
          z = -TREAD_HALF - Math.sin(a) * TREAD_R; y = 0.05 + TREAD_R + Math.cos(a) * TREAD_R; rx = -a;
        }
        dummy.position.set(side ? 0.7 : -0.7, y, z);
        dummy.rotation.set(rx, 0, 0);
        dummy.updateMatrix();
        links.setMatrixAt(side * LINKS + i, dummy.matrix);
      }
    }
    links.instanceMatrix.needsUpdate = true;
  }
  setTread(0);

  function dispose() {
    root.traverse((o) => {
      if (!o.isMesh) return;
      o.geometry.dispose();
      if (!o.material.userData?.shared) o.material.dispose();
    });
    links.dispose();
  }

  return { root, gear, body, beam, springs, wheel: wheelSpin, antenna, exhausts, driver, gunners, setTread, dispose };
}
