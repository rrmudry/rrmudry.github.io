import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

/**
 * Santa's sleigh team for the Sleigh Strike: a curled sleigh with gold trim and runners,
 * Santa at the reins, a gift sack, and a team of reindeer with antlers and galloping legs.
 *
 * Built for speed: every part is merged into one geometry per color the first time it is
 * needed, and finished teams go back into a pool, so calling the sleigh in again creates
 * nothing new (no new geometry, no new materials, no shader compiles).
 * Local space: +X is forward (the way the team flies), +Y up.
 */

const MATS = {};
function mats() {
  if (MATS.red) return MATS;
  const lam = (color, extra = {}) => new THREE.MeshLambertMaterial({ color, ...extra });
  MATS.red = lam(0xdc2626);
  MATS.darkRed = lam(0x991b1b);
  MATS.gold = lam(0xfbbf24, { emissive: 0xd97706, emissiveIntensity: 0.45 });
  MATS.white = lam(0xf8fafc);
  MATS.skin = lam(0xf5c6a5);
  MATS.black = lam(0x1f2937);
  MATS.sack = lam(0x166534);
  MATS.fur = lam(0x8b5a2b);
  MATS.furLight = lam(0xd6b38a);
  MATS.rose = lam(0xf87171);
  MATS.rudolph = lam(0xef4444, { emissive: 0xff1e1e, emissiveIntensity: 2.6 });
  MATS.present1 = lam(0x3b82f6);
  MATS.present2 = lam(0xa855f7);
  MATS.rein = new THREE.LineBasicMaterial({ color: 0xfbbf24 });
  return MATS;
}

/** Collects pieces by material, then merges each material's pieces into one geometry */
class Parts {
  constructor() {
    this.byMat = new Map();
  }
  add(geo, mat, { pos = [0, 0, 0], rot = [0, 0, 0], scale = [1, 1, 1] } = {}) {
    const g = geo.index ? geo.toNonIndexed() : geo.clone();
    g.deleteAttribute('uv');
    const m = new THREE.Matrix4().compose(
      new THREE.Vector3(...pos),
      new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot)),
      new THREE.Vector3(...scale)
    );
    g.applyMatrix4(m);
    if (!this.byMat.has(mat)) this.byMat.set(mat, []);
    this.byMat.get(mat).push(g);
  }
  build() {
    return [...this.byMat].map(([mat, list]) => ({ mat, geo: mergeGeometries(list, false) }));
  }
}

const tube = (pts, r, seg = 24) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), seg, r, 6, false);
const sphere = (r, w = 12, h = 8) => new THREE.SphereGeometry(r, w, h);

