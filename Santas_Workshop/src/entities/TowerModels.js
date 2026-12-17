import * as THREE from 'three';
import { buildCocoaTower, animateCocoaMug } from './CocoaModels.js';
import { withSimpleShapes } from './BakedMesh.js';
import { combineMeshes, findMovingParts } from './CombineMeshes.js';
import { usingFastModels, NEW_TOWERS } from './ModelDetail.js';
import { buildCandyBallista, animateBallistaRig } from './BallistaModels.js';
import { buildMortarTeam, animateMortarRig } from './MortarTeamModels.js';
import { buildTwinNavalTower, animateNavalRig } from './NavalGunModels.js';

function sharedLambert(opts) {
  const m = new THREE.MeshLambertMaterial(opts);
  m.userData.shared = true;
  return m;
}

const SHARED_MATS = {
  snow: sharedLambert({ color: 0xf8fafc }),
  ice: sharedLambert({ color: 0x7dd3fc, emissive: 0x0284c7, emissiveIntensity: 0.35 }),
  crystal: sharedLambert({ color: 0xbae6fd, emissive: 0x38bdf8, emissiveIntensity: 0.8 }),
  wood: sharedLambert({ color: 0x854d27 }),
  darkWood: sharedLambert({ color: 0x5c3419 }),
  gunmetal: sharedLambert({ color: 0x475569 }),
  darkIron: sharedLambert({ color: 0x263244 }),
  steel: sharedLambert({ color: 0x94a3b8 }),
  brass: sharedLambert({ color: 0xd97706 }),
  gold: sharedLambert({ color: 0xfbbf24, emissive: 0xb45309, emissiveIntensity: 0.35 }),
  red: sharedLambert({ color: 0xdc2626 }),
  crimson: sharedLambert({ color: 0x991b1b }),
  green: sharedLambert({ color: 0x15803d }),
  silver: sharedLambert({ color: 0xe2e8f0 }),
  carrot: sharedLambert({ color: 0xf97316 }),
  coal: sharedLambert({ color: 0x1e293b }),
  ember: sharedLambert({ color: 0xff7b00, emissive: 0xf97316, emissiveIntensity: 2.1 }),
  starGold: sharedLambert({ color: 0xfef08a, emissive: 0xfacc15, emissiveIntensity: 2.0 }),
  starCyan: sharedLambert({ color: 0xe0f2fe, emissive: 0x38bdf8, emissiveIntensity: 2.4 }),
  starPlasma: sharedLambert({ color: 0xfaf5ff, emissive: 0xc084fc, emissiveIntensity: 2.8 }),
  glass: sharedLambert({ color: 0xe0f2fe, transparent: true, opacity: 0.42 })
};

const MATS = {
  snow: () => SHARED_MATS.snow,
  ice: () => SHARED_MATS.ice,
  crystal: () => SHARED_MATS.crystal,
  wood: () => SHARED_MATS.wood,
  darkWood: () => SHARED_MATS.darkWood,
  gunmetal: () => SHARED_MATS.gunmetal,
  darkIron: () => SHARED_MATS.darkIron,
  steel: () => SHARED_MATS.steel,
  brass: () => SHARED_MATS.brass,
  gold: () => SHARED_MATS.gold,
  red: () => SHARED_MATS.red,
  crimson: () => SHARED_MATS.crimson,
  green: () => SHARED_MATS.green,
  silver: () => SHARED_MATS.silver,
  carrot: () => SHARED_MATS.carrot,
  coal: () => SHARED_MATS.coal,
  ember: () => SHARED_MATS.ember,
  starGold: () => SHARED_MATS.starGold,
  starCyan: () => SHARED_MATS.starCyan,
  starPlasma: () => SHARED_MATS.starPlasma,
  glass: () => SHARED_MATS.glass
};

function addShadow(group) {
  group.traverse((obj) => {
    if (obj.isMesh) {
      obj.castShadow = true;
      obj.receiveShadow = false;
    }
  });
}

function createArtilleryWheel(radius, rimMat, hubMat) {
  const wheel = new THREE.Group();
  const tire = new THREE.Mesh(new THREE.TorusGeometry(radius, 0.065, 8, 18), rimMat);
  tire.rotation.y = Math.PI / 2;
  wheel.add(tire);

  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.18, 10), hubMat);
  hub.rotation.z = Math.PI / 2;
  wheel.add(hub);

  for (let i = 0; i < 6; i++) {
    const spoke = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, radius * 1.9, 6), rimMat);
    spoke.rotation.x = (i / 6) * Math.PI;
    wheel.add(spoke);
  }
  return wheel;
}

/**
 * Builds a detailed 3D procedural model for a tower at tier 0, 1, or 2.
 * Returns { root, turret, barrel, ornamentRing, muzzleOffset }. Any 3D object in that result
 * can be moved by the animations; every other piece gets folded together.
 * `simple` is the Fast-mode version: models may list `stillInFastMode` parts that stop moving.
 */
export function buildTowerModel(typeId, tierIndex = 0, simple = usingFastModels()) {
  const parts = withSimpleShapes(simple, () => buildRawTowerModel(typeId, tierIndex));
  const { stillInFastMode, ...rest } = parts;
  const moving = findMovingParts(rest);
  if (simple && stillInFastMode) {
    // Settle the crew into their working pose before fixing them in place
    animateCrewRig(parts.crewRig, 0.0001, 0, 0);
    stillInFastMode.forEach((part) => moving.delete(part));
  }
  combineMeshes(parts.root, moving);
  return parts;
}

function buildRawTowerModel(typeId, tierIndex) {
  switch (typeId) {
    case 'snowball':
      return NEW_TOWERS ? buildMortarTeam(tierIndex) : buildSnowballTower(tierIndex);
    case 'candycane':
      return NEW_TOWERS ? buildCandyBallista(tierIndex) : buildCandyCaneTower(tierIndex);
    case 'tinsel':
      return buildTinselTreeTower(tierIndex);
    case 'snowglobe':
      return buildSnowglobeTower(tierIndex);
    case 'nutcracker':
      return NEW_TOWERS ? buildTwinNavalTower(tierIndex) : buildNutcrackerTower(tierIndex);
    case 'cocoa':
      return buildCocoaTower(tierIndex);
    default:
      return buildSnowballTower(tierIndex);
  }
}

/* ============================================================
   1. SNOWBALL MORTAR (Artillery Mortar -> Howitzer -> Twin Blizzard Battery)
   ============================================================ */
