import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

const ENEMY_PROTOTYPE_CACHE = new Map();

function addShadows(group) {
  group.traverse((obj) => {
    if (obj.isMesh) {
      obj.castShadow = true;
      obj.receiveShadow = false;
    }
  });
}

function toFastMaterial(mat) {
  if (!mat || !mat.isMeshStandardMaterial) return mat;
  return new THREE.MeshLambertMaterial({
    color: mat.color.clone(),
    emissive: mat.emissive ? mat.emissive.clone() : new THREE.Color(0x000000),
    emissiveIntensity: mat.emissiveIntensity ?? 1,
    transparent: mat.transparent,
    opacity: mat.opacity,
    side: mat.side,
    flatShading: mat.flatShading,
    depthWrite: mat.depthWrite,
    blending: mat.blending
  });
}

function materialKey(mat) {
  const c = mat.color ? mat.color.getHexString() : 'ffffff';
  const e = mat.emissive ? mat.emissive.getHexString() : '000000';
  const ei = (mat.emissiveIntensity ?? 1).toFixed(2);
  return `${mat.type}|${c}|${e}|${ei}|${mat.transparent ? 1 : 0}|${(mat.opacity ?? 1).toFixed(2)}|${mat.side}|${mat.flatShading ? 1 : 0}|${mat.depthWrite ? 1 : 0}|${mat.blending}`;
}

function normalizeGeoForMerge(geo, matrix) {
  const g = geo.index ? geo.toNonIndexed() : geo.clone();
  g.applyMatrix4(matrix);
  // Keep only position and normal so all primitives merge cleanly
  for (const attr of Object.keys(g.attributes)) {
    if (attr !== 'position' && attr !== 'normal') {
      g.deleteAttribute(attr);
    }
  }
  if (!g.attributes.normal) g.computeVertexNormals();
  return g;
}

function isDescendantOf(obj, ancestor) {
  if (!ancestor) return false;
  let cur = obj;
  while (cur) {
    if (cur === ancestor) return true;
    cur = cur.parent;
  }
  return false;
}

function mergeGroupMeshes(rootGroup, excludeSubtrees = []) {
  rootGroup.updateMatrixWorld(true);
  const invRoot = new THREE.Matrix4().copy(rootGroup.matrixWorld).invert();
  const buckets = new Map();
  const toDispose = [];

  rootGroup.traverse((obj) => {
    if (!obj.isMesh || !obj.geometry || !obj.material) return;
    if (excludeSubtrees.some((sub) => isDescendantOf(obj, sub))) return;

    const fastMat = toFastMaterial(obj.material);
    const key = materialKey(fastMat);
    let bucket = buckets.get(key);
    if (!bucket) {
      bucket = { mat: fastMat, geos: [], castShadow: false };
      buckets.set(key, bucket);
    }
    const relMatrix = new THREE.Matrix4().multiplyMatrices(invRoot, obj.matrixWorld);
    bucket.geos.push(normalizeGeoForMerge(obj.geometry, relMatrix));
    if (obj.castShadow) bucket.castShadow = true;
    toDispose.push(obj);
  });

  const mergedGroup = new THREE.Group();
  for (const bucket of buckets.values()) {
    const mergedGeo = mergeGeometries(bucket.geos, false);
    bucket.geos.forEach((g) => g.dispose());
    if (!mergedGeo) continue;
    const mesh = new THREE.Mesh(mergedGeo, bucket.mat);
    mesh.castShadow = bucket.castShadow;
    mesh.receiveShadow = false;
    mesh.userData.sharedAsset = true;
    mergedGroup.add(mesh);
  }

  // Dispose original unmerged geometries/materials from the temporary build
  const seenG = new Set();
  const seenM = new Set();
  for (const obj of toDispose) {
    if (obj.geometry && !seenG.has(obj.geometry)) {
      obj.geometry.dispose();
      seenG.add(obj.geometry);
    }
    if (obj.material && !seenM.has(obj.material)) {
      obj.material.dispose();
      seenM.add(obj.material);
    }
  }
  return mergedGroup;
}

function optimizeEnemyPrototype(built) {
  const wingExcludes = [];
  if (built.wingLeft) wingExcludes.push(built.wingLeft);
  if (built.wingRight) wingExcludes.push(built.wingRight);

  const optimizedRoot = mergeGroupMeshes(built.root, wingExcludes);

  let hasWings = false;
  if (built.wingLeft) {
    hasWings = true;
    const mergedLeft = mergeGroupMeshes(built.wingLeft);
    mergedLeft.position.copy(built.wingLeft.position);
    mergedLeft.rotation.copy(built.wingLeft.rotation);
    mergedLeft.scale.copy(built.wingLeft.scale);
    mergedLeft.name = '__wingLeft';
    optimizedRoot.add(mergedLeft);
  }
  if (built.wingRight) {
    hasWings = true;
    const mergedRight = mergeGroupMeshes(built.wingRight);
    mergedRight.position.copy(built.wingRight.position);
    mergedRight.rotation.copy(built.wingRight.rotation);
    mergedRight.scale.copy(built.wingRight.scale);
    mergedRight.name = '__wingRight';
    optimizedRoot.add(mergedRight);
  }

  return {
    root: optimizedRoot,
    height: built.height,
    isFloating: !!built.isFloating,
    flapSpeed: built.flapSpeed || 10,
    hasWings
  };
}

/**
 * Builds a realistic curved, ribbed, tapered horn ending in a sharp pointed tip.
 * side: -1 (left) or +1 (right)
 */