let CACHE = null;
function buildCache() {
  const M = mats();

  // ---------- Sleigh + Santa (one static piece) ----------
  const s = new Parts();
  // Curled sleigh body: side profile extruded across, softly beveled
  const profile = new THREE.Shape();
  profile.moveTo(-1.25, -0.35);
  profile.lineTo(0.9, -0.35);
  profile.quadraticCurveTo(1.45, -0.3, 1.4, 0.25);
  profile.quadraticCurveTo(1.35, 0.62, 1.05, 0.5);
  profile.lineTo(0.95, 0.3);
  profile.quadraticCurveTo(0.5, 0.1, 0.1, 0.2);
  profile.lineTo(-0.7, 0.25);
  profile.lineTo(-0.88, 0.95);
  profile.quadraticCurveTo(-1.05, 1.18, -1.32, 1.0);
  profile.lineTo(-1.36, 0.2);
  profile.lineTo(-1.25, -0.35);
  const body = new THREE.ExtrudeGeometry(profile, { depth: 1.1, bevelEnabled: true, bevelSize: 0.06, bevelThickness: 0.06, bevelSegments: 2, curveSegments: 10 });
  body.translate(0, 0, -0.55);
  s.add(body, M.red);
  // Gold trim along the top edge on both sides, and gold swirls on the sides
  const trimPts = [[1.08, 0.52], [0.95, 0.3], [0.5, 0.13], [0.1, 0.22], [-0.7, 0.27], [-0.88, 0.97], [-1.12, 1.15], [-1.34, 1.0]];
  for (const z of [-0.62, 0.62]) {
    s.add(tube(trimPts.map(([x, y]) => [x, y, z]), 0.045, 40), M.gold);
    s.add(new THREE.TorusGeometry(0.2, 0.035, 6, 18, Math.PI * 1.6), M.gold, { pos: [-0.25, -0.05, z * 1.02], rot: [0, 0, 0.6] });
  }
  // Curled runners and struts
  const runPts = [[-1.35, -0.68], [1.0, -0.68], [1.55, -0.58], [1.72, -0.28], [1.55, -0.05], [1.36, -0.18]];
  for (const z of [-0.45, 0.45]) {
    s.add(tube(runPts.map(([x, y]) => [x, y, z]), 0.055, 40), M.gold);
    for (const x of [-0.85, 0.55]) s.add(new THREE.CylinderGeometry(0.035, 0.035, 0.35, 6), M.gold, { pos: [x, -0.5, z] });
  }
  // Seat cushion and back cushion
  s.add(new THREE.BoxGeometry(1.0, 0.14, 1.05), M.darkRed, { pos: [-0.3, 0.3, 0] });
  s.add(new THREE.BoxGeometry(0.14, 0.6, 1.0), M.darkRed, { pos: [-0.74, 0.62, 0], rot: [0, 0, -0.25] });
  // Gift sack with a gold drawstring and presents poking out
  s.add(sphere(0.5, 14, 10), M.sack, { pos: [-1.0, 1.05, 0], scale: [1, 1.15, 1] });
  s.add(new THREE.TorusGeometry(0.2, 0.05, 6, 14), M.gold, { pos: [-1.0, 1.55, 0], rot: [Math.PI / 2, 0, 0] });
  s.add(new THREE.BoxGeometry(0.3, 0.3, 0.3), M.present1, { pos: [-1.05, 1.72, 0.12], rot: [0.3, 0.4, 0.2] });
  s.add(new THREE.BoxGeometry(0.24, 0.24, 0.24), M.present2, { pos: [-0.92, 1.68, -0.15], rot: [-0.2, 0.7, -0.3] });
  s.add(new THREE.BoxGeometry(0.32, 0.05, 0.06), M.gold, { pos: [-1.05, 1.88, 0.12], rot: [0.3, 0.4, 0.2] });

  // Santa, sitting at the reins
  const sx = 0.05;
  for (const z of [-0.17, 0.17]) {
    s.add(new THREE.CylinderGeometry(0.13, 0.13, 0.62, 10), M.red, { pos: [sx + 0.3, 0.45, z], rot: [0, 0, Math.PI / 2 - 0.15] }); // legs
    s.add(new THREE.BoxGeometry(0.32, 0.2, 0.2), M.black, { pos: [sx + 0.68, 0.28, z] }); // boots
    s.add(new THREE.CylinderGeometry(0.15, 0.15, 0.08, 10), M.white, { pos: [sx + 0.57, 0.36, z], rot: [0, 0, Math.PI / 2] }); // fur cuffs
  }
  s.add(new THREE.CapsuleGeometry(0.34, 0.32, 6, 14), M.red, { pos: [sx, 0.86, 0], scale: [1.05, 1, 1] }); // coat
  s.add(new THREE.CylinderGeometry(0.37, 0.4, 0.12, 16), M.white, { pos: [sx, 0.5, 0] }); // coat hem fur
  s.add(new THREE.BoxGeometry(0.06, 0.5, 0.16), M.white, { pos: [sx + 0.35, 0.8, 0] }); // front fur strip
  s.add(new THREE.CylinderGeometry(0.36, 0.36, 0.1, 16), M.black, { pos: [sx, 0.72, 0] }); // belt
  s.add(new THREE.BoxGeometry(0.06, 0.14, 0.16), M.gold, { pos: [sx + 0.36, 0.72, 0] }); // buckle
  // Arms reaching forward to the reins, white cuffs, black mittens
  for (const z of [-0.36, 0.36]) {
    s.add(new THREE.CapsuleGeometry(0.1, 0.38, 4, 8), M.red, { pos: [sx + 0.22, 0.95, z], rot: [0, 0, -1.0] });
    s.add(new THREE.CylinderGeometry(0.12, 0.12, 0.07, 10), M.white, { pos: [sx + 0.42, 0.83, z * 0.9], rot: [0, 0, -1.0] });
    s.add(sphere(0.1, 8, 6), M.black, { pos: [sx + 0.52, 0.78, z * 0.85] });
  }
  // Head: face, rosy nose, eyes, big fluffy beard and mustache
  s.add(sphere(0.23, 14, 10), M.skin, { pos: [sx + 0.04, 1.36, 0] });
  s.add(sphere(0.06, 8, 6), M.rose, { pos: [sx + 0.27, 1.35, 0] });
  for (const z of [-0.08, 0.08]) {
    s.add(sphere(0.03, 6, 4), M.black, { pos: [sx + 0.23, 1.44, z] });
    s.add(sphere(0.08, 8, 6), M.white, { pos: [sx + 0.25, 1.29, z * 1.1], scale: [0.8, 0.6, 1.2] }); // mustache
  }
  s.add(sphere(0.26, 12, 8), M.white, { pos: [sx + 0.14, 1.12, 0], scale: [0.75, 1.1, 1.0] }); // beard
  s.add(sphere(0.12, 8, 6), M.white, { pos: [sx + 0.18, 0.95, 0], scale: [0.8, 1.1, 1] }); // beard tip
  // Hat: white fur brim, floppy red cone leaning back, pompom
  s.add(new THREE.TorusGeometry(0.21, 0.07, 6, 16), M.white, { pos: [sx + 0.02, 1.52, 0], rot: [Math.PI / 2, 0.15, 0] });
  s.add(new THREE.ConeGeometry(0.22, 0.55, 12), M.red, { pos: [sx - 0.1, 1.76, 0], rot: [0, 0, 0.75] });
  s.add(sphere(0.09, 8, 6), M.white, { pos: [sx - 0.32, 1.93, 0] });
  const sleigh = s.build();

  // ---------- Reindeer (body piece + two leg pivots) ----------
  const d = new Parts();
  d.add(new THREE.CapsuleGeometry(0.22, 0.55, 4, 12), M.fur, { rot: [0, 0, Math.PI / 2] }); // body
  d.add(sphere(0.2, 10, 6), M.furLight, { pos: [0.02, -0.08, 0], scale: [1.6, 0.6, 0.9] }); // belly
  d.add(new THREE.CylinderGeometry(0.1, 0.13, 0.42, 8), M.fur, { pos: [0.42, 0.22, 0], rot: [0, 0, -0.7] }); // neck
  d.add(sphere(0.16, 12, 8), M.fur, { pos: [0.6, 0.45, 0], scale: [1.15, 1, 0.95] }); // head
  d.add(sphere(0.1, 10, 6), M.furLight, { pos: [0.76, 0.4, 0], scale: [1.2, 0.85, 0.9] }); // snout
  for (const z of [-0.08, 0.08]) {
    d.add(sphere(0.028, 6, 4), M.black, { pos: [0.7, 0.52, z] }); // eyes
    d.add(new THREE.ConeGeometry(0.05, 0.16, 6), M.fur, { pos: [0.55, 0.6, z * 1.7], rot: [z > 0 ? 0.9 : -0.9, 0, 0] }); // ears
    const zs = Math.sign(z);
    d.add(tube([[0.56, 0.58, 0.06 * zs], [0.52, 0.8, 0.12 * zs], [0.42, 0.98, 0.2 * zs], [0.3, 1.06, 0.24 * zs]], 0.025, 12), M.furLight);
    d.add(tube([[0.5, 0.84, 0.13 * zs], [0.6, 0.98, 0.16 * zs], [0.62, 1.06, 0.17 * zs]], 0.02, 8), M.furLight);
    d.add(tube([[0.42, 0.98, 0.2 * zs], [0.46, 1.12, 0.25 * zs]], 0.018, 6), M.furLight);
  }
  d.add(sphere(0.07, 8, 6), M.furLight, { pos: [-0.52, 0.12, 0] }); // tail
  d.add(new THREE.TorusGeometry(0.24, 0.04, 6, 16), M.red, { pos: [0.18, 0, 0], rot: [0, Math.PI / 2, 0] }); // harness
  d.add(sphere(0.06, 8, 6), M.red, { pos: [0.18, -0.27, 0], scale: [1, 0.8, 1] }); // harness buckle
  const deerBody = d.build();
  // Nose: black for most, glowing red for Rudolph (kept separate so only Rudolph's glows)
  const noseGeo = sphere(0.055, 8, 6);
  const rudolphNoseGeo = sphere(0.08, 10, 6);

  // Legs: a pair hanging from a hip pivot, with dark hooves
  const l = new Parts();
  for (const z of [-0.1, 0.1]) {
    l.add(new THREE.CylinderGeometry(0.045, 0.035, 0.42, 6), M.fur, { pos: [0, -0.21, z] });
    l.add(new THREE.CylinderGeometry(0.045, 0.05, 0.07, 6), M.fur, { pos: [0, -0.44, z], scale: [1.15, 1, 1.15] });
  }
  const legs = l.build();

  return { sleigh, deerBody, legs, noseGeo, rudolphNoseGeo };
}