function buildSnowballTower(tier) {
  const root = new THREE.Group();
  const turret = new THREE.Group();
  root.add(turret);

  const snowMat = MATS.snow();
  const woodMat = MATS.wood();
  const gunmetalMat = MATS.gunmetal();
  const steelMat = MATS.steel();
  const brassMat = MATS.brass();
  const goldMat = MATS.gold();
  const iceMat = MATS.ice();
  const crystalMat = MATS.crystal();

  // Heavy snow-fort artillery turntable base
  const baseRadius = 0.96 + tier * 0.08;
  const base = new THREE.Mesh(
    new THREE.CylinderGeometry(baseRadius * 0.92, baseRadius, 0.34, 12),
    tier === 2 ? iceMat : woodMat
  );
  base.position.y = 0.17;
  root.add(base);

  const trackRing = new THREE.Mesh(
    new THREE.TorusGeometry(baseRadius * 0.88, 0.065, 8, 22),
    tier === 2 ? goldMat : gunmetalMat
  );
  trackRing.rotation.x = Math.PI / 2;
  trackRing.position.y = 0.34;
  root.add(trackRing);

  // Rotating mortar carriage
  turret.position.y = 0.36;

  // Heavy side carriage cheeks (weapon mount)
  const cheekMat = tier === 0 ? woodMat : tier === 1 ? gunmetalMat : steelMat;
  for (const sx of [-0.46, 0.46]) {
    const cheek = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.56, 1.28), cheekMat);
    cheek.position.set(sx, 0.34, 0.02);
    turret.add(cheek);

    // Elevation trunnion pivot bolts
    const trunnion = new THREE.Mesh(
      new THREE.CylinderGeometry(0.12, 0.12, 0.22, 10),
      tier >= 1 ? goldMat : brassMat
    );
    trunnion.rotation.z = Math.PI / 2;
    trunnion.position.set(sx, 0.58, 0.12);
    turret.add(trunnion);
  }

  // Carriage cross-chassis & recoil baseplate
  const chassis = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.18, 1.2), gunmetalMat);
  chassis.position.set(0, 0.14, 0.02);
  turret.add(chassis);

  // Small stout artillery wheels on T1 & T2
  if (tier < 2) {
    for (const sx of [-0.58, 0.58]) {
      const wheel = createArtilleryWheel(0.32, woodMat, brassMat);
      wheel.position.set(sx, 0.24, 0.15);
      turret.add(wheel);
    }
  } else {
    // Tier 3: Armored frost-steel gun shield with gold trim
    const shield = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.85, 0.12), steelMat);
    shield.position.set(0, 0.68, 0.52);
    shield.rotation.x = -0.18;
    turret.add(shield);

    const shieldTrim = new THREE.Mesh(new THREE.BoxGeometry(1.44, 0.1, 0.15), goldMat);
    shieldTrim.position.set(0, 1.08, 0.45);
    shieldTrim.rotation.x = -0.18;
    turret.add(shieldTrim);
  }

  // Spare snowball pyramid ammo pile on the back-left of the carriage
  const ammoOffsets = [
    [-0.25, 0.32, -0.52],
    [-0.02, 0.32, -0.52],
    [-0.13, 0.5, -0.52]
  ];
  ammoOffsets.forEach(([ax, ay, az]) => {
    const ball = new THREE.Mesh(
      new THREE.SphereGeometry(0.13, 8, 8),
      tier === 2 ? crystalMat : snowMat
    );
    ball.position.set(ax, ay, az);
    turret.add(ball);
  });

  // Articulated Snowman Artillery Gunner standing behind the breech with weapon controls!
  const gunner = new THREE.Group();
  gunner.position.set(0.32, 0.24, -0.56);

  const gTorso = new THREE.Group();
  gunner.add(gTorso);

  const gBelly = new THREE.Mesh(new THREE.SphereGeometry(0.25, 10, 8), snowMat);
  gBelly.position.y = 0.25;
  gTorso.add(gBelly);

  const gHeadGroup = new THREE.Group();
  gHeadGroup.position.set(0, 0.56, 0);
  gTorso.add(gHeadGroup);

  const gHead = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 8), snowMat);
  gHead.position.y = 0.04;
  gHeadGroup.add(gHead);
  const gNose = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.18, 6), MATS.carrot());
  gNose.rotation.x = Math.PI / 2;
  gNose.position.set(0, 0.04, 0.2);
  gHeadGroup.add(gNose);
  for (const ex of [-0.06, 0.06]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.025, 6, 6), MATS.coal());
    eye.position.set(ex, 0.09, 0.155);
    gHeadGroup.add(eye);
  }

  if (tier === 0) {
    const beanie = new THREE.Mesh(new THREE.ConeGeometry(0.17, 0.26, 8), MATS.red());
    beanie.position.y = 0.26;
    gHeadGroup.add(beanie);
  } else if (tier === 1) {
    const hat = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.15, 0.28, 10), MATS.darkIron());
    hat.position.y = 0.29;
    gHeadGroup.add(hat);
    const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.04, 10), MATS.darkIron());
    brim.position.y = 0.16;
    gHeadGroup.add(brim);
  } else {
    const crown = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.04, 6, 12), goldMat);
    crown.rotation.x = Math.PI / 2;
    crown.position.y = 0.22;
    gHeadGroup.add(crown);
  }

  // Snowman articulated twig arms with festive red mittens
  const makeTwigArm = (side) => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.21, 0.36, 0.04);
    const twig = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.028, 0.34, 6), woodMat);
    twig.rotation.x = Math.PI / 2 - 0.12;
    twig.position.set(side * -0.02, -0.02, 0.15);
    pivot.add(twig);
    const mitten = new THREE.Mesh(new THREE.SphereGeometry(0.055, 7, 7), MATS.red());
    mitten.position.set(side * -0.03, -0.04, 0.31);
    pivot.add(mitten);
    gTorso.add(pivot);
    return pivot;
  };
  const snowLeftArm = makeTwigArm(-1);
  const snowRightArm = makeTwigArm(1);
  turret.add(gunner);

  // Mortar Mechanical Controls in front of Snowman:
  // Left: Brass Elevation Handwheel on the carriage cheek
  const snowCrank = new THREE.Group();
  snowCrank.position.set(0.08, 0.56, -0.22);
  const snowWheel = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.026, 6, 14), tier >= 1 ? goldMat : brassMat);
  snowWheel.rotation.y = Math.PI / 2;
  snowCrank.add(snowWheel);
  const snowSpoke = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.26, 6), steelMat);
  snowCrank.add(snowSpoke);
  turret.add(snowCrank);

  // Right: Red-knobbed Mortar Firing Lever
  const snowLever = new THREE.Group();
  snowLever.position.set(0.52, 0.34, -0.22);
  const snowStick = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.34, 6), steelMat);
  snowStick.position.y = 0.17;
  snowLever.add(snowStick);
  const snowKnob = new THREE.Mesh(new THREE.SphereGeometry(0.058, 8, 8), MATS.red());
  snowKnob.position.y = 0.34;
  snowLever.add(snowKnob);
  turret.add(snowLever);

  const snowCrewRig = {
    kind: 'snowman',
    torso: gTorso,
    head: gHeadGroup,
    leftArm: snowLeftArm,
    rightArm: snowRightArm,
    lever: snowLever,
    crank: snowCrank,
    crankAngle: 0
  };

  // Heavy Mortar Barrel Assembly (recoils on fire)
  const barrel = new THREE.Group();
  barrel.position.set(0, 0.62, 0.14);
  turret.add(barrel);

  const makeMortarTube = (xOff, length, radiusTop, radiusBot, bodyMat, bandMat) => {
    const tubeGroup = new THREE.Group();
    tubeGroup.position.set(xOff, 0, 0);
    tubeGroup.rotation.x = -0.58; // Angled upward like a real mortar!

    // Breech hemisphere
    const breech = new THREE.Mesh(new THREE.SphereGeometry(radiusBot * 1.05, 12, 10), bodyMat);
    breech.position.z = -0.18;
    tubeGroup.add(breech);

    // Main thick tapered mortar barrel
    const tube = new THREE.Mesh(
      new THREE.CylinderGeometry(radiusTop, radiusBot, length, 14),
      bodyMat
    );
    tube.rotation.x = Math.PI / 2;
    tube.position.z = length * 0.42;
    tubeGroup.add(tube);

    // Reinforcing iron/brass barrel rings
    for (const frac of [0.15, 0.55, 0.92]) {
      const band = new THREE.Mesh(
        new THREE.TorusGeometry(radiusTop + (radiusBot - radiusTop) * (1 - frac) + 0.03, 0.045, 8, 16),
        bandMat
      );
      band.position.z = length * frac - 0.05;
      tubeGroup.add(band);
    }

    // Dark bore hole + loaded glowing frost-shell visible at muzzle
    const bore = new THREE.Mesh(
      new THREE.CylinderGeometry(radiusTop * 0.78, radiusTop * 0.78, 0.12, 12),
      MATS.darkIron()
    );
    bore.rotation.x = Math.PI / 2;
    bore.position.z = length * 0.9;
    tubeGroup.add(bore);

    const loadedBall = new THREE.Mesh(
      new THREE.SphereGeometry(radiusTop * 0.68, 10, 10),
      tier === 2 ? crystalMat : snowMat
    );
    loadedBall.position.z = length * 0.88;
    tubeGroup.add(loadedBall);

    // Recoil piston cylinder underneath
    const piston = new THREE.Mesh(
      new THREE.CylinderGeometry(0.065, 0.065, length * 0.72, 8),
      steelMat
    );
    piston.rotation.x = Math.PI / 2;
    piston.position.set(0, -radiusBot - 0.06, length * 0.3);
    tubeGroup.add(piston);

    barrel.add(tubeGroup);
  };

  if (tier === 0) {
    makeMortarTube(0, 1.15, 0.25, 0.34, gunmetalMat, brassMat);
  } else if (tier === 1) {
    makeMortarTube(0, 1.38, 0.28, 0.38, gunmetalMat, goldMat);
  } else {
    // Tier 3: Twin heavy Blizzard Mortar Barrels!
    makeMortarTube(-0.34, 1.5, 0.25, 0.33, iceMat, goldMat);
    makeMortarTube(0.34, 1.5, 0.25, 0.33, iceMat, goldMat);
  }

  addShadow(root);
  return {
    root,
    turret,
    barrel,
    crewRig: snowCrewRig,
    baseBarrelZ: 0.14,
    muzzleOffset: new THREE.Vector3(0, 1.75, 1.05)
  };
}