function createCurvedPointedHorn({
  side = 1,
  scale = 1.0,
  mat,
  ridgeMat = null,
  curlOut = 0.55,
  sweepBack = 0.72,
  rise = 0.75,
  tipHook = 0.35
}) {
  const hornGroup = new THREE.Group();
  const points = [
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(side * 0.14 * scale, 0.28 * rise * scale, -0.04 * scale),
    new THREE.Vector3(side * 0.34 * curlOut * scale, 0.58 * rise * scale, -0.22 * sweepBack * scale),
    new THREE.Vector3(side * 0.58 * curlOut * scale, 0.68 * rise * scale, -0.52 * sweepBack * scale),
    new THREE.Vector3(side * 0.76 * curlOut * scale, (0.58 * rise + tipHook * 0.45) * scale, -0.78 * sweepBack * scale),
    new THREE.Vector3(side * 0.88 * curlOut * scale, (0.48 * rise + tipHook * 0.85) * scale, -0.68 * sweepBack * scale)
  ];

  const curve = new THREE.CatmullRomCurve3(points);
  const segs = 12;
  const baseR = 0.115 * scale;
  const up = new THREE.Vector3(0, 1, 0);

  for (let i = 0; i < segs; i++) {
    const t0 = i / segs;
    const t1 = (i + 1) / segs;
    const p0 = curve.getPoint(t0);
    const p1 = curve.getPoint(t1);
    const dir = new THREE.Vector3().subVectors(p1, p0);
    const len = dir.length();

    // Smooth taper down to a razor-sharp pointed tip at the final segment
    const r0 = baseR * Math.pow(1 - t0, 0.82);
    const r1 = i === segs - 1 ? 0.004 * scale : baseR * Math.pow(1 - t1, 0.82);

    const segGeo = new THREE.CylinderGeometry(r1, r0, len * 1.08, 8);
    const segMesh = new THREE.Mesh(segGeo, mat);
    segMesh.position.copy(p0).add(p1).multiplyScalar(0.5);
    segMesh.quaternion.setFromUnitVectors(up, dir.clone().normalize());
    hornGroup.add(segMesh);

    // Subtle bone growth ridges along the lower-mid horn
    if (ridgeMat && i >= 1 && i <= 6 && i % 2 === 1) {
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(r0 * 1.02, r0 * 0.14, 5, 10),
        ridgeMat
      );
      ring.position.copy(p0);
      ring.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), dir.clone().normalize());
      hornGroup.add(ring);
    }
  }

  return hornGroup;
}

function buildRawEnemyModel(typeId) {
  switch (typeId) {
    case 'imp':
      return buildImp();
    case 'gingerbread':
      return buildGingerbread();
    case 'wraith':
      return buildWraith();
    case 'coalGolem':
      return buildCoalGolem();
    case 'coalMini':
      return buildCoalMini();
    case 'acolyte':
      return buildAcolyte();
    case 'snowBat':
      return buildSnowBat();
    case 'krampusCrow':
      return buildKrampusCrow();
    case 'evilSnowman':
      return buildEvilSnowman();
    case 'krampus':
      return buildKrampusBoss();
    default:
      return buildImp();
  }
}

export function buildEnemyModel(typeId) {
  let proto = ENEMY_PROTOTYPE_CACHE.get(typeId);
  if (!proto) {
    proto = optimizeEnemyPrototype(buildRawEnemyModel(typeId));
    ENEMY_PROTOTYPE_CACHE.set(typeId, proto);
  }
  const root = proto.root.clone(true);
  return {
    root,
    height: proto.height,
    isFloating: proto.isFloating,
    flapSpeed: proto.flapSpeed,
    wingLeft: proto.hasWings ? root.getObjectByName('__wingLeft') : null,
    wingRight: proto.hasWings ? root.getObjectByName('__wingRight') : null
  };
}

/* ============================================================
   1. NAUGHTY IMP (Mischievous goblin face, toothy grin, curved pointed horns)
   ============================================================ */
function buildImp() {
  const root = new THREE.Group();
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.55 });
  const darkSkinMat = new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.6 });
  const vestMat = new THREE.MeshStandardMaterial({ color: 0x374151, roughness: 0.72 });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.8 });
  const hornMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.38 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.8, roughness: 0.25 });
  const eyeMat = new THREE.MeshStandardMaterial({
    color: 0xfef08a,
    emissive: 0xfacc15,
    emissiveIntensity: 2.2
  });

  // Legs
  for (const sx of [-0.14, 0.14]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.07, 0.35, 7), vestMat);
    leg.position.set(sx, 0.18, 0);
    root.add(leg);
  }

  // Torso tunic + gold belt
  const torso = new THREE.Mesh(new THREE.ConeGeometry(0.36, 0.68, 8), vestMat);
  torso.position.y = 0.54;
  root.add(torso);

  const belt = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.055, 6, 14), goldMat);
  belt.rotation.x = Math.PI / 2;
  belt.position.y = 0.45;
  root.add(belt);

  // Proper mischievous goblin arms attached at the shoulders with bent elbows & clawed hands
  for (const sx of [-1, 1]) {
    const shoulder = new THREE.Mesh(new THREE.SphereGeometry(0.08, 7, 7), vestMat);
    shoulder.position.set(sx * 0.2, 0.72, 0);
    root.add(shoulder);

    const upperArm = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.048, 0.24, 7), skinMat);
    upperArm.position.set(sx * 0.27, 0.61, 0.04);
    upperArm.rotation.z = sx * 0.42;
    upperArm.rotation.x = -0.35;
    root.add(upperArm);

    const forearm = new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.04, 0.22, 7), skinMat);
    forearm.position.set(sx * 0.3, 0.56, 0.19);
    forearm.rotation.x = Math.PI / 2 - 0.25;
    forearm.rotation.z = sx * -0.18;
    root.add(forearm);

    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.058, 7, 7), skinMat);
    hand.position.set(sx * 0.28, 0.57, 0.3);
    root.add(hand);
  }

  // Sculpted Goblin Head
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.28, 12, 10), skinMat);
  head.scale.set(1.0, 0.96, 1.08);
  head.position.y = 0.98;
  root.add(head);

  // Pointy goblin chin + upturned nose
  const chin = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.2, 6), skinMat);
  chin.rotation.x = Math.PI * 0.78;
  chin.position.set(0, 0.82, 0.22);
  root.add(chin);

  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.065, 0.18, 6), darkSkinMat);
  nose.rotation.x = Math.PI / 2 - 0.25;
  nose.position.set(0, 0.97, 0.33);
  root.add(nose);

  // Mischievous wide dark grin + tiny white fangs
  const mouth = new THREE.Mesh(
    new THREE.BoxGeometry(0.22, 0.055, 0.06),
    new THREE.MeshStandardMaterial({ color: 0x18181b })
  );
  mouth.position.set(0, 0.88, 0.25);
  root.add(mouth);

  for (const sx of [-0.07, 0.07]) {
    const fang = new THREE.Mesh(new THREE.ConeGeometry(0.025, 0.07, 4), trimMat);
    fang.rotation.x = Math.PI;
    fang.position.set(sx, 0.89, 0.28);
    root.add(fang);
  }

  // Pointed ears, furrowed brows, glowing eyes & curved pointed devil horns
  for (const sx of [-1, 1]) {
    const ear = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.28, 5), skinMat);
    ear.position.set(sx * 0.31, 1.02, -0.02);
    ear.rotation.z = sx * -0.85;
    root.add(ear);

    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.052, 6, 6), eyeMat);
    eye.scale.set(1.2, 0.8, 1);
    eye.position.set(sx * 0.11, 1.02, 0.25);
    root.add(eye);

    const brow = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.04, 0.06), darkSkinMat);
    brow.position.set(sx * 0.11, 1.08, 0.26);
    brow.rotation.z = sx * 0.32;
    root.add(brow);

    const horn = createCurvedPointedHorn({
      side: sx,
      scale: 0.48,
      mat: hornMat,
      curlOut: 0.65,
      sweepBack: 0.55,
      rise: 0.85,
      tipHook: 0.45
    });
    horn.position.set(sx * 0.13, 1.18, 0.05);
    root.add(horn);
  }

  // Crooked stolen Santa cap with crisp white trim & pom
  const capTrim = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.05, 6, 12), trimMat);
  capTrim.rotation.x = Math.PI / 2;
  capTrim.position.set(0.04, 1.18, -0.04);
  root.add(capTrim);

  const cap = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.38, 7), skinMat);
  cap.position.set(0.1, 1.37, -0.08);
  cap.rotation.z = -0.35;
  root.add(cap);

  const pom = new THREE.Mesh(new THREE.SphereGeometry(0.075, 6, 6), trimMat);
  pom.position.set(0.18, 1.54, -0.1);
  root.add(pom);

  addShadows(root);
  return { root, height: 1.55 };
}