function meshesFrom(pieces, parent) {
  for (const { mat, geo } of pieces) parent.add(new THREE.Mesh(geo, mat));
}

function makeReindeer(rudolph) {
  const M = mats();
  const rd = new THREE.Group();
  meshesFrom(CACHE.deerBody, rd);
  const nose = new THREE.Mesh(rudolph ? CACHE.rudolphNoseGeo : CACHE.noseGeo, rudolph ? M.rudolph : M.black);
  nose.position.set(0.88, 0.42, 0);
  rd.add(nose);
  const front = new THREE.Group();
  front.position.set(0.3, -0.12, 0);
  meshesFrom(CACHE.legs, front);
  const back = new THREE.Group();
  back.position.set(-0.32, -0.12, 0);
  meshesFrom(CACHE.legs, back);
  rd.add(front, back);
  rd.userData.legs = [front, back];
  return rd;
}

function makeTeam(reindeerCount) {
  const group = new THREE.Group();
  meshesFrom(CACHE.sleigh, group);
  // Reindeer in pairs ahead of the sleigh; Rudolph leads on the front-left
  const reindeer = [];
  const pairs = Math.max(1, Math.round(reindeerCount / 2));
  const reinPts = [];
  for (let p = 0; p < pairs; p++) {
    const x = 2.55 + p * 1.55;
    for (const z of [-0.42, 0.42]) {
      const rd = makeReindeer(p === pairs - 1 && z > 0);
      rd.position.set(x + (z > 0 ? 0.2 : 0), 0.2, z);
      group.add(rd);
      reindeer.push(rd);
      // A rein from Santa's hands to each harness
      reinPts.push(0.57, 0.78, z * 0.6, rd.position.x + 0.18, 0.25, z);
    }
  }
  const reinGeo = new THREE.BufferGeometry();
  reinGeo.setAttribute('position', new THREE.Float32BufferAttribute(reinPts, 3));
  group.add(new THREE.LineSegments(reinGeo, mats().rein));
  group.userData.reindeer = reindeer;
  group.userData.reindeerCount = reindeerCount;
  return group;
}