/* ============================================================
   2. CANDY CANE BALLISTA (Ballista -> Twin-Bow -> Royal Gatling)
   ============================================================ */
function buildCandyCaneTower(tier) {
  const root = new THREE.Group();
  const turret = new THREE.Group();
  root.add(turret);

  const redMat = MATS.red();
  const snowMat = MATS.snow();
  const goldMat = MATS.gold();
  const woodMat = MATS.wood();
  const steelMat = MATS.steel();

  // Striped peppermint pedestal
  const ped1 = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.84, 0.42, 12), redMat);
  ped1.position.y = 0.21;
  root.add(ped1);
  const ped2 = new THREE.Mesh(new THREE.CylinderGeometry(0.54, 0.64, 0.48, 12), snowMat);
  ped2.position.y = 0.66;
  root.add(ped2);

  if (tier >= 1) {
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.6, 0.08, 8, 18), goldMat);
    collar.rotation.x = Math.PI / 2;
    collar.position.y = 0.92;
    root.add(collar);
  }

  // Turret mounting deck + rear gunner platform
  turret.position.y = 1.1;
  const deck = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.26, 1.38), tier === 2 ? goldMat : woodMat);
  deck.position.z = -0.08;
  turret.add(deck);

  // Festive Elf Ballista Gunner standing behind the receiver with animated controls!
  const elf = new THREE.Group();
  elf.position.set(0, 0.13, -0.62);

  const elfSkinMat = new THREE.MeshStandardMaterial({ color: 0xfde68a, roughness: 0.6 });
  const elfTunicMat = tier === 2 ? MATS.crimson() : MATS.green();
  const brassMat = MATS.brass();

  // Articulated upper torso group (leans & braces when firing)
  const elfTorso = new THREE.Group();
  elf.add(elfTorso);

  // Tunic torso + festive belt & gold buckle
  const elfBody = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.54, 9), elfTunicMat);
  elfBody.position.y = 0.27;
  elfTorso.add(elfBody);

  const elfBelt = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.04, 6, 12), MATS.darkIron());
  elfBelt.rotation.x = Math.PI / 2;
  elfBelt.position.y = 0.22;
  elfTorso.add(elfBelt);

  const elfBuckle = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.09, 0.06), goldMat);
  elfBuckle.position.set(0, 0.22, 0.19);
  elfTorso.add(elfBuckle);

  // White/gold collar trim
  const elfCollar = new THREE.Mesh(
    new THREE.TorusGeometry(0.15, 0.045, 6, 12),
    tier >= 1 ? goldMat : snowMat
  );
  elfCollar.rotation.x = Math.PI / 2;
  elfCollar.position.y = 0.48;
  elfTorso.add(elfCollar);

  // Articulated Left & Right Shoulder/Arm pivots gripping the controls
  const makeElfArm = (side) => {
    const armPivot = new THREE.Group();
    armPivot.position.set(side * 0.2, 0.45, 0.02);

    if (tier === 2) {
      const pauldron = new THREE.Mesh(new THREE.SphereGeometry(0.09, 7, 7), goldMat);
      armPivot.add(pauldron);
    }

    const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.045, 0.34, 6), elfTunicMat);
    sleeve.rotation.x = Math.PI / 2 - 0.18;
    sleeve.position.set(side * -0.02, -0.04, 0.15);
    armPivot.add(sleeve);

    const glove = new THREE.Mesh(new THREE.SphereGeometry(0.058, 6, 6), redMat);
    glove.position.set(side * -0.03, -0.07, 0.31);
    armPivot.add(glove);

    elfTorso.add(armPivot);
    return armPivot;
  };

  const leftArm = makeElfArm(-1);
  const rightArm = makeElfArm(1);

  // Articulated Head + Hat group (peers down sights & bobs)
  const elfHeadGroup = new THREE.Group();
  elfHeadGroup.position.set(0, 0.56, 0);
  elfTorso.add(elfHeadGroup);

  const elfHead = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 10), elfSkinMat);
  elfHead.position.y = 0.1;
  elfHeadGroup.add(elfHead);

  for (const sx of [-1, 1]) {
    const ear = new THREE.Mesh(new THREE.ConeGeometry(0.052, 0.22, 5), elfSkinMat);
    ear.position.set(sx * 0.185, 0.15, 0);
    ear.rotation.z = sx * -0.45;
    elfHeadGroup.add(ear);

    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.026, 6, 6), MATS.darkIron());
    eye.position.set(sx * 0.065, 0.12, 0.16);
    elfHeadGroup.add(eye);
  }

  // Brass targeting goggles on Tier 2 & Tier 3
  if (tier >= 1) {
    const goggleMat = tier === 2 ? goldMat : brassMat;
    for (const sx of [-0.075, 0.075]) {
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.016, 6, 10), goggleMat);
      rim.position.set(sx, 0.18, 0.17);
      elfHeadGroup.add(rim);
      const lens = new THREE.Mesh(new THREE.CircleGeometry(0.045, 8), MATS.ice());
      lens.position.set(sx, 0.18, 0.175);
      elfHeadGroup.add(lens);
    }
  }

  // Iconic pointy Elf Hat with cuff and golden jingle bell tip
  const hatCuff = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.045, 6, 12), snowMat);
  hatCuff.rotation.x = Math.PI / 2;
  hatCuff.position.y = 0.23;
  elfHeadGroup.add(hatCuff);

  const hatCone = new THREE.Mesh(
    new THREE.ConeGeometry(0.17, 0.44 + tier * 0.06, 8),
    tier === 0 ? MATS.green() : redMat
  );
  hatCone.position.set(0, 0.44, -0.05);
  hatCone.rotation.x = -0.25;
  elfHeadGroup.add(hatCone);

  const hatBell = new THREE.Mesh(
    new THREE.SphereGeometry(0.06, 8, 8),
    tier === 2 ? MATS.starGold() : goldMat
  );
  hatBell.position.set(0, 0.64 + tier * 0.05, -0.11);
  elfHeadGroup.add(hatBell);

  turret.add(elf);

  // Mechanical Weapon Controls mounted on the back of the deck in front of the Elf!
  // 1. Left Firing / Elevation Lever
  const leverPivot = new THREE.Group();
  leverPivot.position.set(-0.22, 0.16, -0.26);
  const leverStick = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.36, 6), steelMat);
  leverStick.position.y = 0.18;
  leverPivot.add(leverStick);
  const leverKnob = new THREE.Mesh(new THREE.SphereGeometry(0.065, 8, 8), redMat);
  leverKnob.position.y = 0.36;
  leverPivot.add(leverKnob);
  turret.add(leverPivot);

  // 2. Right Brass Crank Wheel (Elf cranks this to rapid-fire!)
  const crankPivot = new THREE.Group();
  crankPivot.position.set(0.24, 0.42, -0.24);
  const crankRim = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.028, 6, 14), tier === 2 ? goldMat : brassMat);
  crankRim.rotation.y = Math.PI / 2;
  crankPivot.add(crankRim);
  const crankSpoke = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.28, 6), steelMat);
  crankPivot.add(crankSpoke);
  const crankHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.12, 6), redMat);
  crankHandle.rotation.z = Math.PI / 2;
  crankHandle.position.set(0.06, 0.13, 0);
  crankPivot.add(crankHandle);
  turret.add(crankPivot);

  const elfRig = {
    kind: 'elf',
    torso: elfTorso,
    head: elfHeadGroup,
    leftArm,
    rightArm,
    lever: leverPivot,
    crank: crankPivot,
    crankAngle: 0
  };

  // Candy-cane bow arms
  const makeBowArm = (yOff, scale = 1) => {
    const arm = new THREE.Mesh(
      new THREE.TorusGeometry(0.82 * scale, 0.095, 8, 18, Math.PI * 0.85),
      redMat
    );
    arm.rotation.x = Math.PI / 2;
    arm.rotation.z = -Math.PI * 0.92;
    arm.position.set(0, yOff, 0.28);
    turret.add(arm);

    const stripe = new THREE.Mesh(
      new THREE.TorusGeometry(0.82 * scale, 0.1, 6, 12, Math.PI * 0.25),
      snowMat
    );
    stripe.rotation.x = Math.PI / 2;
    stripe.rotation.z = -Math.PI * 0.62;
    stripe.position.set(0, yOff, 0.28);
    turret.add(stripe);
  };

  makeBowArm(0.14, 1.0);
  if (tier >= 1) makeBowArm(0.42, 0.92);

  // Barrel / Bolt launcher
  const barrel = new THREE.Group();
  turret.add(barrel);
  let spinner = null;

  if (tier < 2) {
    const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.12, 1.45, 10), tier === 1 ? goldMat : steelMat);
    rail.rotation.x = Math.PI / 2;
    rail.position.set(0, 0.26, 0.5);
    barrel.add(rail);

    if (tier === 1) {
      const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.24, 14), redMat);
      drum.rotation.z = Math.PI / 2;
      drum.position.set(0, 0.58, 0.05);
      barrel.add(drum);
      const drumTrim = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.26, 14), snowMat);
      drumTrim.rotation.z = Math.PI / 2;
      drumTrim.position.set(0, 0.58, 0.05);
      barrel.add(drumTrim);
    }
  } else {
    // Tier 3: Tri-barrel Royal Candy Gatling centered cleanly on its spin axis!
    spinner = new THREE.Group();
    spinner.position.set(0, 0.34, 0);
    barrel.add(spinner);

    const clusterRadius = 0.18;
    for (let i = 0; i < 3; i++) {
      const angle = Math.PI / 2 + (i * Math.PI * 2) / 3;
      const ox = Math.cos(angle) * clusterRadius;
      const oy = Math.sin(angle) * clusterRadius;
      const b = new THREE.Mesh(
        new THREE.CylinderGeometry(0.085, 0.095, 1.65, 8),
        i === 0 ? goldMat : redMat
      );
      b.rotation.x = Math.PI / 2;
      b.position.set(ox, oy, 0.6);
      spinner.add(b);
    }

    // Front and rear barrel clamp plates centered at (0, 0) on the spin axis
    for (const cz of [0.22, 1.05]) {
      const clamp = new THREE.Mesh(new THREE.CylinderGeometry(0.31, 0.31, 0.12, 14), goldMat);
      clamp.rotation.x = Math.PI / 2;
      clamp.position.set(0, 0, cz);
      spinner.add(clamp);
    }

    // Center drive axle pin
    const axle = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.55, 8), steelMat);
    axle.rotation.x = Math.PI / 2;
    axle.position.set(0, 0, 0.55);
    spinner.add(axle);

    // Fixed star sight mounted above the receiver (does not spin with barrels)
    const starSight = new THREE.Mesh(new THREE.OctahedronGeometry(0.18, 0), MATS.starGold());
    starSight.position.set(0, 0.78, 0.2);
    turret.add(starSight);
  }

  addShadow(root);
  return {
    root,
    turret,
    barrel,
    spinner,
    crewRig: elfRig,
    baseBarrelZ: 0,
    muzzleOffset: new THREE.Vector3(0, 1.45, 1.2)
  };
}