/* ============================================================
   2. GINGERBREAD BRUTE (Angry V-brow, jagged icing grimace, candy club)
   ============================================================ */
function buildGingerbread() {
  const root = new THREE.Group();
  const cookieMat = new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.78 });
  const icingMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: 0xe2e8f0,
    emissiveIntensity: 0.15,
    roughness: 0.35
  });
  const gumdropMat = new THREE.MeshStandardMaterial({
    color: 0xef4444,
    emissive: 0xdc2626,
    emissiveIntensity: 0.7
  });
  const greenDrop = new THREE.MeshStandardMaterial({
    color: 0x22c55e,
    emissive: 0x16a34a,
    emissiveIntensity: 0.45
  });

  // Legs
  for (const sx of [-0.22, 0.22]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.45, 0.34), cookieMat);
    leg.position.set(sx, 0.22, 0);
    root.add(leg);
  }

  // Chunky gingerbread torso + icing collar
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.92, 0.4), cookieMat);
  body.position.y = 0.86;
  root.add(body);

  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.06, 6, 14), icingMat);
  collar.rotation.x = Math.PI / 2;
  collar.position.y = 1.32;
  root.add(collar);

  // Head + sculpted angry icing face
  const head = new THREE.Mesh(new THREE.CylinderGeometry(0.39, 0.39, 0.38, 14), cookieMat);
  head.rotation.x = Math.PI / 2;
  head.position.y = 1.58;
  root.add(head);

  for (const sx of [-1, 1]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.065, 6, 6), gumdropMat);
    eye.position.set(sx * 0.14, 1.62, 0.21);
    root.add(eye);

    // Furious angled V-shaped icing eyebrows
    const brow = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.065, 0.07), icingMat);
    brow.position.set(sx * 0.14, 1.73, 0.22);
    brow.rotation.z = sx * 0.38;
    root.add(brow);
  }

  // Gumdrop nose + jagged angry icing frown
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.055, 6, 6), greenDrop);
  nose.position.set(0, 1.54, 0.22);
  root.add(nose);

  const frown = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.032, 5, 10, Math.PI), icingMat);
  frown.position.set(0, 1.39, 0.21);
  root.add(frown);

  // Gumdrop armor buttons
  const btn1 = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 8), gumdropMat);
  btn1.position.set(0, 1.02, 0.22);
  root.add(btn1);
  const btn2 = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 8), greenDrop);
  btn2.position.set(0, 0.72, 0.22);
  root.add(btn2);

  // Arms & candy-cane club
  for (const sx of [-0.58, 0.58]) {
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.68, 0.28), cookieMat);
    arm.position.set(sx, 0.95, 0.08);
    arm.rotation.z = sx > 0 ? -0.25 : 0.25;
    root.add(arm);
  }
  const club = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.95, 8), icingMat);
  club.position.set(0.68, 1.05, 0.34);
  club.rotation.x = 0.55;
  root.add(club);

  addShadows(root);
  return { root, height: 2.05 };
}

/* ============================================================
   3. FROST WRAITH (Gaunt icy skull-mask inside hooded cloak)
   ============================================================ */
