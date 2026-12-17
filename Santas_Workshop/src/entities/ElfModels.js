import * as THREE from 'three';
import { PropBuilder, paint } from './BakedMesh.js';

const SKIN = paint(0xf6cf9a);
const BELT = paint(0x263244);
const GOLD = paint(0xfbbf24);
const WHITE = paint(0xf8fafc);
const LENS = paint(0x7dd3fc, true);
const MITT = paint(0xdc2626);

/**
 * Shared workshop elf (about 1.1 units tall, feet at y = 0, facing +Z).
 * Returns separate torso / head / arm groups so each crew can animate them.
 * legs: adds seated legs (striped stockings and boots), for elves perched in plain view.
 * hair: a color, for long hair that hangs down the back on its own pivot.
 */
export function buildElf({ tunic = 0x15803d, hat = 0xdc2626, goggles = false, beard = false, grin = true, legs = false, hair = null } = {}) {
  const root = new THREE.Group();
  const torso = new THREE.Group();
  root.add(torso);

  const t = paint(tunic);
  const body = new PropBuilder();
  body.add(new THREE.ConeGeometry(0.25, 0.56, 9), t, { p: [0, 0.28, 0] });
  body.add(new THREE.TorusGeometry(0.18, 0.04, 5, 12), BELT, { p: [0, 0.22, 0], r: [Math.PI / 2, 0, 0] });
  body.add(new THREE.BoxGeometry(0.09, 0.09, 0.06), GOLD, { p: [0, 0.22, 0.19] });
  body.add(new THREE.TorusGeometry(0.14, 0.05, 5, 12), WHITE, { p: [0, 0.47, 0], r: [Math.PI / 2, 0, 0] });
  torso.add(body.build());

  // Seated legs: thighs forward, shins hanging down, on their own pivot so the hips can swivel
  let legPivot = null;
  if (legs) {
    legPivot = new THREE.Group();
    const lb = new PropBuilder();
    for (const sx of [-1, 1]) {
      lb.caneRod([[sx * 0.1, 0.06, 0.08], [sx * 0.11, 0.07, 0.24], [sx * 0.11, 0.0, 0.31], [sx * 0.11, -0.2, 0.31]], 0.045, 0.07);
      // Curly-toed boot
      lb.add(new THREE.SphereGeometry(0.075, 7, 6), BELT, { p: [sx * 0.11, -0.23, 0.36], s: [0.85, 0.8, 1.5] });
      lb.add(new THREE.SphereGeometry(0.032, 6, 6), GOLD, { p: [sx * 0.11, -0.17, 0.48] });
    }
    legPivot.add(lb.build());
    root.add(legPivot);
  }

  const head = new THREE.Group();
  head.position.y = 0.56;
  const h = new PropBuilder();
  h.add(new THREE.SphereGeometry(0.19, 10, 9), SKIN, { p: [0, 0.1, 0] });
  h.add(new THREE.SphereGeometry(0.045, 6, 6), paint(0xe8925f), { p: [0, 0.09, 0.195] });
  for (const sx of [-1, 1]) {
    h.add(new THREE.ConeGeometry(0.052, 0.24, 5), SKIN, { p: [sx * 0.2, 0.15, 0], r: [0, 0, sx * -1.05] });
    h.add(new THREE.SphereGeometry(0.03, 6, 6), BELT, { p: [sx * 0.07, 0.14, 0.165] });
    if (goggles) {
      h.add(new THREE.TorusGeometry(0.062, 0.018, 5, 10), GOLD, { p: [sx * 0.075, 0.15, 0.175] });
      h.add(new THREE.CircleGeometry(0.052, 9), LENS, { p: [sx * 0.075, 0.15, 0.182] });
    }
  }
  if (grin) h.add(new THREE.BoxGeometry(0.14, 0.035, 0.03), WHITE, { p: [0, 0.02, 0.175] });
  if (beard) h.add(new THREE.ConeGeometry(0.15, 0.3, 7), WHITE, { p: [0, -0.07, 0.12], r: [Math.PI - 0.25, 0, 0] });
  h.add(new THREE.TorusGeometry(0.17, 0.05, 5, 12), WHITE, { p: [0, 0.23, 0], r: [Math.PI / 2, 0, 0] });
  let hairPivot = null;
  if (hair !== null) {
    const hc = paint(hair);
    // Cap of hair around the back and sides of the head
    h.add(new THREE.SphereGeometry(0.2, 10, 8), hc, { p: [0, 0.11, -0.045] });
    for (const sx of [-1, 1]) {
      h.add(new THREE.CylinderGeometry(0.045, 0.02, 0.34, 6), hc, { p: [sx * 0.175, 0.02, 0.07], r: [0.05, 0, sx * -0.05] });
      for (const [dx, tilt] of [[0.045, 0.9], [0.015, 0.45]]) {
        h.add(new THREE.BoxGeometry(0.012, 0.05, 0.012), BELT, { p: [sx * (0.085 + dx), 0.222 - dx * 0.35, 0.18], r: [0.3, 0, sx * -tilt] });
      }
    }
    hairPivot = new THREE.Group();
    hairPivot.position.set(0, 0.1, -0.14);
    const tail = new PropBuilder();
    tail.add(new THREE.SphereGeometry(0.16, 9, 7), hc, { p: [0, -0.1, -0.02], s: [1.05, 1.3, 0.62] });
    tail.add(new THREE.SphereGeometry(0.145, 9, 7), hc, { p: [0, -0.28, -0.05], s: [1, 1.2, 0.6] });
    tail.add(new THREE.ConeGeometry(0.125, 0.3, 8), hc, { p: [0, -0.48, -0.07], r: [Math.PI, 0, 0], s: [1, 1, 0.6] });
    hairPivot.add(tail.build());
    head.add(hairPivot);
  }
  head.add(h.build());

  // Floppy hat on its own pivot so it can whip around
  const hatPivot = new THREE.Group();
  hatPivot.position.y = 0.23;
  const hb = new PropBuilder();
  hb.add(new THREE.ConeGeometry(0.17, 0.46, 8), paint(hat), { p: [0, 0.2, -0.04], r: [-0.22, 0, 0] });
  hb.add(new THREE.SphereGeometry(0.062, 7, 7), GOLD, { p: [0, 0.42, -0.1] });
  hatPivot.add(hb.build());
  head.add(hatPivot);
  torso.add(head);

  const makeArm = (side) => {
    const arm = new THREE.Group();
    arm.position.set(side * 0.2, 0.43, 0.02);
    const ab = new PropBuilder();
    ab.add(new THREE.CylinderGeometry(0.052, 0.045, 0.34, 6), t, { p: [side * -0.02, -0.04, 0.15], r: [Math.PI / 2 - 0.18, 0, 0] });
    ab.add(new THREE.SphereGeometry(0.062, 6, 6), MITT, { p: [side * -0.03, -0.07, 0.32] });
    arm.add(ab.build());
    torso.add(arm);
    return arm;
  };

  return { root, torso, head, hat: hatPivot, hair: hairPivot, legs: legPivot, leftArm: makeArm(-1), rightArm: makeArm(1) };
}