/* ============================================================
   3. TINSEL TESLA TREE (Gold -> Electric Cyan -> Plasma Violet)
   ============================================================ */
function buildTinselTreeTower(tier) {
  const root = new THREE.Group();
  const turret = new THREE.Group();
  root.add(turret);

  const greenMat = tier === 2 ? MATS.crystal() : tier === 1 ? MATS.silver() : MATS.green();
  const goldMat = MATS.gold();
  const redMat = MATS.red();
  const energyMat =
    tier === 0 ? MATS.starGold() : tier === 1 ? MATS.starCyan() : MATS.starPlasma();

  // Festive potted base
  const pot = new THREE.Mesh(
    new THREE.CylinderGeometry(0.68, 0.52, 0.62, 10),
    tier === 2 ? goldMat : redMat
  );
  pot.position.y = 0.31;
  root.add(pot);

  // Stacked evergreen / silver / crystal tree tiers
  const levels = tier === 0 ? 3 : tier === 1 ? 4 : 5;
  for (let i = 0; i < levels; i++) {
    const r = 0.94 - i * 0.15 + tier * 0.04;
    const h = 0.85;
    const y = 0.92 + i * 0.52;
    const cone = new THREE.Mesh(new THREE.ConeGeometry(r, h, 8), greenMat);
    cone.position.y = y;
    root.add(cone);

    // High-energy fairy-light garland rings matching tier energy color
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(r * 0.74, 0.055 + tier * 0.01, 6, 16),
      energyMat
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.y = y - 0.18;
    root.add(ring);
  }

  // Orbiting glowing Christmas baubles
  const ornamentRing = new THREE.Group();
  const topY = 0.92 + (levels - 1) * 0.52 + 0.68;
  ornamentRing.position.y = topY * 0.62;
  const orbCount = 4 + tier * 2;
  const orbPalette =
    tier === 0
      ? [0xfacc15, 0xf59e0b, 0xef4444, 0xfef08a]
      : tier === 1
      ? [0x38bdf8, 0x7dd3fc, 0x22d3ee, 0xe0f2fe]
      : [0xc084fc, 0xe879f9, 0x60a5fa, 0xffffff];

  for (let i = 0; i < orbCount; i++) {
    const a = (i / orbCount) * Math.PI * 2;
    const radius = 0.9 + tier * 0.14;
    const col = orbPalette[i % orbPalette.length];
    const orb = new THREE.Mesh(
      new THREE.SphereGeometry(0.13 + tier * 0.025, 10, 10),
      new THREE.MeshStandardMaterial({
        color: col,
        emissive: col,
        emissiveIntensity: 1.4 + tier * 0.4,
        roughness: 0.15
      })
    );
    orb.position.set(Math.cos(a) * radius, Math.sin(i * 1.5) * 0.35, Math.sin(a) * radius);
    ornamentRing.add(orb);
  }
  root.add(ornamentRing);

  // Bethlehem Tesla Star topper (larger & brighter each tier)
  const star = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.32 + tier * 0.09, 0),
    energyMat
  );
  star.position.y = topY;
  turret.add(star);

  if (tier >= 1) {
    const coil1 = new THREE.Mesh(new THREE.TorusGeometry(0.46 + tier * 0.08, 0.055, 8, 18), energyMat);
    coil1.position.y = topY;
    turret.add(coil1);
  }
  if (tier === 2) {
    const coil2 = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.05, 8, 18), goldMat);
    coil2.rotation.y = Math.PI / 2;
    coil2.position.y = topY;
    turret.add(coil2);
  }

  addShadow(root);
  return {
    root,
    turret,
    ornamentRing,
    ornamentBaseY: ornamentRing.position.y,
    baseBarrelZ: 0,
    muzzleOffset: new THREE.Vector3(0, topY, 0)
  };
}