function buildWraith() {
  const root = new THREE.Group();
  const cloakMat = new THREE.MeshStandardMaterial({
    color: 0x4f46e5,
    emissive: 0x3730a3,
    emissiveIntensity: 0.65,
    transparent: true,
    opacity: 0.9,
    roughness: 0.35
  });
  const maskMat = new THREE.MeshStandardMaterial({
    color: 0xe0f2fe,
    emissive: 0x7dd3fc,
    emissiveIntensity: 0.5,
    roughness: 0.25
  });
  const frostTrimMat = new THREE.MeshStandardMaterial({
    color: 0xa5f3fc,
    emissive: 0x38bdf8,
    emissiveIntensity: 1.5
  });
  const eyeMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: 0x22d3ee,
    emissiveIntensity: 2.8
  });

  const cloak = new THREE.Mesh(new THREE.ConeGeometry(0.52, 1.48, 9), cloakMat);
  cloak.position.y = 0.96;
  root.add(cloak);

  const hem = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.055, 6, 16), frostTrimMat);
  hem.rotation.x = Math.PI / 2;
  hem.position.y = 0.26;
  root.add(hem);

  const shoulders = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.06, 6, 14), frostTrimMat);
  shoulders.rotation.x = Math.PI / 2;
  shoulders.position.y = 1.38;
  root.add(shoulders);

  // Draped pointed cowl hood
  const hood = new THREE.Mesh(new THREE.SphereGeometry(0.36, 10, 10), cloakMat);
  hood.scale.set(1.0, 1.15, 1.1);
  hood.position.set(0, 1.68, -0.04);
  root.add(hood);

  // Gaunt icy spectral skull mask peeking out of hood
  const faceMask = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.44, 6), maskMat);
  faceMask.rotation.x = Math.PI;
  faceMask.position.set(0, 1.62, 0.16);
  root.add(faceMask);

  // Slanted glowing cyan spectral eye slits + hollow mouth
  for (const sx of [-1, 1]) {
    const eye = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.045, 0.06), eyeMat);
    eye.position.set(sx * 0.1, 1.68, 0.31);
    eye.rotation.z = sx * 0.28;
    root.add(eye);
  }
  const hollowMouth = new THREE.Mesh(
    new THREE.BoxGeometry(0.12, 0.09, 0.06),
    new THREE.MeshStandardMaterial({ color: 0x0f172a })
  );
  hollowMouth.position.set(0, 1.5, 0.26);
  root.add(hollowMouth);

  // Floating ice shards around waist
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2;
    const shard = new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 0), frostTrimMat);
    shard.scale.set(0.5, 1.7, 0.5);
    shard.position.set(Math.cos(a) * 0.56, 0.85, Math.sin(a) * 0.56);
    root.add(shard);
  }

  addShadows(root);
  return { root, height: 2.1, isFloating: true };
}

/* ============================================================
   4. COAL GOLEM (Chiseled rocky brow, sunken magma eyes, furnace jaw!)
   ============================================================ */
function buildCoalGolem() {
  const root = new THREE.Group();
  const coalMat = new THREE.MeshStandardMaterial({
    color: 0x3b4252,
    emissive: 0x1e1b24,
    emissiveIntensity: 0.25,
    roughness: 0.65,
    metalness: 0.28,
    flatShading: true
  });
  const magmaMat = new THREE.MeshStandardMaterial({
    color: 0xffa500,
    emissive: 0xff5500,
    emissiveIntensity: 2.4,
    roughness: 0.2
  });

  // Heavy boulder legs with glowing magma knee joints
  for (const sx of [-0.36, 0.36]) {
    const leg = new THREE.Mesh(new THREE.DodecahedronGeometry(0.3, 0), coalMat);
    leg.scale.set(0.9, 1.35, 0.9);
    leg.position.set(sx, 0.35, 0);
    root.add(leg);

    const knee = new THREE.Mesh(new THREE.SphereGeometry(0.12, 6, 6), magmaMat);
    knee.position.set(sx, 0.55, 0.2);
    root.add(knee);
  }

  // Hulking jagged torso
  const torso = new THREE.Mesh(new THREE.DodecahedronGeometry(0.76, 0), coalMat);
  torso.position.y = 1.15;
  torso.scale.set(1.18, 1.05, 0.92);
  root.add(torso);

  const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.36, 0), magmaMat);
  core.position.set(0, 1.18, 0.52);
  root.add(core);

  for (const sx of [-0.45, 0.45]) {
    const crack = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.45, 0.22), magmaMat);
    crack.position.set(sx, 1.28, 0.38);
    crack.rotation.z = sx > 0 ? -0.45 : 0.45;
    root.add(crack);
  }

  // Massive boulder shoulders + glowing magma fists
  for (const sx of [-0.92, 0.92]) {
    const shoulder = new THREE.Mesh(new THREE.DodecahedronGeometry(0.36, 0), coalMat);
    shoulder.position.set(sx * 0.88, 1.48, 0.05);
    root.add(shoulder);

    const fist = new THREE.Mesh(new THREE.DodecahedronGeometry(0.34, 0), coalMat);
    fist.position.set(sx, 0.82, 0.24);
    root.add(fist);

    const knuckle = new THREE.Mesh(new THREE.SphereGeometry(0.14, 6, 6), magmaMat);
    knuckle.position.set(sx, 0.82, 0.48);
    root.add(knuckle);
  }

  // Sculpted jagged boulder head + overhanging brow + glowing furnace jaw
  const head = new THREE.Mesh(new THREE.DodecahedronGeometry(0.4, 0), coalMat);
  head.scale.set(1.05, 1.0, 1.1);
  head.position.y = 1.98;
  root.add(head);

  const browRidge = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.16, 0.32), coalMat);
  browRidge.position.set(0, 2.13, 0.24);
  root.add(browRidge);

  const jaw = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.16, 0.34), coalMat);
  jaw.position.set(0, 1.76, 0.22);
  root.add(jaw);

  const furnaceMouth = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.1, 0.26), magmaMat);
  furnaceMouth.position.set(0, 1.86, 0.27);
  root.add(furnaceMouth);

  for (const sx of [-0.15, 0.15]) {
    const eye = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.075, 0.08), magmaMat);
    eye.position.set(sx, 2.02, 0.36);
    eye.rotation.z = sx > 0 ? 0.2 : -0.2;
    root.add(eye);
  }

  addShadows(root);
  return { root, height: 2.45 };
}

/* ============================================================
   4b. MINI COAL GOLEM (Exposed glowing magma core fractured from Coal Golem)
   ============================================================ */