const POOL = new Map();

/** A sleigh team ready to fly (from the pool when one is free) */
export function getSleighTeam(reindeerCount) {
  if (!CACHE) CACHE = buildCache();
  const free = POOL.get(reindeerCount);
  const team = free?.pop() || makeTeam(reindeerCount);
  team.rotation.set(0, 0, 0);
  return team;
}

/** Return a finished team so the next Sleigh Strike reuses it */
export function releaseSleighTeam(team) {
  team.removeFromParent();
  const n = team.userData.reindeerCount;
  if (!POOL.has(n)) POOL.set(n, []);
  POOL.get(n).push(team);
}

/** Build the shared parts ahead of time (call during loading so the first strike doesn't hitch) */
export function prewarmSleigh() {
  if (!CACHE) CACHE = buildCache();
  for (const n of [2, 4, 6]) releaseSleighTeam(getSleighTeam(n));
}

/** Galloping legs and bobbing for a flying team */
export function animateSleighTeam(team, t) {
  team.userData.reindeer.forEach((rd, idx) => {
    const ph = t * 14 + idx * 1.6;
    rd.position.y = 0.2 + Math.sin(ph) * 0.16;
    rd.rotation.z = Math.cos(ph) * 0.1;
    const [front, back] = rd.userData.legs;
    front.rotation.z = Math.sin(ph) * 0.9 + 0.3;
    back.rotation.z = -Math.sin(ph) * 0.9 - 0.3;
  });
}