/* ============================================================
   4. ORNAMENT FROST-GLOBE (Globe -> Victorian -> Aurora Prism)
   ============================================================ */
function buildSnowglobeTower(tier) {
  const root = new THREE.Group();
  const turret = new THREE.Group();
  root.add(turret);

  const brassMat = tier === 2 ? MATS.gold() : MATS.brass();
  const iceMat = MATS.ice();
  const crystalMat = MATS.crystal();

  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.88, 0.65, 12), brassMat);
  base.position.y = 0.32;
  root.add(base);

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.62, 0.42, 12), MATS.darkIron());
  neck.position.y = 0.84;
  root.add(neck);

  const globeY = 1.65 + tier * 0.14;
  const globeRadius = 0.68 + tier * 0.08;
  const globe = new THREE.Mesh(new THREE.SphereGeometry(globeRadius, 18, 16), MATS.glass());
  globe.position.y = globeY;
  root.add(globe);

  const core = new THREE.Mesh(
    tier === 2 ? new THREE.OctahedronGeometry(0.42, 0) : new THREE.ConeGeometry(0.28, 0.65, 6),
    crystalMat
  );
  core.position.y = globeY;
  turret.add(core);

  const ornamentRing = new THREE.Group();
  ornamentRing.position.y = globeY;
  const shardCount = tier === 0 ? 3 : tier === 1 ? 6 : 8;
  for (let i = 0; i < shardCount; i++) {
    const a = (i / shardCount) * Math.PI * 2;
    const rad = globeRadius + 0.25 + tier * 0.08;
    const shard = new THREE.Mesh(new THREE.OctahedronGeometry(0.11 + tier * 0.025, 0), iceMat);
    shard.scale.set(0.6, 1.8, 0.6);
    shard.position.set(Math.cos(a) * rad, 0, Math.sin(a) * rad);
    ornamentRing.add(shard);
  }
  if (tier >= 1) {
    const halo = new THREE.Mesh(new THREE.TorusGeometry(globeRadius + 0.22, 0.04, 8, 22), brassMat);
    halo.rotation.x = Math.PI / 2;
    ornamentRing.add(halo);
  }
  root.add(ornamentRing);

  addShadow(root);
  return { root, turret, ornamentRing, baseBarrelZ: 0, muzzleOffset: new THREE.Vector3(0, globeY, 0) };
}

/* ============================================================
   5. NUTCRACKER HOWITZER (Field Cannon -> Siege Howitzer -> Royal Bombard)
   ============================================================ */
function buildNutcrackerTower(tier) {
  const root = new THREE.Group();
  const turret = new THREE.Group();
  root.add(turret);

  const redMat = tier === 2 ? MATS.crimson() : MATS.red();
  const goldMat = MATS.gold();
  const brassMat = MATS.brass();
  const gunmetalMat = MATS.gunmetal();
  const ironMat = MATS.darkIron();
  const woodMat = MATS.wood();
  const emberMat = MATS.ember();

  // Heavy artillery platform
  const padBase = new THREE.Mesh(
    new THREE.CylinderGeometry(0.98, 1.08, 0.28, 10),
    tier === 2 ? gunmetalMat : MATS.darkWood()
  );
  padBase.position.y = 0.14;
  root.add(padBase);

  if (tier >= 1) {
    const brassRing = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.06, 8, 20), goldMat);
    brassRing.rotation.x = Math.PI / 2;
    brassRing.position.y = 0.28;
    root.add(brassRing);
  }

  turret.position.y = 0.28;

  // Heavy wheeled artillery gun carriage
  const trail = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.24, 1.65), woodMat);
  trail.position.set(0, 0.36, -0.05);
  turret.add(trail);

  // Side gun carriage cheeks
  for (const sx of [-0.36, 0.36]) {
    const cheek = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.54, 1.25), tier === 2 ? goldMat : woodMat);
    cheek.position.set(sx, 0.62, 0.12);
    turret.add(cheek);
  }

  // Large spoked artillery wheels
  const wheelRadius = 0.44 + tier * 0.05;
  for (const sx of [-0.56, 0.56]) {
    const wheel = createArtilleryWheel(
      wheelRadius,
      tier === 2 ? goldMat : woodMat,
      tier >= 1 ? goldMat : brassMat
    );
    wheel.position.set(sx, wheelRadius, 0.28);
    turret.add(wheel);
  }

  // Tier 2 & 3 Armored Front Gun Shield (iconic artillery look)
  if (tier >= 1) {
    const shield = new THREE.Mesh(
      new THREE.BoxGeometry(1.18 + tier * 0.16, 0.92, 0.12),
      tier === 2 ? redMat : gunmetalMat
    );
    shield.position.set(0, 0.88, 0.55);
    shield.rotation.x = -0.12;
    turret.add(shield);

    const shieldBorder = new THREE.Mesh(
      new THREE.BoxGeometry(1.24 + tier * 0.16, 0.1, 0.15),
      goldMat
    );
    shieldBorder.position.set(0, 1.32, 0.5);
    turret.add(shieldBorder);
  }

  // Glowing hot-coal furnace brazier mounted under the breech
  const furnace = new THREE.Mesh(new THREE.SphereGeometry(0.24 + tier * 0.05, 10, 8), emberMat);
  furnace.position.set(0, 0.58, -0.35);
  turret.add(furnace);

  // Articulated Nutcracker Artillery Commander standing behind the breech with cannon controls!
  const soldier = new THREE.Group();
  soldier.position.set(0.42, 0.28, -0.68);

  const nutTorso = new THREE.Group();
  soldier.add(nutTorso);

  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 0.62, 10), redMat);
  torso.position.y = 0.36;
  nutTorso.add(torso);

  // Gold epaulettes & chest sash
  for (const sx of [-0.23, 0.23]) {
    const ep = new THREE.Mesh(new THREE.SphereGeometry(0.085, 7, 7), goldMat);
    ep.position.set(sx, 0.62, 0);
    nutTorso.add(ep);
  }

  // Articulated Nutcracker Head + Shako + Chattering Beard
  const nutHeadGroup = new THREE.Group();
  nutHeadGroup.position.set(0, 0.72, 0);
  nutTorso.add(nutHeadGroup);

  const head = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.18, 0.3, 10),
    new THREE.MeshStandardMaterial({ color: 0xfde68a, roughness: 0.65 })
  );
  head.position.y = 0.1;
  nutHeadGroup.add(head);

  for (const ex of [-0.06, 0.06]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.025, 6, 6), ironMat);
    eye.position.set(ex, 0.14, 0.17);
    nutHeadGroup.add(eye);
  }

  const beard = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.24, 6), MATS.snow());
  beard.rotation.x = Math.PI;
  beard.position.set(0, -0.05, 0.14);
  nutHeadGroup.add(beard);

  const shako = new THREE.Mesh(
    new THREE.CylinderGeometry(0.2, 0.17, 0.42 + tier * 0.08, 10),
    tier === 2 ? goldMat : ironMat
  );
  shako.position.y = 0.43;
  nutHeadGroup.add(shako);

  // Articulated Nutcracker Arms with white gloves gripping elevation wheel & firing lever
  const makeNutArm = (side) => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.22, 0.56, 0.03);
    const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.05, 0.38, 7), redMat);
    sleeve.rotation.x = Math.PI / 2 - 0.12;
    sleeve.position.set(side * -0.02, -0.03, 0.17);
    pivot.add(sleeve);
    const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.06, 7), goldMat);
    cuff.rotation.x = Math.PI / 2 - 0.12;
    cuff.position.set(side * -0.02, -0.05, 0.31);
    pivot.add(cuff);
    const glove = new THREE.Mesh(new THREE.SphereGeometry(0.06, 7, 7), MATS.snow());
    glove.position.set(side * -0.03, -0.06, 0.37);
    pivot.add(glove);
    nutTorso.add(pivot);
    return pivot;
  };
  const nutLeftArm = makeNutArm(-1);
  const nutRightArm = makeNutArm(1);
  turret.add(soldier);

  // Cannon Mechanical Controls in front of the Nutcracker:
  // Left: Brass Elevation Gear Wheel on the right carriage cheek
  const nutCrank = new THREE.Group();
  nutCrank.position.set(0.2, 0.78, -0.28);
  const nutWheel = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.028, 6, 14), tier >= 1 ? goldMat : brassMat);
  nutWheel.rotation.y = Math.PI / 2;
  nutCrank.add(nutWheel);
  const nutSpoke = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.28, 6), MATS.steel());
  nutCrank.add(nutSpoke);
  turret.add(nutCrank);

  // Right: Heavy Brass/Red Artillery Firing Lever
  const nutLever = new THREE.Group();
  nutLever.position.set(0.62, 0.52, -0.3);
  const nutStick = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.42, 6), MATS.steel());
  nutStick.position.y = 0.21;
  nutLever.add(nutStick);
  const nutKnob = new THREE.Mesh(new THREE.SphereGeometry(0.068, 8, 8), goldMat);
  nutKnob.position.y = 0.42;
  nutLever.add(nutKnob);
  turret.add(nutLever);

  const nutCrewRig = {
    kind: 'nutcracker',
    torso: nutTorso,
    head: nutHeadGroup,
    beard,
    leftArm: nutLeftArm,
    rightArm: nutRightArm,
    lever: nutLever,
    crank: nutCrank,
    crankAngle: 0
  };

  // Heavy Siege Cannon Barrel Assembly (recoils back on fire!)
  const barrel = new THREE.Group();
  barrel.position.set(0, 0.88, 0.15);
  turret.add(barrel);

  const barrelLen = 1.65 + tier * 0.28;
  const barrelMat = tier === 0 ? gunmetalMat : tier === 1 ? ironMat : gunmetalMat;
  const ringMat = tier === 0 ? brassMat : goldMat;

  // Main long tapered cannon barrel
  const mainTube = new THREE.Mesh(
    new THREE.CylinderGeometry(0.19 + tier * 0.03, 0.32 + tier * 0.04, barrelLen, 14),
    barrelMat
  );
  mainTube.rotation.x = Math.PI / 2 - 0.12;
  mainTube.position.set(0, 0.1, barrelLen * 0.38);
  barrel.add(mainTube);

  // Heavy breech block + cascabel knob
  const breech = new THREE.Mesh(new THREE.SphereGeometry(0.33 + tier * 0.04, 12, 10), barrelMat);
  breech.position.set(0, 0.02, -0.25);
  barrel.add(breech);
  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.13, 8, 8), ringMat);
  knob.position.set(0, 0.0, -0.62);
  barrel.add(knob);

  // Reinforcing artillery barrel bands
  for (const frac of [0.15, 0.48, 0.82]) {
    const r = (0.32 + tier * 0.04) * (1 - frac * 0.35);
    const band = new THREE.Mesh(new THREE.TorusGeometry(r, 0.045, 8, 16), ringMat);
    band.position.set(0, 0.02 + frac * 0.2, -0.1 + frac * barrelLen * 0.92);
    barrel.add(band);
  }

  // Flared Muzzle Brake & glowing furnace bore
  const muzzleZ = -0.1 + barrelLen * 0.95;
  const muzzleY = 0.04 + barrelLen * 0.12;
  const muzzleBrake = new THREE.Mesh(
    new THREE.CylinderGeometry(0.28 + tier * 0.04, 0.22 + tier * 0.03, 0.28, 12),
    ringMat
  );
  muzzleBrake.rotation.x = Math.PI / 2 - 0.12;
  muzzleBrake.position.set(0, muzzleY, muzzleZ);
  barrel.add(muzzleBrake);

  const muzzleGlow = new THREE.Mesh(
    new THREE.CircleGeometry(0.17 + tier * 0.03, 12),
    emberMat
  );
  muzzleGlow.position.set(0, muzzleY + 0.02, muzzleZ + 0.14);
  barrel.add(muzzleGlow);

  // Tier 2 & 3 Twin hydraulic recoil cylinders flanking the barrel
  if (tier >= 1) {
    for (const sx of [-0.34, 0.34]) {
      const piston = new THREE.Mesh(
        new THREE.CylinderGeometry(0.075, 0.075, barrelLen * 0.55, 8),
        tier === 2 ? goldMat : MATS.steel()
      );
      piston.rotation.x = Math.PI / 2 - 0.12;
      piston.position.set(sx, 0.06, barrelLen * 0.2);
      barrel.add(piston);
    }
  }

  // Tier 3 Glowing Yule-Fire vents along sides of barrel
  if (tier === 2) {
    for (const sx of [-0.28, 0.28]) {
      for (const vz of [0.4, 0.85, 1.3]) {
        const vent = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.12, 0.18), emberMat);
        vent.position.set(sx, 0.1 + vz * 0.11, vz);
        barrel.add(vent);
      }
    }
  }

  addShadow(root);
  return {
    root,
    turret,
    barrel,
    crewRig: nutCrewRig,
    baseBarrelZ: 0.15,
    muzzleOffset: new THREE.Vector3(0, 1.38, barrelLen + 0.35)
  };
}