function buildCoalMini() {
  const root = new THREE.Group();
  const coalMat = new THREE.MeshStandardMaterial({
    color: 0x3b4252,
    emissive: 0x2a120a,
    emissiveIntensity: 0.35,
    roughness: 0.62,
    metalness: 0.28,
    flatShading: true
  });
  const magmaMat = new THREE.MeshStandardMaterial({
    color: 0xffb700,
    emissive: 0xff4500,
    emissiveIntensity: 2.6,
    roughness: 0.2
  });

  const body = new THREE.Mesh(new THREE.DodecahedronGeometry(0.58, 0), coalMat);
  body.position.y = 0.72;
  body.scale.set(1.1, 0.95, 0.95);
  root.add(body);

  const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.36, 0), magmaMat);
  core.position.set(0, 0.74, 0.34);
  root.add(core);

  for (const sx of [-0.26, 0.26]) {
    const foot = new THREE.Mesh(new THREE.DodecahedronGeometry(0.2, 0), coalMat);
    foot.position.set(sx, 0.2, 0.05);
    root.add(foot);
  }

  for (const sx of [-0.62, 0.62]) {
    const fist = new THREE.Mesh(new THREE.DodecahedronGeometry(0.22, 0), coalMat);
    fist.position.set(sx, 0.65, 0.22);
    root.add(fist);
    const glow = new THREE.Mesh(new THREE.SphereGeometry(0.11, 6, 6), magmaMat);
    glow.position.set(sx, 0.65, 0.38);
    root.add(glow);
  }

  // Angry rocky brow & slanted magma eyes
  const brow = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.12, 0.24), coalMat);
  brow.position.set(0, 1.06, 0.35);
  root.add(brow);

  for (const sx of [-0.15, 0.15]) {
    const eye = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.07, 0.08), magmaMat);
    eye.position.set(sx, 0.96, 0.44);
    eye.rotation.z = sx > 0 ? 0.25 : -0.25;
    root.add(eye);
  }

  addShadows(root);
  return { root, height: 1.45 };
}

/* ============================================================
   5. KRAMPUS ACOLYTE (Sculpted Goat Face, Muzzle, Ears, Goatee & Pointed Curved Horns!)
   ============================================================ */
function buildAcolyte() {
  const root = new THREE.Group();
  const furMat = new THREE.MeshStandardMaterial({ color: 0x6b4c3b, roughness: 0.78 });
  const darkFurMat = new THREE.MeshStandardMaterial({ color: 0x452f23, roughness: 0.82 });
  const snowMantleMat = new THREE.MeshStandardMaterial({ color: 0xdbeafe, roughness: 0.75 });
  const bellMat = new THREE.MeshStandardMaterial({
    color: 0xfbbf24,
    emissive: 0xd97706,
    emissiveIntensity: 0.7,
    metalness: 0.85,
    roughness: 0.2
  });
  const hornMat = new THREE.MeshStandardMaterial({ color: 0xe7e5e4, roughness: 0.42 });
  const hornRidgeMat = new THREE.MeshStandardMaterial({ color: 0xa8a29e, roughness: 0.55 });
  const noseMat = new THREE.MeshStandardMaterial({ color: 0x1c1917, roughness: 0.5 });
  const eyeMat = new THREE.MeshStandardMaterial({
    color: 0xfef08a,
    emissive: 0xf59e0b,
    emissiveIntensity: 2.3
  });

  // Furred cloak body
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.56, 1.38, 9), furMat);
  body.position.y = 0.74;
  root.add(body);

  // Frost-dusted shoulder capelet
  const mantle = new THREE.Mesh(new THREE.ConeGeometry(0.55, 0.42, 9), snowMantleMat);
  mantle.position.y = 1.34;
  root.add(mantle);

  // Sculpted Goat Head Group
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 1.7, 0.04);
  root.add(headGroup);

  // Cranium (slightly elongated front-to-back like a goat skull)
  const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.3, 12, 10), furMat);
  cranium.scale.set(0.92, 0.96, 1.15);
  headGroup.add(cranium);

  // Forward-projecting tapered goat snout / muzzle
  const snout = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.22, 0.44, 8), darkFurMat);
  snout.rotation.x = Math.PI / 2 + 0.18;
  snout.position.set(0, -0.07, 0.3);
  headGroup.add(snout);

  // Goat nose bridge & dark muzzle tip
  const noseTip = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), noseMat);
  noseTip.scale.set(1.15, 0.78, 0.8);
  noseTip.position.set(0, -0.08, 0.51);
  headGroup.add(noseTip);

  // Lower jaw & scraggly white-tipped goat beard
  const jaw = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.1, 0.28), darkFurMat);
  jaw.position.set(0, -0.18, 0.28);
  headGroup.add(jaw);

  const goatee = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.34, 6), snowMantleMat);
  goatee.rotation.x = Math.PI;
  goatee.position.set(0, -0.34, 0.32);
  headGroup.add(goatee);

  // Furrowed brow ridges, slanted glowing amber goat eyes, drooping goat ears & curved pointed horns!
  for (const sx of [-1, 1]) {
    const brow = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.06, 0.16), darkFurMat);
    brow.position.set(sx * 0.15, 0.11, 0.24);
    brow.rotation.z = sx * 0.28;
    headGroup.add(brow);

    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), eyeMat);
    eye.scale.set(1.15, 0.75, 0.9);
    eye.position.set(sx * 0.16, 0.04, 0.26);
    headGroup.add(eye);

    // Drooping pointed goat ears sticking out & down from sides of skull
    const ear = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.32, 5), darkFurMat);
    ear.position.set(sx * 0.34, -0.02, -0.02);
    ear.rotation.z = sx * -2.1;
    ear.rotation.y = sx * -0.2;
    headGroup.add(ear);

    // Sweeping pointed curved ram/goat horns!
    const horn = createCurvedPointedHorn({
      side: sx,
      scale: 0.85,
      mat: hornMat,
      ridgeMat: hornRidgeMat,
      curlOut: 0.7,
      sweepBack: 0.85,
      rise: 0.78,
      tipHook: 0.28
    });
    horn.position.set(sx * 0.14, 0.22, -0.02);
    headGroup.add(horn);
  }

  // Gleaming golden jingle-bell collar & hanging bells
  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.065, 6, 14), bellMat);
  collar.rotation.x = Math.PI / 2;
  collar.position.y = 1.36;
  root.add(collar);

  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const bell = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), bellMat);
    bell.position.set(Math.cos(a) * 0.42, 1.22, Math.sin(a) * 0.42);
    root.add(bell);
  }

  addShadows(root);
  return { root, height: 2.35 };
}

/* ============================================================
   6. KRAMPUS (BOSS) — Iconic Goat-Demon Face, Snarling Fanged Jaw,
      Curling Red Tongue & Massive Pointed Curved Horns!
   ============================================================ */
