import * as THREE from 'three';
import { PropBuilder, paint } from './BakedMesh.js';
import { buildElf } from './ElfModels.js';

const STEAM_MAT = new THREE.MeshBasicMaterial({ color: 0xfff7ed, transparent: true, opacity: 0.34, depthWrite: false });
STEAM_MAT.userData.shared = true;

const COCOA = paint(0x6b3417);
const COCOA_LIT = paint(0x8a4a22);
const MALLOW = paint(0xfffaf3);
const BRASS = paint(0xd97706);
const GOLD = paint(0xfbbf24);
const IRON = paint(0x334155);
const STEEL = paint(0x94a3b8);
const RED = paint(0xc81e2f);
const WOOD = paint(0x854d27);
const EMBER = paint(0xff8a1f, true);

/**
 * Hot Cocoa Cannon: a giant steaming mug on a stove with a brass pour-spout cannon
 * and an elf barista working the valve. Same part contract as the other towers.
 */
export function buildCocoaTower(tier = 0) {
  const root = new THREE.Group();
  const turret = new THREE.Group();
  root.add(turret);

  // Gingerbread-brick stove with a glowing fire slot
  const stove = new PropBuilder();
  const brickA = paint(0xa3592b);
  const brickB = paint(0x8a4720);
  const stoveR = 0.9 + tier * 0.05;
  for (let row = 0; row < 2; row++) {
    for (let i = 0; i < 12; i++) {
      const a = ((i + row * 0.5) / 12) * Math.PI * 2;
      stove.add(new THREE.BoxGeometry(0.44, 0.2, 0.22), (i + row) % 2 ? brickA : brickB, {
        p: [Math.sin(a) * stoveR, 0.11 + row * 0.2, Math.cos(a) * stoveR],
        r: [0, a, 0]
      });
    }
  }
  stove.add(new THREE.CylinderGeometry(stoveR * 0.96, stoveR * 0.96, 0.32, 16), EMBER, { p: [0, 0.2, 0] });
  stove.add(new THREE.CylinderGeometry(stoveR * 1.02, stoveR * 1.08, 0.08, 16), tier === 2 ? GOLD : IRON, { p: [0, 0.45, 0] });
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2 + 0.2;
    stove.add(new THREE.SphereGeometry(0.06, 6, 5), i % 2 ? MALLOW : paint(0xdc2626), {
      p: [Math.sin(a) * stoveR * 1.06, 0.5, Math.cos(a) * stoveR * 1.06]
    });
  }
  root.add(stove.build());

  turret.position.y = 0.5;

  // The mug
  const mugR = 0.56 + tier * 0.07;
  const mugH = 0.86 + tier * 0.12;
  const mugZ = -0.02;
  const mugColor = [paint(0xb8c4d2), RED, paint(0xb3122e)][tier];
  const bandColor = [paint(0xdc2626), MALLOW, GOLD][tier];
  const mug = new PropBuilder();
  mug.add(new THREE.CylinderGeometry(mugR, mugR * 0.86, mugH, 20), mugColor, { p: [0, mugH / 2, mugZ] });
  mug.add(new THREE.TorusGeometry(mugR, 0.06, 7, 22), tier === 2 ? GOLD : MALLOW, { p: [0, mugH, mugZ], r: [Math.PI / 2, 0, 0] });
  mug.add(new THREE.CylinderGeometry(mugR * 0.965, mugR * 0.94, 0.14, 20), bandColor, { p: [0, mugH * 0.52, mugZ], s: [1.03, 1, 1.03] });
  mug.add(new THREE.CylinderGeometry(mugR * 0.93, mugR * 0.93, 0.05, 20), COCOA_LIT, { p: [0, mugH + 0.015, mugZ] });
  // Snowflake studs on the band
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + 0.39;
    mug.add(new THREE.OctahedronGeometry(0.06, 0), tier === 1 ? RED : MALLOW, {
      p: [Math.sin(a) * mugR * 0.99, mugH * 0.52, mugZ + Math.cos(a) * mugR * 0.99]
    });
  }
  // Handles
  for (const sx of tier === 2 ? [-1, 1] : [1]) {
    mug.add(new THREE.TorusGeometry(mugH * 0.28, 0.075, 7, 14), tier === 2 ? GOLD : mugColor, {
      p: [sx * (mugR + 0.05), mugH * 0.52, mugZ], s: [0.8, 1, 1]
    });
  }
  // Drips running down the rim
  for (const [a, len] of [[0.9, 0.3], [2.2, 0.2], [-0.8, 0.26], [-2.1, 0.34]]) {
    mug.add(new THREE.CapsuleGeometry(0.05, len, 3, 6), COCOA, {
      p: [Math.sin(a) * (mugR + 0.015), mugH - len * 0.45, mugZ + Math.cos(a) * (mugR + 0.015)]
    });
  }
  if (tier >= 1) {
    // Candy cane stirrer
    mug.caneRod([[-0.2, mugH - 0.1, -0.2], [-0.32, mugH + 0.62, -0.28], [-0.28, mugH + 0.88, -0.26], [-0.06, mugH + 0.9, -0.2], [-0.02, mugH + 0.72, -0.18]], 0.055, 0.1);
  }
  if (tier === 2) {
    // Whipped cream volcano with a cherry
    for (let i = 0; i < 5; i++) {
      mug.add(new THREE.TorusGeometry(0.42 - i * 0.09, 0.13 - i * 0.012, 7, 16), i % 2 ? paint(0xffefe0) : MALLOW, {
        p: [0.04, mugH + 0.1 + i * 0.13, mugZ - 0.02], r: [Math.PI / 2, 0, 0]
      });
    }
    mug.add(new THREE.SphereGeometry(0.11, 9, 8), paint(0xe11d48), { p: [0.04, mugH + 0.78, mugZ - 0.02] });
  }
  turret.add(mug.build());

  // Marshmallows bobbing in the cocoa
  const floaters = [];
  const spots = tier === 2
    ? [[0.5, 0.1], [-0.5, 0.12], [0.3, -0.45], [0.1, 0.54]]
    : [[0.22, 0.12], [-0.2, 0.16], [0.02, -0.24], [0.28, -0.18]].slice(0, 3 + tier);
  for (const [fx, fz] of spots) {
    const m = new PropBuilder();
    m.add(new THREE.CylinderGeometry(0.11, 0.11, 0.15, 9), MALLOW);
    const mesh = m.build();
    mesh.position.set(fx, mugH + 0.07, mugZ + fz);
    mesh.userData.baseY = mesh.position.y;
    turret.add(mesh);
    floaters.push(mesh);
  }

  // Brass pour-spout cannon (recoils). Built along +Z, tilted slightly up.
  const barrel = new THREE.Group();
  const baseBarrelZ = mugR * 0.72;
  barrel.position.set(0, mugH * 0.5, baseBarrelZ);
  const tubes = tier === 2 ? [[-0.24, 0], [0.24, 0], [0, 0.22]] : [[0, 0]];
  const len = 0.78 + tier * 0.12;
  const b = new PropBuilder();
  for (const [tx, ty] of tubes) {
    const r = tier === 2 ? 0.12 : 0.145 + tier * 0.025;
    const tilt = -0.3;
    const at = (d) => [tx, ty + Math.sin(-tilt) * d, Math.cos(tilt) * d];
    b.add(new THREE.CylinderGeometry(r, r * 1.2, len, 12), tier === 0 ? STEEL : BRASS, { p: at(len * 0.5), r: [Math.PI / 2 + tilt, 0, 0] });
    b.add(new THREE.CylinderGeometry(r * 1.55, r * 1.05, 0.17, 12), tier === 2 ? GOLD : BRASS, { p: at(len), r: [Math.PI / 2 + tilt, 0, 0] });
    b.add(new THREE.CylinderGeometry(r * 1.2, r * 1.2, 0.02, 12), COCOA, { p: at(len + 0.09), r: [Math.PI / 2 + tilt, 0, 0] });
    b.add(new THREE.TorusGeometry(r * 1.22, 0.035, 6, 12), tier === 2 ? RED : IRON, { p: at(len * 0.45), r: [tilt, 0, 0] });
  }
  barrel.add(b.build());
  turret.add(barrel);

  // Elf barista on a crate behind the mug
  const crate = new PropBuilder();
  crate.add(new THREE.BoxGeometry(0.62, 0.42, 0.42), WOOD, { p: [0, 0.16, -mugR - 0.32] });
  crate.add(new THREE.BoxGeometry(0.66, 0.06, 0.46), paint(0x5c3419), { p: [0, 0.36, -mugR - 0.32] });
  turret.add(crate.build());
  const elf = buildElf({ tunic: [0x15803d, 0xf1f5f9, 0x991b1b][tier], hat: tier === 1 ? 0x15803d : 0xdc2626, goggles: tier === 2, beard: tier === 1 });
  elf.root.position.set(0, 0.38, -mugR - 0.36);
  turret.add(elf.root);

  // Valve wheel + pour lever on the mug's back rim
  const crank = new THREE.Group();
  crank.position.set(0.24, 0.78 + tier * 0.06, -mugR - 0.02);
  const cb = new PropBuilder();
  cb.add(new THREE.TorusGeometry(0.13, 0.03, 6, 14), RED, { r: [0, Math.PI / 2, 0] });
  cb.add(new THREE.CylinderGeometry(0.02, 0.02, 0.26, 6), GOLD);
  crank.add(cb.build());
  turret.add(crank);
  const lever = new THREE.Group();
  lever.position.set(-0.22, 0.6 + tier * 0.06, -mugR - 0.02);
  const lb = new PropBuilder();
  lb.add(new THREE.CylinderGeometry(0.022, 0.022, 0.32, 6), STEEL, { p: [0, 0.16, 0] });
  lb.add(new THREE.SphereGeometry(0.06, 7, 7), RED, { p: [0, 0.33, 0] });
  lever.add(lb.build());
  turret.add(lever);

  // Steam curls
  const steam = [];
  const steamGeo = new THREE.IcosahedronGeometry(0.2, 1);
  for (let i = 0; i < 3 + tier; i++) {
    const puff = new THREE.Mesh(steamGeo, STEAM_MAT);
    puff.userData.phase = i / (3 + tier);
    puff.userData.x = Math.sin(i * 2.4) * mugR * 0.5;
    puff.userData.z = Math.cos(i * 2.4) * mugR * 0.5;
    turret.add(puff);
    steam.push(puff);
  }

  return {
    root,
    turret,
    barrel,
    baseBarrelZ,
    floaters,
    steam,
    steamBaseY: mugH + (tier === 2 ? 0.75 : 0.15),
    stillInFastMode: [...floaters, elf.head, elf.leftArm, elf.rightArm, crank, lever],
    crewRig: {
      kind: 'elf',
      torso: elf.torso,
      head: elf.head,
      leftArm: elf.leftArm,
      rightArm: elf.rightArm,
      crank,
      lever,
      crankAngle: 0
    },
    muzzleOffset: new THREE.Vector3(0, 0.5 + mugH * 0.5 + 0.3 * len, baseBarrelZ + len + 0.1)
  };
}

export function animateCocoaMug(parts, t) {
  for (let i = 0; i < parts.floaters.length; i++) {
    const f = parts.floaters[i];
    f.position.y = f.userData.baseY + Math.sin(t * 2.6 + i * 1.9) * 0.035;
    f.rotation.z = Math.sin(t * 1.7 + i) * 0.3;
    f.rotation.x = Math.cos(t * 1.4 + i * 2) * 0.25;
  }
  for (const s of parts.steam) {
    const p = (s.userData.phase + t * 0.42) % 1;
    s.position.set(
      s.userData.x * (1 - p * 0.3) + Math.sin(t * 1.8 + p * 7) * 0.12,
      parts.steamBaseY + p * 1.15,
      s.userData.z + Math.cos(t * 1.5 + p * 6) * 0.1
    );
    // One shared material, so steam thins out by scale instead of opacity
    s.scale.setScalar(Math.max(0.01, Math.sin(p * Math.PI) * (0.65 + p * 0.7)));
  }
}