/**
 * Shared crew gunner animation for Elf (Candy Cane), Snowman (Mortar), and Nutcracker (Howitzer).
 */
export function animateCrewRig(rig, dt, elapsedTime, recoil) {
  if (!rig) return;
  if (rig.kind === 'naval') {
    animateNavalRig(rig, dt, elapsedTime, recoil);
    return;
  }
  if (rig.kind === 'mortar') {
    animateMortarRig(rig, dt, elapsedTime, recoil);
    return;
  }
  if (rig.kind === 'ballista') {
    animateBallistaRig(rig, dt, elapsedTime, recoil);
    return;
  }
  const firing = recoil > 0;
  const fireKick = Math.sin(recoil * Math.PI);

  if (rig.kind === 'elf') {
    // Elf: Left hand pulls firing lever, Right hand rapidly cranks the brass wheel
    rig.crankAngle += dt * (firing ? 16 : 1.8);
    rig.crank.rotation.x = rig.crankAngle;

    const crankAmp = firing ? 0.35 : 0.1;
    rig.rightArm.rotation.x = Math.sin(rig.crankAngle) * crankAmp;
    rig.rightArm.position.y = 0.45 + Math.cos(rig.crankAngle) * (firing ? 0.045 : 0.012);

    const idleLever = Math.sin(elapsedTime * 2.2) * 0.15;
    const leverAngle = firing ? -0.6 * fireKick : idleLever;
    rig.lever.rotation.x = leverAngle;
    rig.leftArm.rotation.x = leverAngle * 0.75;

    rig.torso.rotation.x = 0.06 + (firing ? -0.14 * fireKick : Math.sin(elapsedTime * 2.8) * 0.03);
    rig.head.rotation.y = firing ? 0 : Math.sin(elapsedTime * 1.7) * 0.2;
    rig.head.rotation.x = firing ? 0.12 * fireKick : Math.sin(elapsedTime * 2.2) * 0.05;
  } else {
    // Snowman & Nutcracker: Left hand turns elevation wheel, Right hand yanks the artillery firing lever
    rig.crankAngle += dt * (firing ? 7.5 : 1.4);
    rig.crank.rotation.x = rig.crankAngle;

    const baseArmY = rig.kind === 'nutcracker' ? 0.56 : 0.36;
    const wheelAmp = firing ? 0.24 : 0.12;
    rig.leftArm.rotation.x = Math.sin(rig.crankAngle) * wheelAmp;
    rig.leftArm.position.y = baseArmY + Math.cos(rig.crankAngle) * (firing ? 0.035 : 0.014);

    const idleLever = Math.sin(elapsedTime * 1.9) * 0.12;
    const leverAngle = firing ? -0.68 * fireKick : idleLever;
    rig.lever.rotation.x = leverAngle;
    rig.rightArm.rotation.x = leverAngle * 0.82;

    // Bracing against heavy cannon blast + scanning head
    rig.torso.rotation.x = firing ? -0.18 * fireKick : Math.sin(elapsedTime * 2.1) * 0.03;
    rig.head.rotation.y = firing ? 0 : Math.sin(elapsedTime * 1.4) * 0.18;
    rig.head.rotation.x = firing ? 0.15 * fireKick : Math.sin(elapsedTime * 1.9) * 0.04;

    // Classic Nutcracker jaw/beard chatter when firing!
    if (rig.beard) {
      rig.beard.position.y = -0.05 - (firing ? Math.abs(Math.sin(elapsedTime * 34)) * 0.05 : 0);
    }
  }
}