function buildKrampusBoss() {
  const root = new THREE.Group();
  const furMat = new THREE.MeshStandardMaterial({
    color: 0x3b2f2f,
    emissive: 0x1a0b0b,
    emissiveIntensity: 0.35,
    roughness: 0.75
  });
  const frostFurMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.72 });
  const skinMat = new THREE.MeshStandardMaterial({
    color: 0xb91c1c,
    emissive: 0x450a0a,
    emissiveIntensity: 0.42,
    roughness: 0.48
  });
  const darkRedMat = new THREE.MeshStandardMaterial({ color: 0x7f1d1d, roughness: 0.55 });
  const hornMat = new THREE.MeshStandardMaterial({
    color: 0xd6d3d1,
    roughness: 0.36,
    metalness: 0.22
  });
  const hornRidgeMat = new THREE.MeshStandardMaterial({ color: 0x57534e, roughness: 0.6 });
  const fangMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.25 });
  const tongueMat = new THREE.MeshStandardMaterial({
    color: 0xf43f5e,
    emissive: 0x9f1239,
    emissiveIntensity: 0.45,
    roughness: 0.3
  });
  const chainMat = new THREE.MeshStandardMaterial({
    color: 0xcbd5e1,
    metalness: 0.9,
    roughness: 0.22
  });
  const fireMat = new THREE.MeshStandardMaterial({
    color: 0xffaa00,
    emissive: 0xff3b00,
    emissiveIntensity: 2.6
  });
  const basketMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.8 });

  // Massive furred legs
  for (const sx of [-0.42, 0.42]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.2, 0.75, 8), furMat);
    leg.position.set(sx, 0.38, 0);
    root.add(leg);
  }

  // Massive furred torso & coat
  const coat = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.92, 1.65, 10), furMat);
  coat.position.y = 1.22;
  root.add(coat);

  // Broad shoulders + frost-dusted collar
  const shoulders = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.56, 0.88), furMat);
  shoulders.position.y = 1.98;
  root.add(shoulders);

  const furCollar = new THREE.Mesh(new THREE.TorusGeometry(0.76, 0.18, 8, 16), frostFurMat);
  furCollar.rotation.x = Math.PI / 2;
  furCollar.position.y = 2.18;
  root.add(furCollar);

  // Gleaming silver iron chains criss-crossing his chest
  for (const tilt of [0.65, -0.65]) {
    const chain = new THREE.Mesh(new THREE.TorusGeometry(0.78, 0.085, 6, 16), chainMat);
    chain.position.set(0, 1.52, 0.12);
    chain.rotation.y = tilt * 0.4;
    chain.rotation.x = 0.65;
    root.add(chain);
  }

  // Wicker naughty-list basket with stolen gifts
  const basket = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.38, 1.15, 8), basketMat);
  basket.position.set(0, 1.78, -0.72);
  basket.rotation.x = -0.2;
  root.add(basket);

  const giftColors = [0xef4444, 0x22c55e, 0x38bdf8];
  giftColors.forEach((col, i) => {
    const g = new THREE.Mesh(
      new THREE.BoxGeometry(0.32, 0.32, 0.32),
      new THREE.MeshStandardMaterial({ color: col, roughness: 0.4 })
    );
    g.position.set((i - 1) * 0.24, 2.38, -0.78 + (i % 2) * 0.14);
    g.rotation.y = i * 0.7;
    root.add(g);
  });

  // Sculpted Demonic Goat-Head Group
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 2.64, 0.08);
  root.add(headGroup);

  // Elongated demonic cranium
  const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.42, 12, 12), skinMat);
  cranium.scale.set(0.95, 1.0, 1.18);
  headGroup.add(cranium);

  // Heavy goat-demon muzzle/snout projecting forward
  const snout = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.3, 0.62, 8), skinMat);
  snout.rotation.x = Math.PI / 2 + 0.16;
  snout.position.set(0, -0.06, 0.42);
  headGroup.add(snout);

  // Dark flared snout nose tip
  const nose = new THREE.Mesh(
    new THREE.SphereGeometry(0.15, 8, 8),
    new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.45 })
  );
  nose.scale.set(1.25, 0.75, 0.75);
  nose.position.set(0, -0.06, 0.72);
  headGroup.add(nose);

  // Open snarling lower jaw + white fangs + iconic long curling Krampus tongue!
  const lowerJaw = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.14, 0.46), darkRedMat);
  lowerJaw.position.set(0, -0.28, 0.36);
  lowerJaw.rotation.x = 0.28;
  headGroup.add(lowerJaw);

  for (const sx of [-0.12, 0.12]) {
    const upperFang = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.15, 5), fangMat);
    upperFang.rotation.x = Math.PI;
    upperFang.position.set(sx, -0.18, 0.56);
    headGroup.add(upperFang);

    const lowerFang = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.11, 5), fangMat);
    lowerFang.position.set(sx * 0.85, -0.23, 0.52);
    headGroup.add(lowerFang);
  }

  // Iconic curling red Krampus tongue hanging out of the snarling jaw
  const tongue = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.075, 0.45, 7), tongueMat);
  tongue.position.set(0.04, -0.34, 0.62);
  tongue.rotation.x = 0.62;
  tongue.rotation.z = -0.18;
  headGroup.add(tongue);

  // Shaggy frost-white goat beard under chin
  const beard = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.58, 6), frostFurMat);
  beard.rotation.x = Math.PI;
  beard.position.set(0, -0.58, 0.38);
  headGroup.add(beard);

  // Furrowed demonic brows, blazing eyes, pointed goat ears & massive curved pointed horns!
  for (const sx of [-1, 1]) {
    const brow = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.09, 0.24), darkRedMat);
    brow.position.set(sx * 0.21, 0.16, 0.34);
    brow.rotation.z = sx * 0.34;
    headGroup.add(brow);

    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.085, 8, 8), fireMat);
    eye.scale.set(1.2, 0.72, 0.9);
    eye.position.set(sx * 0.21, 0.06, 0.37);
    headGroup.add(eye);

    const ear = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.48, 5), darkRedMat);
    ear.position.set(sx * 0.48, 0.0, -0.02);
    ear.rotation.z = sx * -2.05;
    headGroup.add(ear);

    // Massive sweeping ribbed bone-tipped curved horns!
    const horn = createCurvedPointedHorn({
      side: sx,
      scale: 1.48,
      mat: hornMat,
      ridgeMat: hornRidgeMat,
      curlOut: 0.78,
      sweepBack: 0.85,
      rise: 0.88,
      tipHook: 0.45
    });
    horn.position.set(sx * 0.2, 0.3, -0.04);
    headGroup.add(horn);
  }

  // Flaming birch staff with attached dynamic crimson glow light
  const staff = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 3.0, 8), chainMat);
  staff.position.set(1.08, 1.62, 0.38);
  staff.rotation.x = 0.2;
  root.add(staff);

  const staffFlame = new THREE.Mesh(new THREE.OctahedronGeometry(0.36, 0), fireMat);
  staffFlame.position.set(1.08, 3.12, 0.68);
  root.add(staffFlame);

  // Additive fiery halo around the staff (avoids dynamic PointLight shader recompilation in late waves)
  const flameHalo = new THREE.Mesh(
    new THREE.SphereGeometry(0.68, 10, 10),
    new THREE.MeshBasicMaterial({
      color: 0xff4500,
      transparent: true,
      opacity: 0.35,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    })
  );
  flameHalo.position.set(1.08, 3.12, 0.68);
  root.add(flameHalo);

  addShadows(root);
  return { root, height: 3.85 };
}

/* ============================================================
   7. BLIZZARD BAT-IMP (Fast Flying Articulated Winged Demon)
   ============================================================ */
function buildSnowBat() {
  const root = new THREE.Group();
  const bodyMat = new THREE.MeshStandardMaterial({ color: 0x3b2f45, roughness: 0.65 });
  const wingMembraneMat = new THREE.MeshStandardMaterial({
    color: 0x991b1b,
    emissive: 0x450a0a,
    emissiveIntensity: 0.35,
    roughness: 0.5,
    side: THREE.DoubleSide
  });
  const boneMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.45 });
  const eyeMat = new THREE.MeshStandardMaterial({
    color: 0xfef08a,
    emissive: 0xf59e0b,
    emissiveIntensity: 2.4
  });

  // Compact aerodynamic bat torso
  const torso = new THREE.Mesh(new THREE.SphereGeometry(0.32, 10, 10), bodyMat);
  torso.scale.set(0.95, 0.9, 1.35);
  torso.position.y = 0.55;
  root.add(torso);

  // Sculpted bat head + tall ears + fanged snout
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 10), bodyMat);
  head.position.set(0, 0.68, 0.34);
  root.add(head);

  const snout = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.22, 6), bodyMat);
  snout.rotation.x = Math.PI / 2;
  snout.position.set(0, 0.64, 0.56);
  root.add(snout);

  for (const sx of [-1, 1]) {
    const ear = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.34, 5), bodyMat);
    ear.position.set(sx * 0.16, 0.96, 0.3);
    ear.rotation.z = sx * -0.25;
    root.add(ear);

    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.048, 6, 6), eyeMat);
    eye.position.set(sx * 0.1, 0.72, 0.54);
    root.add(eye);

    const fang = new THREE.Mesh(new THREE.ConeGeometry(0.022, 0.08, 4), boneMat);
    fang.rotation.x = Math.PI;
    fang.position.set(sx * 0.055, 0.56, 0.58);
    root.add(fang);
  }

  // Articulated Flapping Bat Wings (Dark anatomical wing-arms + leathery crimson membrane)
  const makeBatWing = (side) => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.22, 0.64, 0.06);

    // Dark leading wing-arm (shoulder -> wrist bend -> wingtip, matching body color!)
    const upperArm = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.044, 0.56, 6), bodyMat);
    upperArm.rotation.z = side * (Math.PI / 2 - 0.28);
    upperArm.position.set(side * 0.26, 0.08, 0.14);
    pivot.add(upperArm);

    const outerFinger = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.034, 0.62, 6), bodyMat);
    outerFinger.rotation.z = side * (Math.PI / 2 + 0.12);
    outerFinger.rotation.y = side * 0.28;
    outerFinger.position.set(side * 0.78, 0.12, 0.06);
    pivot.add(outerFinger);

    // Small ivory wing-thumb claw at the upper wrist bend
    const thumbClaw = new THREE.Mesh(new THREE.ConeGeometry(0.024, 0.11, 5), boneMat);
    thumbClaw.position.set(side * 0.5, 0.2, 0.18);
    thumbClaw.rotation.x = 0.5;
    pivot.add(thumbClaw);

    // Inner & outer leathery crimson bat-wing membranes tucked cleanly behind the wing-arm
    const innerMem = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.028, 0.52), wingMembraneMat);
    innerMem.position.set(side * 0.3, 0.02, -0.1);
    pivot.add(innerMem);

    const outerMem = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.64, 3), wingMembraneMat);
    outerMem.rotation.z = side * -Math.PI / 2;
    outerMem.rotation.y = side * 0.22;
    outerMem.scale.set(0.1, 1, 1);
    outerMem.position.set(side * 0.76, 0.04, -0.06);
    pivot.add(outerMem);

    root.add(pivot);
    return pivot;
  };

  const wingLeft = makeBatWing(-1);
  const wingRight = makeBatWing(1);

  // Spiked tail
  const tail = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.45, 5), bodyMat);
  tail.rotation.x = -Math.PI / 2 - 0.2;
  tail.position.set(0, 0.5, -0.52);
  root.add(tail);

  addShadows(root);
  return { root, height: 1.35, wingLeft, wingRight, flapSpeed: 12.5, isFlying: true };
}

/* ============================================================
   8. BLIGHTED RAVEN (Armored Swooping Winter Crow with Glowing Runes)
   ============================================================ */