/**
 * Distinct "preparing for assault" idle animations tailored to each armament's personality.
 * Runs when a tower has no active target (or in the Armory previewer).
 */
export function animateTowerIdle(
  modelParts,
  typeId,
  tierIndex,
  dt,
  elapsedTime,
  phaseOffset = 0,
  hasTarget = false,
  isFiring = false,
  baseYaw = 0
) {
  const t = elapsedTime + phaseOffset;

  // 1. TINSEL TESLA TREE: Periodic electrical power-surge cycles & staggered bauble bobbing
  if (typeId === 'tinsel') {
    const surgeCycle = (t * 0.42) % 1; // 0..1 repeating ~2.4s cycle
    const surge = surgeCycle > 0.65 ? Math.sin(((surgeCycle - 0.65) / 0.35) * Math.PI) : 0;

    modelParts.turret.rotation.y += dt * (1.1 + surge * 5.2);
    if (!isFiring) {
      modelParts.turret.position.y = surge * 0.1 + Math.sin(t * 2.2) * 0.025;
      modelParts.turret.scale.setScalar(1 + surge * 0.14);
    }
    if (modelParts.ornamentRing) {
      modelParts.ornamentRing.rotation.y += dt * (0.9 + surge * 2.4);
      modelParts.ornamentRing.position.y =
        (modelParts.ornamentBaseY ?? modelParts.ornamentRing.position.y) +
        Math.sin(t * 2.4) * 0.06;
    }
    return;
  }

  // 2. ORNAMENT FROST-GLOBE: Hypnotic gyroscopic icicle precession & counter-rotating levitation
  if (typeId === 'snowglobe') {
    modelParts.turret.rotation.y = -t * 0.9;
    if (!isFiring) {
      modelParts.turret.position.y = Math.sin(t * 1.8) * 0.085;
      modelParts.turret.rotation.z = Math.sin(t * 1.1) * 0.14;
      modelParts.turret.scale.setScalar(1 + Math.sin(t * 1.8) * 0.035);
    }
    if (modelParts.ornamentRing) {
      modelParts.ornamentRing.rotation.y = t * (0.95 + tierIndex * 0.35);
      modelParts.ornamentRing.rotation.x = Math.sin(t * 0.9) * 0.24;
      modelParts.ornamentRing.rotation.z = Math.cos(t * 0.75) * 0.18;
    }
    return;
  }

  // Cocoa mug always steams and bobs its marshmallows, even in combat
  if (typeId === 'cocoa') animateCocoaMug(modelParts, t);

  if (hasTarget || isFiring) {
    // Reset idle angular velocities when combat takes over so aiming stays crisp
    if (modelParts._idlePhys) {
      modelParts._idlePhys.yawVel = 0;
      modelParts._idlePhys.elevVel = 0;
    }
    return;
  }

  // Per-tower spring-damper physics state for realistic mechanical inertia & overshoot
  if (!modelParts._idlePhys) {
    modelParts._idlePhys = { yawVel: 0, elevVel: 0 };
  }
  const phys = modelParts._idlePhys;

  // Damped spring yaw solver: lower stiffness & damping = heavier, weightier inertia with slight overshoot
  const springYaw = (targetYaw, stiffness, damping) => {
    let diff = targetYaw - modelParts.turret.rotation.y;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    const accel = diff * stiffness - phys.yawVel * damping;
    phys.yawVel += accel * dt;
    modelParts.turret.rotation.y += phys.yawVel * dt;
  };

  // Damped spring barrel elevation solver
  const springElev = (targetElev, stiffness, damping) => {
    if (!modelParts.barrel) return;
    const diff = targetElev - modelParts.barrel.rotation.x;
    const accel = diff * stiffness - phys.elevVel * damping;
    phys.elevVel += accel * dt;
    modelParts.barrel.rotation.x += phys.elevVel * dt;
  };

  // Mass factor: upgraded tiers carry heavier barrels/armor so they feel even weightier
  const tierMass = 1 + tierIndex * 0.22;

  // 3. SNOWBALL MORTAR: Heavy artillery range-finding with weighty elevation & yaw inertia
  if (typeId === 'snowball') {
    const slightDrift = Math.sin(t * 0.28) * 0.14;
    springYaw(baseYaw + slightDrift, 8.0 / tierMass, 3.2);

    if (modelParts.barrel) {
      // Stepped high/low elevation targets so the heavy mortar accelerates, overshoots slightly, and settles
      const elevStep = Math.floor(t * 0.36) % 2 === 0 ? 0.13 : -0.15;
      springElev(elevStep, 9.5 / tierMass, 3.3);
      modelParts.barrel.position.z = modelParts.baseBarrelZ ?? 0.14;
    }
    return;
  }

  // 4. CANDY CANE BALLISTA: Light, nimble stepped sentry lookout + Gatling test-rev
  if (typeId === 'candycane') {
    const stepCycle = Math.floor(t * 0.55) % 4; // 0: center, 1: left, 2: center, 3: right
    const stepOffsets = [0, 0.44, 0, -0.44];
    springYaw(baseYaw + stepOffsets[stepCycle], 42, 8.6);

    if (modelParts.spinner) {
      const revPhase = (t * 0.45) % 1;
      const revSpeed = revPhase > 0.72 ? Math.sin(((revPhase - 0.72) / 0.28) * Math.PI) * 9.5 : 0.25;
      modelParts.spinner.rotation.z += dt * revSpeed;
    }
    return;
  }

  // 6. HOT COCOA CANNON: lazy barista swivel, sloshing as it turns
  if (typeId === 'cocoa') {
    springYaw(baseYaw + Math.sin(t * 0.5) * 0.3, 9, 3);
    modelParts.turret.rotation.z = Math.max(-0.1, Math.min(0.1, -phys.yawVel * 0.12));
    return;
  }

  // 5. NUTCRACKER HOWITZER: Heaviest cast-iron siege inertia — slow acceleration, weighty overshoot & settle
  if (typeId === 'nutcracker') {
    const guardStep = Math.floor(t * 0.22) % 2 === 0 ? -0.22 : 0.22;
    springYaw(baseYaw + guardStep, 5.5 / tierMass, 2.5);

    if (modelParts.barrel) {
      // Heavy hydraulic breech check with sluggish weight
      const checkCycle = (t * 0.32) % 1;
      const targetPump = checkCycle > 0.78 ? Math.sin(((checkCycle - 0.78) / 0.22) * Math.PI) : 0;
      const targetZ = (modelParts.baseBarrelZ ?? 0.15) - targetPump * 0.14;
      modelParts.barrel.position.z += (targetZ - modelParts.barrel.position.z) * Math.min(1, dt * 4.5);
      springElev(-targetPump * 0.09, 7.5 / tierMass, 2.9);
    }
  }
}