function buildKrampusCrow() {
  const root = new THREE.Group();
  const featherMat = new THREE.MeshStandardMaterial({
    color: 0x272a3d,
    roughness: 0.55,
    metalness: 0.28
  });
  const frostTipMat = new THREE.MeshStandardMaterial({
    color: 0xbae6fd,
    emissive: 0x38bdf8,
    emissiveIntensity: 0.5,
    roughness: 0.3
  });
  const runeMat = new THREE.MeshStandardMaterial({
    color: 0xe879f9,
    emissive: 0xc026d3,
    emissiveIntensity: 2.2
  });
  const beakMat = new THREE.MeshStandardMaterial({ color: 0xfde68a, roughness: 0.35 });
  const eyeMat = new THREE.MeshStandardMaterial({
    color: 0xff4500,
    emissive: 0xef4444,
    emissiveIntensity: 2.6
  });

  // Sleek armored raven body
  const body = new THREE.Mesh(new THREE.ConeGeometry(0.36, 1.15, 8), featherMat);
  body.rotation.x = Math.PI / 2;
  body.position.set(0, 0.58, 0.05);
  root.add(body);

  // Raven head + curved hooked beak + glowing crimson eyes
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 10), featherMat);
  head.position.set(0, 0.72, 0.52);
  root.add(head);

  const beak = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.36, 5), beakMat);
  beak.rotation.x = Math.PI / 2 + 0.25;
  beak.position.set(0, 0.67, 0.82);
  root.add(beak);

  for (const sx of [-1, 1]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.05, 6, 6), eyeMat);
    eye.position.set(sx * 0.14, 0.76, 0.66);
    root.add(eye);
  }

  // Fanned frost-tipped tail feathers
  const tail = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.05, 0.48), featherMat);
  tail.position.set(0, 0.56, -0.68);
  root.add(tail);

  // Glowing cursed ornament clutched in talons underneath
  const orb = new THREE.Mesh(new THREE.OctahedronGeometry(0.18, 0), runeMat);
  orb.position.set(0, 0.22, 0.1);
  root.add(orb);

  // Wide articulated flapping raven wings with glowing violet rune strips & frost tips
  const makeRavenWing = (side) => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.24, 0.68, 0.12);

    const inner = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.06, 0.52), featherMat);
    inner.position.set(side * 0.38, 0, -0.06);
    pivot.add(inner);

    const rune = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.075, 0.12), runeMat);
    rune.position.set(side * 0.42, 0.01, 0.04);
    pivot.add(rune);

    const tip = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.05, 0.36), frostTipMat);
    tip.position.set(side * 0.96, 0.02, -0.1);
    tip.rotation.y = side * -0.22;
    pivot.add(tip);

    root.add(pivot);
    return pivot;
  };

  const wingLeft = makeRavenWing(-1);
  const wingRight = makeRavenWing(1);

  addShadows(root);
  return { root, height: 1.45, wingLeft, wingRight, flapSpeed: 9.2, isFlying: true };
}

/* ============================================================
   9. ABOMINABLE SNOWMAN (Corrupted Ice-Spiked Frost Juggernaut)
   ============================================================ */
function buildEvilSnowman() {
  const root = new THREE.Group();
  const snowMat = new THREE.MeshStandardMaterial({
    color: 0xdbeafe,
    roughness: 0.72
  });
  const iceSpikeMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x0284c7,
    emissiveIntensity: 0.65,
    roughness: 0.15,
    metalness: 0.35
  });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.85 });
  const eyeMat = new THREE.MeshStandardMaterial({
    color: 0xff4500,
    emissive: 0xef4444,
    emissiveIntensity: 2.5
  });
  const woodMat = new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.9 });

  // Hulking lower & mid snowball body
  const base = new THREE.Mesh(new THREE.DodecahedronGeometry(0.68, 1), snowMat);
  base.position.y = 0.62;
  root.add(base);

  const chest = new THREE.Mesh(new THREE.DodecahedronGeometry(0.56, 1), snowMat);
  chest.position.y = 1.45;
  root.add(chest);

  // Jagged crystal ice spikes bursting from shoulders & back
  for (const sx of [-1, 1]) {
    const spike = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.62, 5), iceSpikeMat);
    spike.position.set(sx * 0.56, 1.72, -0.05);
    spike.rotation.z = sx * -0.58;
    root.add(spike);

    // Massive gnarled frost-branch clawed arms
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, 0.95, 6), woodMat);
    arm.position.set(sx * 0.72, 1.38, 0.22);
    arm.rotation.z = sx * 0.65;
    arm.rotation.x = -0.55;
    root.add(arm);

    const claw = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.34, 5), iceSpikeMat);
    claw.position.set(sx * 0.96, 1.15, 0.56);
    claw.rotation.x = Math.PI / 2;
    root.add(claw);
  }

  // Corrupted fanged Snowman Head
  const head = new THREE.Mesh(new THREE.DodecahedronGeometry(0.42, 1), snowMat);
  head.position.y = 2.18;
  root.add(head);

  // Angry furrowed brows + glowing red eyes
  for (const sx of [-1, 1]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.07, 7, 7), eyeMat);
    eye.position.set(sx * 0.15, 2.26, 0.36);
    root.add(eye);

    const brow = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.07, 0.1), iceSpikeMat);
    brow.position.set(sx * 0.15, 2.36, 0.38);
    brow.rotation.z = sx * 0.35;
    root.add(brow);
  }

  // Jagged carrot nose + roaring dark mouth with sharp icicle teeth!
  const nose = new THREE.Mesh(
    new THREE.ConeGeometry(0.075, 0.38, 6),
    new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.6 })
  );
  nose.rotation.x = Math.PI / 2 - 0.1;
  nose.position.set(0, 2.18, 0.52);
  root.add(nose);

  const mouth = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.16, 0.14), darkMat);
  mouth.position.set(0, 2.0, 0.36);
  root.add(mouth);

  for (const tx of [-0.12, 0, 0.12]) {
    const tooth = new THREE.Mesh(new THREE.ConeGeometry(0.032, 0.11, 4), iceSpikeMat);
    tooth.rotation.x = Math.PI;
    tooth.position.set(tx, 2.04, 0.42);
    root.add(tooth);
  }

  // Crooked battered top hat
  const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.48, 0.08, 10), darkMat);
  brim.position.set(0.04, 2.54, 0);
  brim.rotation.z = -0.16;
  root.add(brim);
  const hatTop = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.35, 0.52, 10), darkMat);
  hatTop.position.set(0.08, 2.8, 0);
  hatTop.rotation.z = -0.16;
  root.add(hatTop);

  addShadows(root);
  return { root, height: 3.15 };
}