let SHARED_PEPPERMINT_MAT = null;
function getPeppermintFaceMat() {
  if (SHARED_PEPPERMINT_MAT) return SHARED_PEPPERMINT_MAT;
  if (typeof document === 'undefined') return MATS.snow();
  const size = 128;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');
  const cx = size / 2;
  const cy = size / 2;
  const rad = size * 0.48;

  // Glossy peppermint white candy base
  ctx.fillStyle = '#fff8f8';
  ctx.beginPath();
  ctx.arc(cx, cy, rad, 0, Math.PI * 2);
  ctx.fill();

  // 6 classic curved crimson peppermint pinwheel swirls
  const arms = 6;
  ctx.fillStyle = '#dc2626';
  for (let i = 0; i < arms; i++) {
    const baseA = (i / arms) * Math.PI * 2;
    const sweep = (Math.PI * 2) / (arms * 2.15);
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    const steps = 16;
    for (let s = 1; s <= steps; s++) {
      const t = s / steps;
      const r = t * rad;
      const twist = t * 1.35;
      const a = baseA + twist;
      ctx.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
    }
    for (let s = steps; s >= 1; s--) {
      const t = s / steps;
      const r = t * rad;
      const twist = t * 1.35;
      const a = baseA + twist + sweep * (0.55 + 0.55 * t);
      ctx.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
    }
    ctx.closePath();
    ctx.fill();
  }

  // Soft glossy candy specular highlight
  const sheen = ctx.createRadialGradient(cx - rad * 0.28, cy - rad * 0.28, 2, cx, cy, rad);
  sheen.addColorStop(0, 'rgba(255, 255, 255, 0.48)');
  sheen.addColorStop(0.45, 'rgba(255, 255, 255, 0.08)');
  sheen.addColorStop(1, 'rgba(185, 28, 28, 0.12)');
  ctx.fillStyle = sheen;
  ctx.beginPath();
  ctx.arc(cx, cy, rad, 0, Math.PI * 2);
  ctx.fill();

  const tex = new THREE.CanvasTexture(c);
  tex.needsUpdate = true;
  const mat = new THREE.MeshLambertMaterial({ map: tex });
  mat.userData.shared = true;
  SHARED_PEPPERMINT_MAT = mat;
  return mat;
}

/**
 * Builds a physical 3D Power-Up Accessory mesh to mount onto a tower.
 * Returns { root, spinner, bobPhase }
 */
export function buildAccessoryModel(powerupId) {
  const root = new THREE.Group();
  let spinner = null;
  let bobTarget = null;

  // Grounded octagonal iron/brass socket base bolted flush onto the tower pad rim (y = 0)
  const socketFlange = new THREE.Mesh(
    new THREE.CylinderGeometry(0.24, 0.29, 0.10, 8),
    MATS.darkIron()
  );
  socketFlange.position.y = 0.05;
  socketFlange.castShadow = true;
  root.add(socketFlange);

  const mountBase = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.22, 0.14, 8),
    MATS.brass()
  );
  mountBase.position.y = 0.16;
  mountBase.castShadow = true;
  root.add(mountBase);

  if (powerupId === 'scope') {
    // Peppermint Rangefinder: brass spyglass mounted on a short turret post
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 0.28, 8), MATS.brass());
    post.position.y = 0.34;
    root.add(post);

    const pivot = new THREE.Group();
    pivot.position.y = 0.50;
    const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 0.56, 10), MATS.red());
    tube.rotation.x = Math.PI / 2;
    pivot.add(tube);

    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.12, 10), MATS.gold());
    band.rotation.x = Math.PI / 2;
    pivot.add(band);

    const lens = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 8), MATS.starCyan());
    lens.position.z = 0.28;
    lens.scale.set(1, 1, 0.5);
    pivot.add(lens);

    const dish = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.03, 6, 16), MATS.gold());
    dish.position.z = 0.22;
    pivot.add(dish);

    root.add(pivot);
    spinner = pivot;
  } else if (powerupId === 'rapidGear') {
    // Elf Clockwork Turbo: grounded brass axle housing + spinning golden cogwheel
    const housing = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.34, 0.16), MATS.darkIron());
    housing.position.y = 0.36;
    root.add(housing);

    const gear = new THREE.Group();
    gear.position.y = 0.52;
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.06, 6, 16), MATS.gold());
    gear.add(rim);
    const hub = new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 0), MATS.green());
    gear.add(hub);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const tooth = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.13, 0.09), MATS.brass());
      tooth.position.set(Math.cos(a) * 0.29, Math.sin(a) * 0.29, 0);
      tooth.rotation.z = a;
      gear.add(tooth);
    }
    root.add(gear);
    spinner = gear;
  } else if (powerupId === 'yuleCore') {
    // Yule Furnace Core: grounded iron brazier bowl + glowing molten ember crystal
    const cage = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.18, 0.24, 8), MATS.darkIron());
    cage.position.y = 0.32;
    root.add(cage);

    const ember = new THREE.Mesh(new THREE.OctahedronGeometry(0.22, 0), MATS.ember());
    ember.position.y = 0.58;
    ember.scale.set(0.95, 1.25, 0.95);
    root.add(ember);

    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.035, 6, 16), MATS.gold());
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.44;
    root.add(ring);
    spinner = ember;
    bobTarget = ember;
  } else if (powerupId === 'frostCrystal') {
    // Glacial Cryo-Lens: grounded crystal emitter base + spinning ice cluster
    const cluster = new THREE.Group();
    cluster.position.y = 0.54;
    const mainShard = new THREE.Mesh(new THREE.OctahedronGeometry(0.22, 0), MATS.starCyan());
    mainShard.scale.set(0.75, 1.55, 0.75);
    cluster.add(mainShard);

    for (const sx of [-0.16, 0.16]) {
      const mini = new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 0), MATS.crystal());
      mini.position.set(sx, -0.06, 0.06);
      mini.rotation.z = sx * -2.2;
      mini.scale.set(0.7, 1.35, 0.7);
      cluster.add(mini);
    }

    const halo = new THREE.Mesh(new THREE.TorusGeometry(0.29, 0.03, 6, 18), MATS.ice());
    halo.rotation.x = Math.PI / 2.6;
    cluster.add(halo);
    root.add(cluster);
    spinner = cluster;
    bobTarget = cluster;
  } else if (powerupId === 'starAmplifier') {
    // North Star Prism: grounded brass spire + radiant 3D golden star
    const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.11, 0.26, 8), MATS.gold());
    spire.position.y = 0.32;
    root.add(spire);

    const star = new THREE.Group();
    star.position.y = 0.62;
    const s1 = new THREE.Mesh(new THREE.OctahedronGeometry(0.24, 0), MATS.starGold());
    s1.scale.set(1.0, 1.45, 0.45);
    star.add(s1);
    const s2 = new THREE.Mesh(new THREE.OctahedronGeometry(0.24, 0), MATS.starGold());
    s2.rotation.z = Math.PI / 2;
    s2.scale.set(1.0, 1.45, 0.45);
    star.add(s2);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.035, 6, 18), MATS.gold());
    ring.rotation.x = Math.PI / 2;
    star.add(ring);
    root.add(star);
    spinner = star;
    bobTarget = star;
  } else {
    // Candy Gold Mint: grounded pedestal + classic red-and-white swirling peppermint disc with golden rim
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.09, 0.22, 8), MATS.gold());
    post.position.y = 0.30;
    root.add(post);

    const coin = new THREE.Group();
    coin.position.y = 0.56;
    const mintBody = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 0.085, 20), MATS.snow());
    mintBody.rotation.x = Math.PI / 2;
    coin.add(mintBody);

    const pepMat = getPeppermintFaceMat();
    const faceGeo = new THREE.CircleGeometry(0.245, 20);
    const frontFace = new THREE.Mesh(faceGeo, pepMat);
    frontFace.position.z = 0.045;
    coin.add(frontFace);

    const backFace = new THREE.Mesh(faceGeo, pepMat);
    backFace.rotation.y = Math.PI;
    backFace.position.z = -0.045;
    coin.add(backFace);

    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.255, 0.036, 8, 20), MATS.gold());
    coin.add(rim);
    root.add(coin);
    spinner = coin;
  }

  combineMeshes(root, new Set([spinner, bobTarget].filter(Boolean)));
  return {
    root,
    spinner,
    bobTarget,
    bobBaseY: bobTarget ? bobTarget.position.y : 0,
    bobPhase: Math.random() * Math.PI * 2
  };
}
