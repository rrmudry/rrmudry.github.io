import * as THREE from 'three';
import { combineMeshes, PAINTED } from '../entities/CombineMeshes.js';
import { ACTIVE_MAP, PATH_WAYPOINTS, BUILD_PADS, ROAD_SEGMENTS, lakeEdge, isOnLakeAt } from '../game/Config.js';

/**
 * The glowing rings on the build pads, all drawn in one step.
 * add() hands back a stand-in for each ring's material so the game can recolor one ring at a time.
 */
class PadRings {
  constructor(count) {
    const geo = new THREE.TorusGeometry(1.05, 0.075, 8, 24);
    geo.rotateX(Math.PI / 2);
    this.colors = new THREE.InstancedBufferAttribute(new Float32Array(count * 3), 3);
    this.glows = new THREE.InstancedBufferAttribute(new Float32Array(count * 3), 3);
    geo.setAttribute('color', this.colors);
    geo.setAttribute('paintGlow', this.glows);
    this.mesh = new THREE.InstancedMesh(geo, PAINTED, count);
    this.mesh.frustumCulled = false;
    this.next = 0;
  }

  add(x, z) {
    const i = this.next++;
    const { colors, glows } = this;
    const color = new THREE.Color();
    const glowColor = new THREE.Color(0x0284c7);
    this.mesh.setMatrixAt(i, new THREE.Matrix4().makeTranslation(x, 0.27, z));
    const ring = {
      color: {
        setHex(hex) {
          color.setHex(hex);
          colors.setXYZ(i, color.r, color.g, color.b);
          colors.needsUpdate = true;
        }
      },
      set emissiveIntensity(v) {
        glows.setXYZ(i, glowColor.r * v, glowColor.g * v, glowColor.b * v);
        glows.needsUpdate = true;
      }
    };
    ring.color.setHex(0x38bdf8);
    ring.emissiveIntensity = 0.55;
    return ring;
  }
}

// Shared by every lamppost so their glows can be drawn together
const LAMP_HALO_MAT = new THREE.MeshBasicMaterial({
  color: 0xffcf70,
  transparent: true,
  opacity: 0.22,
  blending: THREE.AdditiveBlending,
  depthWrite: false
});

export class WorldBuilder {
  constructor(scene) {
    this.scene = scene;
    this.padMeshes = [];
    this.animatedObjects = [];
    this.smokePuffs = [];
    this.snowSystem = null;
    this.portalRing = null;
    this.portalInnerRing = null;
    this.portalCore = null;
    this.riftGlowMat = null;
    this.portalEmbers = [];
    this.portalFlames = [];
    this.workshopGear = null;
    this.garageDoor = null;
    this.garageOpen = false;
    this.workshopRoot = null;
    this.lowQuality = false;
    this.activeSnowCount = 360;
  }

  setLowQuality(isLow) {
    this.lowQuality = !!isLow;
    if (this.snowSystem) {
      const total = this.snowSystem.userData.count;
      this.activeSnowCount = this.lowQuality ? Math.min(60, total) : total;
      this.snowSystem.geometry.setDrawRange(0, this.activeSnowCount);
    }
    this.portalEmbers.forEach((e) => {
      e.visible = !this.lowQuality;
    });
    this.smokePuffs.forEach((p) => {
      p.visible = !this.lowQuality;
    });
  }

  build() {
    this.setupLighting();
    this.buildSkyAndAurora();
    this.buildTerrain();
    if (ACTIVE_MAP.lake) this.buildFrozenLake(ACTIVE_MAP.lake);
    this.buildPath();
    this.buildBuildPads();
    this.buildSantasWorkshop();
    this.buildKrampusPortal();
    this.buildScenery();
    this.buildSnowfall();
    this.combineScenery();
    return {
      padMeshes: this.padMeshes
    };
  }

  /** Fold everything that never moves into a few big pieces (about 220 drawing steps down to 50) */
  combineScenery() {
    combineMeshes(
      this.scene,
      new Set([
        this.garageDoor,
        this.workshopGear,
        this.portalRing,
        this.portalInnerRing,
        this.portalCore,
        ...this.portalFlames,
        ...this.portalEmbers,
        ...this.smokePuffs,
        ...this.auroras,
        ...(this.lakeFish || []),
        ...(this.hutAnimated || [])
      ])
    );
  }

  setupLighting() {
    const theme = ACTIVE_MAP.theme || {};
    this.scene.background = new THREE.Color(theme.skyColor ?? 0x0b162c);
    this.scene.fog = new THREE.FogExp2(theme.fogColor ?? 0x0d1b36, 0.0145);

    const hemi = new THREE.HemisphereLight(0xb8d4ff, 0x2a3a5c, 1.05);
    this.scene.add(hemi);

    // Crisp winter moonlight casting soft shadows
    const moonLight = new THREE.DirectionalLight(0xdbeafe, 1.55);
    moonLight.position.set(-18, 32, 16);
    moonLight.castShadow = true;
    moonLight.shadow.mapSize.width = 1024;
    moonLight.shadow.mapSize.height = 1024;
    moonLight.shadow.camera.near = 5;
    moonLight.shadow.camera.far = 85;
    const d = 28;
    moonLight.shadow.camera.left = -d;
    moonLight.shadow.camera.right = d;
    moonLight.shadow.camera.top = d;
    moonLight.shadow.camera.bottom = -d;
    moonLight.shadow.bias = -0.0005;
    this.scene.add(moonLight);

    // Warm festive rim fill from Santa's Workshop side
    const warmFill = new THREE.DirectionalLight(0xffb86c, 0.55);
    warmFill.position.set(24, 14, 12);
    this.scene.add(warmFill);
  }

  buildSkyAndAurora() {
    // Twinkling starfield dome
    const starCount = 420;
    const starGeo = new THREE.BufferGeometry();
    const starPos = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.random() * Math.PI * 0.42;
      const r = 68 + Math.random() * 14;
      starPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      starPos[i * 3 + 1] = r * Math.cos(phi) + 4;
      starPos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
    }
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
    const starMat = new THREE.PointsMaterial({
      color: 0xe0f2fe,
      size: 0.45,
      transparent: true,
      opacity: 0.85
    });
    this.scene.add(new THREE.Points(starGeo, starMat));

    // Distant Aurora Borealis glowing ribbons (tinted by daily map theme)
    const theme = ACTIVE_MAP.theme || {};
    const auroraMat1 = new THREE.MeshBasicMaterial({
      color: theme.aurora1 ?? 0x34d399,
      transparent: true,
      opacity: 0.17,
      side: THREE.DoubleSide,
      depthWrite: false
    });
    const auroraMat2 = new THREE.MeshBasicMaterial({
      color: theme.aurora2 ?? 0x38bdf8,
      transparent: true,
      opacity: 0.14,
      side: THREE.DoubleSide,
      depthWrite: false
    });

    const curve1 = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-42, 18, -36),
      new THREE.Vector3(-14, 24, -42),
      new THREE.Vector3(16, 20, -38),
      new THREE.Vector3(42, 26, -32)
    ]);
    const ribbonGeo1 = new THREE.TubeGeometry(curve1, 32, 3.2, 4, false);
    ribbonGeo1.scale(1, 2.2, 0.25);
    const aurora1 = new THREE.Mesh(ribbonGeo1, auroraMat1);
    this.scene.add(aurora1);

    const curve2 = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-36, 22, -40),
      new THREE.Vector3(-4, 27, -44),
      new THREE.Vector3(24, 23, -40),
      new THREE.Vector3(46, 21, -34)
    ]);
    const ribbonGeo2 = new THREE.TubeGeometry(curve2, 32, 2.6, 4, false);
    ribbonGeo2.scale(1, 2.0, 0.25);
    const aurora2 = new THREE.Mesh(ribbonGeo2, auroraMat2);
    this.scene.add(aurora2);

    this.auroras = [aurora1, aurora2];
    this.animatedObjects.push((t) => {
      aurora1.position.y = Math.sin(t * 0.45) * 1.2;
      aurora2.position.y = Math.cos(t * 0.35) * 1.1;
      auroraMat1.opacity = 0.13 + Math.sin(t * 0.7) * 0.04;
      auroraMat2.opacity = 0.11 + Math.cos(t * 0.6) * 0.04;
    });
  }

  buildTerrain() {
    // Base snowy plateau
    const groundGeo = new THREE.PlaneGeometry(92, 74, 48, 40);
    groundGeo.rotateX(-Math.PI / 2);

    const pos = groundGeo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      // Keep the playable valley flat (y=0), raise surrounding snowy hills
      const distFromPlay = Math.max(Math.abs(x) - 23, Math.abs(z) - 15.5, 0);
      if (distFromPlay > 0) {
        const hill =
          Math.pow(distFromPlay * 0.24, 1.35) *
          (0.85 + 0.35 * Math.sin(x * 0.25) * Math.cos(z * 0.25));
        pos.setY(i, hill);
      } else {
        // Tiny subtle snow ripple away from path
        pos.setY(i, Math.sin(x * 0.4) * Math.cos(z * 0.4) * 0.04);
      }
    }
    groundGeo.computeVertexNormals();

    const groundMat = new THREE.MeshLambertMaterial({
      color: ACTIVE_MAP.theme?.groundColor ?? 0xe8f3ff
    });
    const ground = new THREE.Mesh(groundGeo, groundMat);
    ground.receiveShadow = true;
    this.scene.add(ground);

    // Frozen reflective ice pond in bottom-left scenic corner (only when clear of path & pads)
    if (this.isClearOfMap(-16.5, 11.8, 3.6, 3.0)) {
      const pondGeo = new THREE.CircleGeometry(4.2, 24);
      pondGeo.rotateX(-Math.PI / 2);
      const pondMat = new THREE.MeshLambertMaterial({
        color: 0x7dd3fc,
        emissive: 0x0c4a6e,
        emissiveIntensity: 0.25
      });
      const pond = new THREE.Mesh(pondGeo, pondMat);
      pond.position.set(-16.5, 0.04, 11.8);
      pond.scale.set(1.2, 1, 0.82);
      pond.receiveShadow = true;
      this.scene.add(pond);
    }
  }

  /** Cobblestone texture: one tile covers ROAD_TILE world units, wraps seamlessly */
  getRoadMaterial() {
    if (this.roadMaterial) return this.roadMaterial;
    const S = 256;
    const c = document.createElement('canvas');
    c.width = c.height = S;
    const g = c.getContext('2d');
    let seed = 11;
    const rand = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
    g.fillStyle = '#7f8a9c';
    g.fillRect(0, 0, S, S);
    const tones = ['#a4adbb', '#a9b1be', '#a9a5a0', '#a0a7b3', '#adb4c0', '#a5a19d'];
    const rows = 8;
    const rh = S / rows;
    const stone = (x, y, w, h, tone) => {
      const r = Math.min(w, h) * 0.32;
      for (const ox of [-S, 0, S]) {
        const sx = x + ox;
        g.beginPath();
        g.roundRect(sx, y, w, h, r);
        g.fillStyle = tone;
        g.fill();
        // Light top edge, shadowed bottom edge
        g.beginPath();
        g.roundRect(sx + 2, y + 1.5, w - 4, h * 0.35, r * 0.7);
        g.fillStyle = 'rgba(255,255,255,0.07)';
        g.fill();
        g.beginPath();
        g.roundRect(sx + 2, y + h * 0.7, w - 4, h * 0.28, r * 0.6);
        g.fillStyle = 'rgba(15,23,42,0.07)';
        g.fill();
      }
    };
    for (let r = 0; r < rows; r++) {
      let x = (r % 2) * -22 - rand() * 8;
      while (x < S) {
        const w = 34 + rand() * 22;
        stone(x + 1.5, r * rh + 1.5, w - 3, rh - 3, tones[Math.floor(rand() * tones.length)]);
        x += w;
      }
    }
    // Snow caught in the cracks
    g.fillStyle = 'rgba(241,245,249,0.75)';
    for (let i = 0; i < 70; i++) {
      const r = Math.floor(rand() * rows);
      const x = rand() * S;
      g.beginPath();
      g.ellipse(x, r * rh + (rand() < 0.5 ? 1 : rh - 1), 3 + rand() * 6, 1.6 + rand() * 1.4, 0, 0, Math.PI * 2);
      g.fill();
    }
    // A light dusting of snow over everything, then soften the edges
    for (let i = 0; i < 260; i++) {
      g.fillStyle = `rgba(241,245,249,${0.08 + rand() * 0.14})`;
      const x = rand() * S;
      const y = rand() * S;
      const r = 4 + rand() * 14;
      for (const ox of [-S, 0, S]) for (const oy of [-S, 0, S]) {
        g.beginPath();
        g.arc(x + ox, y + oy, r, 0, Math.PI * 2);
        g.fill();
      }
    }
    const soft = document.createElement('canvas');
    soft.width = soft.height = S;
    const sg = soft.getContext('2d');
    // Blur with wrap-around so the tile edges still match
    sg.filter = 'blur(1.2px)';
    for (const ox of [-S, 0, S]) for (const oy of [-S, 0, S]) sg.drawImage(c, ox, oy);
    const tex = new THREE.CanvasTexture(soft);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.anisotropy = 4;
    this.roadMaterial = new THREE.MeshLambertMaterial({ map: tex });
    return this.roadMaterial;
  }

  /** A flat road slab `width` × `len` with texture coordinates in world units, so stones stay the same size */
  makeRoadSlab(width, len) {
    const TILE = 2.8;
    const geo = new THREE.BoxGeometry(width, 0.14, len);
    const uv = geo.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, (uv.getX(i) * width) / TILE, (uv.getY(i) * len) / TILE);
    const m = new THREE.Mesh(geo, this.getRoadMaterial());
    m.receiveShadow = true;
    return m;
  }

  buildPath() {
    const lake = ACTIVE_MAP.lake || null;
    const onLake = (x, z) => isOnLakeAt(lake, x, z, 1.02);
    const pathMat = this.getRoadMaterial();

    const pathWidth = 2.55;
    const crossing = ACTIVE_MAP.crossing || null;
    const onPlaza = (x, z) =>
      !!crossing && Math.hypot(x - crossing.x, z - crossing.z) < crossing.radius;
    const bankTransforms = [];
    let seed = 3;
    const rand = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;

    for (let i = 0; i < PATH_WAYPOINTS.length - 1; i++) {
      const a = PATH_WAYPOINTS[i];
      const b = PATH_WAYPOINTS[i + 1];
      const dx = b.x - a.x;
      const dz = b.z - a.z;
      const len = Math.hypot(dx, dz);
      const angle = Math.atan2(dx, dz);

      // Cobblestone strip (diagonal maps get round joints; square overlaps would stick out as spikes).
      // Each segment sits a hair higher than the last so overlapping corners don't flicker.
      if (crossing) {
        const joint = new THREE.Mesh(
          new THREE.CylinderGeometry(pathWidth / 2, pathWidth / 2, 0.14, 28),
          pathMat
        );
        joint.position.set(b.x, 0.04 + i * 0.002, b.z);
        joint.receiveShadow = true;
        this.scene.add(joint);
      }
      const seg = this.makeRoadSlab(pathWidth, crossing ? len : len + pathWidth * 0.72);
      seg.position.set((a.x + b.x) / 2, 0.04 + i * 0.002, (a.z + b.z) / 2);
      seg.rotation.y = angle;
      this.scene.add(seg);

      // Soft, uneven snowbanks along both edges (one instanced draw call for the whole road)
      const nx = -dz / len;
      const nz = dx / len;
      for (let d = 0; d <= len; d += 0.42 + rand() * 0.3) {
        const px = a.x + (dx / len) * d;
        const pz = a.z + (dz / len) * d;
        if (onPlaza(px, pz)) continue;
        for (const side of [-1, 1]) {
          const off = pathWidth * 0.5 + 0.12 + rand() * 0.12;
          const bx = px + side * off * nx;
          const bz = pz + side * off * nz;
          if (onLake(bx, bz)) continue;
          if (this.isOnOtherSegment(bx, bz, i, pathWidth * 0.5 + 0.25)) continue;
          if (rand() < 0.12) continue; // little gaps
          const sz = 0.75 + rand() * 0.6;
          bankTransforms.push({ x: bx, z: bz, sx: sz * 0.7, sy: 0.32 + rand() * 0.22, sz: sz, rot: angle + (rand() - 0.5) * 0.5 });
        }
      }
    }

    if (crossing) this.buildPeppermintPlaza(crossing);

    if (bankTransforms.length) {
      const dummy = new THREE.Object3D();
      const bankMesh = new THREE.InstancedMesh(
        new THREE.SphereGeometry(0.42, 9, 6),
        new THREE.MeshLambertMaterial({ color: 0xf1f5f9 }),
        bankTransforms.length
      );
      bankMesh.receiveShadow = true;
      bankTransforms.forEach((t, idx) => {
        dummy.position.set(t.x, 0.06, t.z);
        dummy.rotation.set(0, t.rot, 0);
        dummy.scale.set(t.sx, t.sy, t.sz);
        dummy.updateMatrix();
        bankMesh.setMatrixAt(idx, dummy.matrix);
      });
      bankMesh.instanceMatrix.needsUpdate = true;
      this.scene.add(bankMesh);
    }
  }

  /** True when a point sits on the road surface of any segment other than `ownIndex` */
  isOnOtherSegment(x, z, ownIndex, halfWidth) {
    for (let i = 0; i < ROAD_SEGMENTS.length; i++) {
      if (i === ownIndex) continue;
      const { a, b } = ROAD_SEGMENTS[i];
      const vx = b.x - a.x;
      const vz = b.z - a.z;
      const t = Math.max(0, Math.min(1, ((x - a.x) * vx + (z - a.z) * vz) / (vx * vx + vz * vz || 1)));
      if (Math.hypot(x - a.x - t * vx, z - a.z - t * vz) < halfWidth) return true;
    }
    return false;
  }

  /** Giant painted peppermint where a daily map's road crosses itself */
  buildPeppermintPlaza({ x, z, radius }) {
    const size = 512;
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const g = c.getContext('2d');
    const mid = size / 2;
    g.fillStyle = '#fff5f5';
    g.beginPath();
    g.arc(mid, mid, mid, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#d4213d';
    const arms = 8;
    for (let i = 0; i < arms; i++) {
      const a0 = (i / arms) * Math.PI * 2;
      const span = Math.PI / arms;
      g.beginPath();
      g.moveTo(mid, mid);
      for (let s = 0; s <= 24; s++) {
        const r = (s / 24) * mid * 0.93;
        const a = a0 + (s / 24) * 0.9;
        g.lineTo(mid + Math.cos(a) * r, mid + Math.sin(a) * r);
      }
      for (let s = 24; s >= 0; s--) {
        const r = (s / 24) * mid * 0.93;
        const a = a0 + span + (s / 24) * 0.9;
        g.lineTo(mid + Math.cos(a) * r, mid + Math.sin(a) * r);
      }
      g.closePath();
      g.fill();
    }
    g.lineWidth = 16;
    g.strokeStyle = '#f5c451';
    g.beginPath();
    g.arc(mid, mid, mid - 10, 0, Math.PI * 2);
    g.stroke();
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;

    const disc = new THREE.Mesh(
      new THREE.CylinderGeometry(radius, radius * 1.06, 0.1, 40),
      [
        new THREE.MeshLambertMaterial({ color: 0xb91c1c }),
        new THREE.MeshLambertMaterial({ map: tex, color: 0xe8e2e6 }),
        new THREE.MeshLambertMaterial({ color: 0xb91c1c })
      ]
    );
    disc.position.set(x, 0.075, z);
    disc.receiveShadow = true;
    this.scene.add(disc);
  }

  buildBuildPads() {
    const baseMat = new THREE.MeshLambertMaterial({
      color: 0x6b4423
    });
    const trimMat = new THREE.MeshLambertMaterial({
      color: 0xd97706
    });

    const rings = new PadRings(BUILD_PADS.length);
    this.scene.add(rings.mesh);

    BUILD_PADS.forEach((pad) => {
      const group = new THREE.Group();
      group.position.set(pad.x, 0, pad.z);

      // Raised octagonal wooden/stone defense pad
      const slab = new THREE.Mesh(
        new THREE.CylinderGeometry(1.28, 1.42, 0.26, 8),
        baseMat
      );
      slab.position.y = 0.13;
      slab.receiveShadow = true;
      slab.castShadow = true;
      group.add(slab);

      const ringMat = rings.add(pad.x, pad.z);

      // Corner brass rivets
      for (let i = 0; i < 4; i++) {
        const ang = (i * Math.PI) / 2 + Math.PI / 4;
        const rivet = new THREE.Mesh(new THREE.SphereGeometry(0.09, 6, 6), trimMat);
        rivet.position.set(Math.cos(ang) * 1.12, 0.28, Math.sin(ang) * 1.12);
        group.add(rivet);
      }

      // Invisible larger raycast hit target for effortless clicking
      const hitMesh = new THREE.Mesh(
        new THREE.CylinderGeometry(1.45, 1.45, 0.7, 12),
        new THREE.MeshBasicMaterial({ visible: false })
      );
      hitMesh.position.y = 0.35;
      hitMesh.userData = {
        type: 'pad',
        padId: pad.id,
        padData: pad,
        ringMat,
        group
      };
      group.add(hitMesh);

      this.scene.add(group);
      this.padMeshes.push(hitMesh);
    });
  }

  buildSantasWorkshop() {
    const ws = new THREE.Group();
    const lastWp = PATH_WAYPOINTS[PATH_WAYPOINTS.length - 1];
    const prevWp = PATH_WAYPOINTS[PATH_WAYPOINTS.length - 2];
    const dx = lastWp.x - prevWp.x;
    const dz = lastWp.z - prevWp.z;
    const len = Math.hypot(dx, dz) || 1;
    ws.position.set(lastWp.x + (dx / len) * 2.9, 0, lastWp.z + (dz / len) * 2.9);
    ws.rotation.y = Math.atan2(-dx, -dz); // Face the incoming path

    const logMat = new THREE.MeshLambertMaterial({ color: 0x7c3f1d });
    const redPaintMat = new THREE.MeshLambertMaterial({ color: 0xb91c1c });
    const trimMat = new THREE.MeshLambertMaterial({ color: 0xfef3c7 });
    const snowRoofMat = new THREE.MeshLambertMaterial({ color: 0xf8fafc });
    const goldMat = new THREE.MeshLambertMaterial({
      color: 0xfbbf24
    });
    const windowGlowMat = new THREE.MeshLambertMaterial({
      color: 0xfef08a,
      emissive: 0xf59e0b,
      emissiveIntensity: 1.5
    });
    const icicleGeo = new THREE.ConeGeometry(0.11, 0.6, 6);
    icicleGeo.rotateX(Math.PI);

    // Same look as the ice-fishing shack: plank walls, cream corner trim,
    // a peaked roof with a thick snow cap, a rounded snow lip and icicles.
    const W = 6.2;           // width (x)
    const D = 4.8;           // depth (z); the front faces +z
    const base = 0.7;        // top of the stone foundation
    const wallTop = base + 3.4;
    const peak = 2.2;

    // Stone foundation with snow drifted against it
    const foundation = new THREE.Mesh(
      new THREE.BoxGeometry(W + 0.6, base, D + 0.6),
      new THREE.MeshLambertMaterial({ color: 0x64748b })
    );
    foundation.position.y = base / 2;
    foundation.castShadow = true;
    foundation.receiveShadow = true;
    ws.add(foundation);

    // Plank walls: one box with a striped plank texture (alternating reds, dark seams)
    const plankCanvas = document.createElement('canvas');
    plankCanvas.width = 64;
    plankCanvas.height = 256;
    const pg = plankCanvas.getContext('2d');
    const planks = 10;
    for (let i = 0; i < planks; i++) {
      pg.fillStyle = i % 2 ? '#991b1b' : '#b91c1c';
      pg.fillRect(0, (i * 256) / planks, 64, 256 / planks);
      pg.fillStyle = 'rgba(60,10,10,0.45)';
      pg.fillRect(0, ((i + 1) * 256) / planks - 2, 64, 2);
    }
    const plankTex = new THREE.CanvasTexture(plankCanvas);
    plankTex.colorSpace = THREE.SRGBColorSpace;
    plankTex.wrapS = plankTex.wrapT = THREE.RepeatWrapping;
    const plankMat = new THREE.MeshLambertMaterial({ map: plankTex });
    const body = new THREE.Mesh(new THREE.BoxGeometry(W, wallTop - base, D), plankMat);
    body.position.y = (base + wallTop) / 2;
    body.castShadow = true;
    body.receiveShadow = true;
    ws.add(body);

    // Gable ends (front and back), planked at the same board width as the walls
    const gableTex = plankTex.clone();
    gableTex.repeat.set(1 / W, 1 / (wallTop - base));
    gableTex.needsUpdate = true;
    const gableShape = new THREE.Shape();
    gableShape.moveTo(-W / 2, 0);
    gableShape.lineTo(W / 2, 0);
    gableShape.lineTo(0, peak);
    gableShape.lineTo(-W / 2, 0);
    const gableGeo = new THREE.ExtrudeGeometry(gableShape, { depth: D, bevelEnabled: false });
    gableGeo.translate(0, 0, -D / 2);
    const gable = new THREE.Mesh(gableGeo, new THREE.MeshLambertMaterial({ map: gableTex }));
    gable.position.y = wallTop;
    gable.castShadow = true;
    ws.add(gable);

    // Cream corner trim, and trim along the top of the front wall
    for (const sx of [-W / 2, W / 2]) {
      for (const sz of [-D / 2, D / 2]) {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.3, wallTop - base + 0.1, 0.3), trimMat);
        post.position.set(sx, (base + wallTop) / 2, sz);
        post.castShadow = true;
        ws.add(post);
      }
    }
    const lintel = new THREE.Mesh(new THREE.BoxGeometry(W + 0.1, 0.22, 0.12), trimMat);
    lintel.position.set(0, wallTop, D / 2 + 0.04);
    ws.add(lintel);

    // Roof: frosty boards under a thick snow cap, sloping down to the sides
    const iceBoard = new THREE.MeshLambertMaterial({ color: 0xcfeaf8, emissive: 0x7dd3fc, emissiveIntensity: 0.15 });
    const slope = Math.atan2(peak, W / 2);
    const slabW = Math.hypot(peak, W / 2) + 0.55;
    const slabL = D + 0.7;
    const boardT = 0.14;
    const snowT = 0.32;
    const rollGeo = new THREE.CylinderGeometry(snowT / 2, snowT / 2, slabL, 16);
    rollGeo.rotateX(Math.PI / 2);
    const rollMat = new THREE.MeshLambertMaterial({ color: 0xf8fafc });
    for (const side of [-1, 1]) {
      const cx = side * Math.cos(slope) * (slabW / 2);
      const cy = wallTop + peak - Math.sin(slope) * (slabW / 2) + 0.1;
      const board = new THREE.Mesh(new THREE.BoxGeometry(slabW, boardT, slabL), iceBoard);
      board.position.set(cx, cy, 0);
      board.rotation.z = -side * slope;
      board.castShadow = true;
      ws.add(board);
      const cover = new THREE.Mesh(new THREE.BoxGeometry(slabW + 0.04, snowT, slabL + 0.04), snowRoofMat);
      cover.position.set(cx, cy + 0.2, 0);
      cover.rotation.z = -side * slope;
      cover.castShadow = true;
      cover.receiveShadow = true;
      ws.add(cover);
      // Rounded snow lip along the eave: as thick as the snow, centered on its edge
      const half = (slabW + 0.04) / 2;
      const roll = new THREE.Mesh(rollGeo, rollMat);
      roll.position.set(cx + side * Math.cos(slope) * half, cy + 0.2 - Math.sin(slope) * half, 0);
      ws.add(roll);

      // Icicles tucked into the underside of the roof boards, just in from the edge
      const edgeX = Math.cos(slope) * slabW - (boardT / 2) * Math.sin(slope);
      const edgeY = wallTop + peak - Math.sin(slope) * slabW + 0.1 - (boardT / 2) * Math.cos(slope);
      const inX = edgeX - 0.14;
      const topY = edgeY + (edgeX - inX) * Math.tan(slope) + 0.06;
      for (let i = 0; i < 13; i++) {
        const lenK = 0.8 + ((i * 7 + (side > 0 ? 2 : 0)) % 5) * 0.3;
        const ic = new THREE.Mesh(icicleGeo, snowRoofMat);
        ic.scale.set(1, lenK, 1);
        ic.position.set(side * inX, topY - 0.3 * lenK, -slabL / 2 + 0.35 + i * ((slabL - 0.7) / 12));
        ws.add(ic);
      }
    }
    // Snow along the ridge where the two sides meet
    const ridge = new THREE.Mesh(rollGeo, rollMat);
    ridge.scale.set(1.3, 1.3, 1);
    ridge.position.set(0, wallTop + peak + 0.38, 0);
    ws.add(ridge);

    // Lanterns either side of the door
    for (const lx of [-2.78, 2.78]) {
      const lantern = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.36, 0.26), windowGlowMat);
      lantern.position.set(lx, 3.05, D / 2 + 0.2);
      const hood = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.16, 4), new THREE.MeshLambertMaterial({ color: 0x475569 }));
      hood.rotation.y = Math.PI / 4;
      hood.position.set(lx, 3.31, D / 2 + 0.2);
      ws.add(lantern, hood);
    }

    // Snowdrifts against the walls
    const driftGeo = new THREE.SphereGeometry(1, 10, 6);
    [[-2.2, D / 2 + 0.35, 1.1], [2.4, -D / 2 - 0.35, 1.3], [-W / 2 - 0.35, -1.2, 1.2], [W / 2 + 0.35, 1.0, 0.9]].forEach(([x, z, r]) => {
      const drift = new THREE.Mesh(driftGeo, snowRoofMat);
      drift.position.set(x, 0.05, z);
      drift.scale.set(r, 0.42 * r, r * 0.6);
      if (Math.abs(x) > W / 2) drift.rotation.y = Math.PI / 2;
      drift.receiveShadow = true;
      ws.add(drift);
    });

    // Arched front workshop door
    // (swings up like a garage door when the Nutcrawler rolls out)
    const garageGlow = new THREE.Mesh(
      new THREE.BoxGeometry(1.95, 1.95, 0.06),
      new THREE.MeshBasicMaterial({ color: 0xffc267 })
    );
    garageGlow.position.set(0, 1.68, 2.4);
    ws.add(garageGlow);
    const doorHinge = new THREE.Group();
    doorHinge.position.set(0, 2.7, 2.46);
    const door = new THREE.Mesh(new THREE.BoxGeometry(2.05, 2.05, 0.16), logMat);
    door.position.y = -1.02;
    doorHinge.add(door);
    for (const py of [-0.4, -1.02, -1.64]) {
      const plank = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.1, 0.2), trimMat);
      plank.position.y = py;
      doorHinge.add(plank);
    }
    ws.add(doorHinge);
    this.garageDoor = doorHinge;
    this.garageOpen = false;
    this.workshopRoot = ws;

    // Golden wreath above the door
    const wreath = new THREE.Mesh(
      new THREE.TorusGeometry(0.55, 0.16, 8, 18),
      new THREE.MeshLambertMaterial({ color: 0x15803d })
    );
    wreath.position.set(0, 3.25, 2.52);
    ws.add(wreath);

    const bow = new THREE.Mesh(new THREE.OctahedronGeometry(0.22, 0), redPaintMat);
    bow.position.set(0, 2.75, 2.64);
    ws.add(bow);

    // Glowing mullioned windows (front + sides)
    for (const wx of [-1.85, 1.85]) {
      const win = new THREE.Mesh(new THREE.BoxGeometry(1.15, 1.15, 0.18), windowGlowMat);
      win.position.set(wx, 2.25, 2.42);
      ws.add(win);
      const frame = new THREE.Mesh(new THREE.BoxGeometry(1.3, 1.3, 0.12), trimMat);
      frame.position.set(wx, 2.25, 2.38);
      ws.add(frame);
      // Cream crossbars, like the shack's windows
      const barV = new THREE.Mesh(new THREE.BoxGeometry(0.09, 1.15, 0.06), trimMat);
      barV.position.set(wx, 2.25, 2.53);
      const barH = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.09, 0.06), trimMat);
      barH.position.set(wx, 2.25, 2.53);
      // Little snow ledge on the sill
      const sill = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.12, 0.3), snowRoofMat);
      sill.position.set(wx, 1.6, 2.55);
      ws.add(barV, barH, sill);
    }

    // Brick chimney with snow lip
    const chimney = new THREE.Mesh(
      new THREE.BoxGeometry(1.0, 2.8, 1.0),
      new THREE.MeshLambertMaterial({ color: 0x991b1b })
    );
    chimney.position.set(1.8, 5.8, -0.8);
    chimney.castShadow = true;
    ws.add(chimney);

    const chimneyCap = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.26, 1.22), snowRoofMat);
    chimneyCap.position.set(1.8, 7.22, -0.8);
    ws.add(chimneyCap);

    // Giant spinning golden toy-making clockwork gear on roof peak
    const gearGroup = new THREE.Group();
    gearGroup.position.set(0, wallTop + 0.95, D / 2 + 0.12);
    const gearRing = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.12, 8, 16), goldMat);
    gearGroup.add(gearRing);
    for (let i = 0; i < 8; i++) {
      const tooth = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.28, 0.14), goldMat);
      const a = (i / 8) * Math.PI * 2;
      tooth.position.set(Math.cos(a) * 0.72, Math.sin(a) * 0.72, 0);
      tooth.rotation.z = a;
      gearGroup.add(tooth);
    }
    ws.add(gearGroup);
    this.workshopGear = gearGroup;

    // Lightweight warm additive porch glow (replaces expensive per-pixel PointLight)
    const wsGlowGeo = new THREE.CircleGeometry(4.4, 16);
    wsGlowGeo.rotateX(-Math.PI / 2);
    const wsGlow = new THREE.Mesh(
      wsGlowGeo,
      new THREE.MeshBasicMaterial({
        color: 0xffb347,
        transparent: true,
        opacity: 0.22,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      })
    );
    wsGlow.position.set(0, 0.08, 3.6);
    ws.add(wsGlow);

    // North Pole Candy-Cane Signpost beside the door
    const pole = new THREE.Mesh(
      new THREE.CylinderGeometry(0.11, 0.11, 3.2, 10),
      new THREE.MeshLambertMaterial({ color: 0xef4444 })
    );
    pole.position.set(-3.7, 1.6, 2.2);
    pole.castShadow = true;
    ws.add(pole);
    const poleGlobe = new THREE.Mesh(new THREE.SphereGeometry(0.28, 10, 10), goldMat);
    poleGlobe.position.set(-3.7, 3.3, 2.2);
    ws.add(poleGlobe);

    // Pile of colorful wrapped gifts near the porch
    const giftColors = [0xef4444, 0x22c55e, 0x3b82f6, 0xf59e0b, 0xa855f7];
    for (let i = 0; i < 6; i++) {
      const size = 0.45 + (i % 3) * 0.16;
      const gift = new THREE.Mesh(
        new THREE.BoxGeometry(size, size, size),
        new THREE.MeshLambertMaterial({ color: giftColors[i % giftColors.length] })
      );
      gift.position.set(2.9 + (i % 3) * 0.65, size / 2 + 0.02, 2.0 + Math.floor(i / 3) * 0.65);
      gift.rotation.y = i * 0.6;
      gift.castShadow = true;
      ws.add(gift);
    }

    this.scene.add(ws);
    ws.updateMatrixWorld(true);

    // Chimney smoke puffs aligned to the exact world position of the chimney cap
    const chimneyTop = new THREE.Vector3();
    chimneyCap.getWorldPosition(chimneyTop);
    const smokeMat = new THREE.MeshBasicMaterial({
      color: 0xe2e8f0,
      transparent: true,
      opacity: 0.55
    });
    for (let i = 0; i < 8; i++) {
      const puff = new THREE.Mesh(new THREE.SphereGeometry(0.32, 8, 8), smokeMat.clone());
      puff.userData = {
        phase: i / 8,
        baseX: chimneyTop.x,
        baseY: chimneyTop.y + 0.15,
        baseZ: chimneyTop.z
      };
      this.scene.add(puff);
      this.smokePuffs.push(puff);
    }
  }

  buildKrampusPortal() {
    const portal = new THREE.Group();
    const firstWp = PATH_WAYPOINTS[0];
    const nextWp = PATH_WAYPOINTS[1];
    const dx = nextWp.x - firstWp.x;
    const dz = nextWp.z - firstWp.z;
    const len = Math.hypot(dx, dz) || 1;
    portal.position.set(firstWp.x - (dx / len) * 1.6, 0, firstWp.z - (dz / len) * 1.6);
    portal.rotation.y = Math.atan2(dx, dz);

    const obsidianMat = new THREE.MeshLambertMaterial({
      color: 0x16121a,
      flatShading: true
    });
    const charredMat = new THREE.MeshLambertMaterial({
      color: 0x0f0c12
    });
    const magmaMat = new THREE.MeshLambertMaterial({
      color: 0xff6b00,
      emissive: 0xff2a00,
      emissiveIntensity: 2.5
    });
    const hellGlowMat = new THREE.MeshLambertMaterial({
      color: 0xffaa00,
      emissive: 0xff4500,
      emissiveIntensity: 2.8
    });
    const ironMat = new THREE.MeshLambertMaterial({
      color: 0x334155
    });

    // 1. Scorched obsidian crater & glowing molten magma cracks melting the snow!
    const scorchGround = new THREE.Mesh(
      new THREE.CircleGeometry(4.8, 16),
      new THREE.MeshLambertMaterial({ color: 0x141016 })
    );
    scorchGround.rotation.x = -Math.PI / 2;
    scorchGround.position.set(0, 0.08, 0.6);
    portal.add(scorchGround);

    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2 + 0.2;
      const crackLen = 2.2 + (i % 3) * 1.1;
      const crack = new THREE.Mesh(new THREE.PlaneGeometry(crackLen, 0.16), magmaMat);
      crack.rotation.x = -Math.PI / 2;
      crack.rotation.z = a;
      crack.position.set(Math.cos(a) * (crackLen * 0.5), 0.1, 0.4 + Math.sin(a) * (crackLen * 0.5));
      portal.add(crack);
    }

    // 2. Massive jagged demon-horn basalt archway curving overhead
    for (const sx of [-1, 1]) {
      // Craggy base rock mound
      const mound = new THREE.Mesh(new THREE.DodecahedronGeometry(1.15, 0), obsidianMat);
      mound.position.set(sx * 2.25, 0.55, 0);
      mound.scale.set(1.1, 0.75, 1.2);
      mound.castShadow = true;
      portal.add(mound);

      // Multi-tiered jagged curved basalt horn pillars
      const p1 = new THREE.Mesh(new THREE.ConeGeometry(0.95, 3.2, 6), obsidianMat);
      p1.position.set(sx * 2.15, 1.8, 0);
      p1.rotation.z = sx * 0.16;
      p1.castShadow = true;
      portal.add(p1);

      const p2 = new THREE.Mesh(new THREE.ConeGeometry(0.72, 2.8, 6), obsidianMat);
      p2.position.set(sx * 1.65, 3.7, 0);
      p2.rotation.z = sx * 0.55;
      p2.castShadow = true;
      portal.add(p2);

      // Sharp outward demon-horn spike on outer side
      const spike = new THREE.Mesh(new THREE.ConeGeometry(0.32, 1.6, 5), obsidianMat);
      spike.position.set(sx * 2.65, 3.1, 0.1);
      spike.rotation.z = sx * -0.55;
      portal.add(spike);

      // Glowing magma vein running up each pillar
      const vein = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.5, 0.14), magmaMat);
      vein.position.set(sx * 1.72, 1.9, 0.48);
      vein.rotation.z = sx * 0.16;
      portal.add(vein);

      // Flanking iron hellfire braziers on the road edge
      const brazierPost = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.28, 1.45, 7), ironMat);
      brazierPost.position.set(sx * 2.75, 0.72, 1.95);
      brazierPost.castShadow = true;
      portal.add(brazierPost);

      const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.22, 0.36, 8), ironMat);
      bowl.position.set(sx * 2.75, 1.55, 1.95);
      portal.add(bowl);

      const flame = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.85, 6), hellGlowMat);
      flame.position.set(sx * 2.75, 2.08, 1.95);
      portal.add(flame);
      this.portalFlames.push(flame);
    }

    // Keystone demon-skull / obsidian crown at top of arch + hanging iron chains
    const keystone = new THREE.Mesh(new THREE.DodecahedronGeometry(0.75, 0), obsidianMat);
    keystone.position.set(0, 4.45, 0.15);
    keystone.scale.set(1.2, 0.9, 0.9);
    portal.add(keystone);

    for (const sx of [-0.24, 0.24]) {
      const skullEye = new THREE.Mesh(new THREE.SphereGeometry(0.12, 6, 6), hellGlowMat);
      skullEye.position.set(sx, 4.45, 0.72);
      portal.add(skullEye);

      const chain = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.055, 5, 10), ironMat);
      chain.position.set(sx * 5.2, 3.3, 0.25);
      portal.add(chain);
    }

    // 3. Multi-layered swirling hellfire abyssal vortex
    this.portalRing = new THREE.Mesh(new THREE.TorusGeometry(1.75, 0.16, 10, 24), magmaMat);
    this.portalRing.position.set(0, 2.05, 0);
    portal.add(this.portalRing);

    this.portalInnerRing = new THREE.Mesh(new THREE.TorusGeometry(1.22, 0.1, 8, 20), hellGlowMat);
    this.portalInnerRing.position.set(0, 2.05, 0.05);
    portal.add(this.portalInnerRing);

    const coreMat = new THREE.MeshBasicMaterial({
      color: 0x2a0404,
      transparent: true,
      opacity: 0.9,
      side: THREE.DoubleSide
    });
    this.portalCore = new THREE.Mesh(new THREE.CircleGeometry(1.65, 22), coreMat);
    this.portalCore.position.set(0, 2.05, -0.02);
    portal.add(this.portalCore);

    // Inner glowing fiery vortex swirl plane
    const fireCore = new THREE.Mesh(
      new THREE.CircleGeometry(1.05, 16),
      new THREE.MeshBasicMaterial({
        color: 0xdc2626,
        transparent: true,
        opacity: 0.55,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide
      })
    );
    fireCore.position.set(0, 2.05, 0.04);
    portal.add(fireCore);

    // 4. Gnarled charred dead trees flanking the hellish rift
    for (const [tx, tz, rot] of [
      [-3.8, -1.6, 0.4],
      [3.9, -1.4, -0.5]
    ]) {
      const deadTree = new THREE.Group();
      deadTree.position.set(tx, 0, tz);
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.34, 3.6, 6), charredMat);
      trunk.position.y = 1.8;
      trunk.rotation.z = rot * 0.35;
      trunk.castShadow = true;
      deadTree.add(trunk);
      const branch = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.13, 1.9, 5), charredMat);
      branch.position.set(rot * 1.1, 2.9, 0.2);
      branch.rotation.z = rot * 1.4;
      deadTree.add(branch);
      portal.add(deadTree);
    }

    // 5. Flickering hellish crimson-orange ground glow (replaces expensive PointLight)
    const riftGlowGeo = new THREE.CircleGeometry(4.8, 16);
    riftGlowGeo.rotateX(-Math.PI / 2);
    this.riftGlowMat = new THREE.MeshBasicMaterial({
      color: 0xff3b00,
      transparent: true,
      opacity: 0.28,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const riftGlow = new THREE.Mesh(riftGlowGeo, this.riftGlowMat);
    riftGlow.position.set(0, 0.09, 1.8);
    portal.add(riftGlow);

    // 6. Rising hellfire ember sparks drifting up from the chasm
    const emberGeo = new THREE.OctahedronGeometry(0.1, 0);
    for (let i = 0; i < 16; i++) {
      const eMat = new THREE.MeshBasicMaterial({
        color: i % 2 === 0 ? 0xff7b00 : 0xff2a00,
        transparent: true,
        opacity: 0.85,
        blending: THREE.AdditiveBlending
      });
      const ember = new THREE.Mesh(emberGeo, eMat);
      ember.userData = {
        phase: Math.random(),
        xOff: (Math.random() - 0.5) * 3.4,
        zOff: (Math.random() - 0.5) * 2.2,
        speed: 0.22 + Math.random() * 0.22
      };
      portal.add(ember);
      this.portalEmbers.push(ember);
    }

    this.scene.add(portal);
  }

  /** Inside the Frozen Lake (scaled outline; 1 = the shoreline) */
  isOnLake(x, z, scale = 1) {
    return isOnLakeAt(ACTIVE_MAP.lake, x, z, scale);
  }

  /** Frozen Lake map: a big sheet of ice with a snowy shore, an ice-fishing hut and fish under the ice */
  buildFrozenLake(L) {
    // Seeded random so the lake looks the same every game
    let seed = 7;
    const rand = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
    const blob = (cx, cz, rx, rz, wobble, pts = 40, phase = 0) => {
      const shape = new THREE.Shape();
      for (let i = 0; i <= pts; i++) {
        const a = (i / pts) * Math.PI * 2;
        const k = wobble(a);
        const x = cx + Math.cos(a) * rx * k;
        const y = -(cz + Math.sin(a) * rz * k);
        if (i === 0) shape.moveTo(x, y);
        else shape.lineTo(x, y);
      }
      const geo = new THREE.ShapeGeometry(shape);
      geo.rotateX(-Math.PI / 2);
      return geo;
    };
    const flat = (geo, mat, y) => {
      const m = new THREE.Mesh(geo, mat);
      m.position.y = y;
      m.receiveShadow = true;
      this.scene.add(m);
      return m;
    };

    // Frosted shore ice, then clear ice, then dark deep water showing through
    flat(blob(L.x, L.z, L.rx, L.rz, (a) => lakeEdge(a) * 1.03, 96),
      new THREE.MeshLambertMaterial({ color: 0xcfe8f7, emissive: 0x7dd3fc, emissiveIntensity: 0.08 }), 0.05);
    flat(blob(L.x, L.z, L.rx, L.rz, (a) => lakeEdge(a) * 0.9 + 0.012 * Math.sin(11 * a), 96),
      new THREE.MeshLambertMaterial({ color: 0x7cc8ee, emissive: 0x0c4a6e, emissiveIntensity: 0.18 }), 0.053);
    const deepMat = new THREE.MeshLambertMaterial({ color: 0x4aa6dc, emissive: 0x0c4a6e, emissiveIntensity: 0.25 });
    [[-0.35, -0.2, 0.34, 0.3], [0.38, 0.12, 0.26, 0.34], [0.02, 0.45, 0.22, 0.16]].forEach(([u, v, a, b], i) => {
      const ph = i * 2.1;
      flat(blob(L.x + u * L.rx, L.z + v * L.rz, L.rx * a, L.rz * b,
        (t) => 0.8 + 0.14 * Math.sin(2 * t + ph) + 0.08 * Math.sin(5 * t + ph * 2), 40), deepMat, 0.056);
    });

    // Thin white cracks and wind streaks frozen into the ice
    const streakMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.35, depthWrite: false });
    for (let i = 0; i < 22; i++) {
      const a = rand() * Math.PI * 2;
      const r = 0.2 + rand() * 0.6;
      const x = L.x + Math.cos(a) * L.rx * r;
      const z = L.z + Math.sin(a) * L.rz * r;
      if (!this.isOnLake(x, z, 0.85)) continue;
      const streak = new THREE.Mesh(new THREE.PlaneGeometry(0.6 + rand() * 1.8, 0.04 + rand() * 0.06), streakMat);
      streak.rotation.set(-Math.PI / 2, 0, rand() * Math.PI);
      streak.position.set(x, 0.06, z);
      this.scene.add(streak);
    }

    // Uneven snowdrifts along the shore, in clumps, with gaps where the road runs onto the ice
    const banks = [];
    let a = 0;
    while (a < Math.PI * 2) {
      const clump = 2 + Math.floor(rand() * 4);
      for (let k = 0; k < clump && a < Math.PI * 2; k++) {
        const k2 = lakeEdge(a) * (1.0 + rand() * 0.1);
        const x = L.x + Math.cos(a) * L.rx * k2;
        const z = L.z + Math.sin(a) * L.rz * k2;
        if (this.isClearOfMap(x, z, 1.8, 1.8)) banks.push([x, z, a, 0.6 + rand() * 0.9]);
        a += 0.05 + rand() * 0.07;
      }
      a += 0.1 + rand() * 0.35;
    }
    if (banks.length) {
      const bank = new THREE.InstancedMesh(
        new THREE.SphereGeometry(0.5, 9, 6),
        new THREE.MeshLambertMaterial({ color: 0xf8fafc }),
        banks.length
      );
      const d = new THREE.Object3D();
      banks.forEach(([x, z, ang, sz], i) => {
        d.position.set(x, 0.02, z);
        d.rotation.set(0, -ang + (rand() - 0.5) * 0.6, 0);
        d.scale.set(sz * 0.85, sz * (0.28 + rand() * 0.2), sz * 1.5);
        d.updateMatrix();
        bank.setMatrixAt(i, d.matrix);
      });
      bank.receiveShadow = true;
      this.scene.add(bank);
    }
    // A few rocks poking through the shore snow
    const rockMat = new THREE.MeshLambertMaterial({ color: 0x64748b, flatShading: true });
    for (let i = 0; i < 9; i++) {
      const ang = rand() * Math.PI * 2;
      const k2 = lakeEdge(ang) * (0.98 + rand() * 0.08);
      const x = L.x + Math.cos(ang) * L.rx * k2;
      const z = L.z + Math.sin(ang) * L.rz * k2;
      if (!this.isClearOfMap(x, z, 1.7, 1.8)) continue;
      const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(0.22 + rand() * 0.22, 0), rockMat);
      rock.position.set(x, 0.08, z);
      rock.scale.y = 0.6;
      rock.rotation.set(rand(), rand() * 3, rand());
      this.scene.add(rock);
    }

    // Ice-fishing hut, on the first open spot of ice
    const hutSpots = [[-5.4, 0.6], [3.4, 0.6], [-1.0, -7.6]];
    const spot = hutSpots.find(([x, z]) => this.isOnLake(x, z, 0.92) && this.isClearOfMap(x, z, 2.4, 2.3));
    if (spot) this.scene.add(this.createFishingHut(spot[0], spot[1]));

    // Snow-covered islands (the only build pads out on the lake): lumpy, drifted, a rock or two
    const snowMat = new THREE.MeshLambertMaterial({ color: 0xf8fafc });
    const shoreMat = new THREE.MeshLambertMaterial({ color: 0xdbeafe });
    (L.islands || []).forEach((isl, n) => {
      const ph = n * 1.9 + 0.5;
      const wob = (t) => 1.05 + 0.1 * Math.sin(2 * t + ph) + 0.06 * Math.sin(3 * t + ph * 1.7) + 0.03 * Math.sin(7 * t);
      flat(blob(isl.x, isl.z, isl.r * 1.12, isl.r * 1.12, wob, 48), shoreMat, 0.058);
      const top = new THREE.Mesh(
        new THREE.SphereGeometry(1, 28, 10, 0, Math.PI * 2, 0, Math.PI / 2),
        snowMat
      );
      // Squash the dome into a low, uneven mound that follows the island's outline
      const pos = top.geometry.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const x = pos.getX(i);
        const z = pos.getZ(i);
        const t = Math.atan2(-z, x);
        const k = wob(t) * isl.r;
        pos.setXYZ(i, x * k, pos.getY(i) * (0.11 + 0.03 * Math.sin(3 * t + ph)), z * k);
      }
      top.geometry.computeVertexNormals();
      top.position.set(isl.x, 0.0, isl.z);
      top.receiveShadow = true;
      this.scene.add(top);
      for (let i = 0; i < 6; i++) {
        const t = rand() * Math.PI * 2;
        const rr = wob(t) * isl.r * (0.85 + rand() * 0.15);
        const drift = new THREE.Mesh(new THREE.SphereGeometry(0.4, 8, 5), i % 3 === 2 ? rockMat : snowMat);
        drift.position.set(isl.x + Math.cos(t) * rr, 0.06, isl.z - Math.sin(t) * rr);
        drift.scale.set(0.6 + rand() * 0.7, i % 3 === 2 ? 0.55 : 0.35, 0.6 + rand() * 0.5);
        drift.rotation.y = rand() * 3;
        this.scene.add(drift);
      }
    });

    if (ACTIVE_MAP.shortcut) this.buildIceShortcut(L, rand);

    // Shadows of fish drifting under the ice
    const fishMat = new THREE.MeshBasicMaterial({ color: 0x1e3a5f, transparent: true, opacity: 0.32 });
    const fishGeo = new THREE.CircleGeometry(1, 10);
    fishGeo.rotateX(-Math.PI / 2);
    this.lakeFish = [];
    const fishes = [0, 1, 2, 3].map((i) => {
      const fish = new THREE.Mesh(fishGeo, fishMat);
      fish.scale.set(0.34, 1, 0.13);
      this.scene.add(fish);
      this.lakeFish.push(fish);
      return { fish, r: 0.35 + i * 0.13, speed: 0.12 + i * 0.03, phase: i * 1.7, dir: i % 2 ? 1 : -1 };
    });
    this.animatedObjects.push((t) => {
      for (const f of fishes) {
        const a = f.phase + t * f.speed * f.dir;
        const x = L.x + Math.cos(a) * L.rx * f.r;
        const z = L.z + Math.sin(a) * L.rz * f.r * 0.8;
        f.fish.position.set(x, 0.059, z);
        f.fish.rotation.y = -a - (f.dir > 0 ? Math.PI / 2 : -Math.PI / 2);
        f.fish.visible = !this.lowQuality;
      }
    });
  }

  /** The shortcut across the lake: shore ends are cobbled, the middle is bare ice marked with flag stakes */
  buildIceShortcut(L, rand = Math.random) {
    const { fork, merge } = ACTIVE_MAP.shortcut;
    const a = PATH_WAYPOINTS[fork];
    const b = PATH_WAYPOINTS[merge];
    const dx = b.x - a.x;
    const dz = b.z - a.z;
    const len = Math.hypot(dx, dz);
    const ux = dx / len;
    const uz = dz / len;
    const angle = Math.atan2(dx, dz);
    const onIce = (t) => this.isOnLake(a.x + dx * t, a.z + dz * t, 1);
    // Find where the trail leaves the shore
    let t0 = 0;
    while (t0 < 1 && !onIce(t0)) t0 += 0.005;
    let t1 = 1;
    while (t1 > 0 && !onIce(t1)) t1 -= 0.005;

    // No road here: just a trail trampled across the frozen lake, from road edge to road edge,
    // with soft edges and sled ruts (canvas texture)
    const W = 128;
    const H = 1024;
    const c = document.createElement('canvas');
    c.width = W;
    c.height = H;
    const g = c.getContext('2d');
    for (let y = 0; y < H; y += 4) {
      // Ragged edges that wander a little
      const half = W * (0.36 + 0.05 * Math.sin(y * 0.021) + 0.03 * Math.sin(y * 0.067 + 1) + (rand() - 0.5) * 0.04);
      const mid = W / 2 + 6 * Math.sin(y * 0.013);
      const grad = g.createLinearGradient(mid - half, 0, mid + half, 0);
      grad.addColorStop(0, 'rgba(255,255,255,0)');
      grad.addColorStop(0.22, 'rgba(240,247,255,0.97)');
      grad.addColorStop(0.78, 'rgba(240,247,255,0.97)');
      grad.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = grad;
      g.fillRect(mid - half, y, half * 2, 4);
    }
    // Sled ruts and scattered footprints
    g.strokeStyle = 'rgba(120,155,195,0.7)';
    g.lineWidth = 3;
    for (const off of [-16, 16]) {
      g.beginPath();
      for (let y = 0; y <= H; y += 16) {
        const x = W / 2 + off + 6 * Math.sin(y * 0.013) + 2 * Math.sin(y * 0.05 + off);
        if (y === 0) g.moveTo(x, y);
        else g.lineTo(x, y);
      }
      g.stroke();
    }
    g.fillStyle = 'rgba(160,190,220,0.4)';
    for (let i = 0; i < 160; i++) {
      g.beginPath();
      g.ellipse(W / 2 + (rand() - 0.5) * W * 0.5, rand() * H, 2.5, 4, 0, 0, Math.PI * 2);
      g.fill();
    }
    // Fade both ends into the shore
    g.globalCompositeOperation = 'destination-in';
    const ends = g.createLinearGradient(0, 0, 0, H);
    ends.addColorStop(0, 'rgba(0,0,0,0)');
    ends.addColorStop(0.06, 'rgba(0,0,0,1)');
    ends.addColorStop(0.94, 'rgba(0,0,0,1)');
    ends.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = ends;
    g.fillRect(0, 0, W, H);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    const tA = 1.25 / len;
    const tB = 1 - 1.25 / len;
    const trailLen = (tB - tA) * len;
    const trail = new THREE.Mesh(
      new THREE.PlaneGeometry(3.4, trailLen),
      new THREE.MeshLambertMaterial({ map: tex, transparent: true, depthWrite: false })
    );
    trail.geometry.rotateX(-Math.PI / 2);
    trail.position.set(a.x + dx * (tA + tB) / 2, 0.075, a.z + dz * (tA + tB) / 2);
    trail.rotation.y = angle;
    trail.renderOrder = 1;
    this.scene.add(trail);

    // Leaning marker stakes, unevenly spaced, a few with tattered flags
    const stakeMat = new THREE.MeshLambertMaterial({ color: 0x78350f });
    const flagMat = new THREE.MeshLambertMaterial({ color: 0xf97316, emissive: 0xc2410c, emissiveIntensity: 0.3, side: THREE.DoubleSide });
    const nx = -uz;
    const nz = ux;
    let side = 1;
    for (let d = t0 * len + 0.6; d < t1 * len - 0.3; d += 1.7 + rand() * 1.4) {
      side = rand() < 0.75 ? -side : side;
      const off = 1.6 + rand() * 0.35;
      const x = a.x + ux * d + nx * side * off;
      const z = a.z + uz * d + nz * side * off;
      const h = 0.65 + rand() * 0.35;
      const stake = new THREE.Group();
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.05, h, 5), stakeMat);
      pole.position.y = h / 2;
      stake.add(pole);
      if (rand() < 0.6) {
        const flag = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.16), flagMat);
        flag.position.set(0.15, h - 0.1, 0);
        flag.rotation.y = 0.3;
        stake.add(flag);
      }
      const mound = new THREE.Mesh(new THREE.SphereGeometry(0.14, 6, 4), new THREE.MeshLambertMaterial({ color: 0xf8fafc }));
      mound.scale.y = 0.45;
      stake.add(mound);
      stake.position.set(x, 0.05, z);
      stake.rotation.set((rand() - 0.5) * 0.35, rand() * 6, (rand() - 0.5) * 0.35);
      this.scene.add(stake);
    }

    // "THIN ICE" sign at the fork
    const sign = new THREE.Group();
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.3, 0.12), stakeMat);
    post.position.y = 0.65;
    const sc = document.createElement('canvas');
    sc.width = 256;
    sc.height = 128;
    const sg = sc.getContext('2d');
    sg.fillStyle = '#fde68a';
    sg.fillRect(0, 0, 256, 128);
    sg.strokeStyle = '#78350f';
    sg.lineWidth = 10;
    sg.strokeRect(5, 5, 246, 118);
    sg.fillStyle = '#7f1d1d';
    sg.font = '900 48px sans-serif';
    sg.textAlign = 'center';
    sg.fillText('THIN', 128, 56);
    sg.fillText('ICE!', 128, 106);
    const signTex = new THREE.CanvasTexture(sc);
    signTex.colorSpace = THREE.SRGBColorSpace;
    const board = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.55, 0.06), [
      stakeMat, stakeMat, stakeMat, stakeMat,
      new THREE.MeshLambertMaterial({ map: signTex }), stakeMat
    ]);
    board.position.set(0, 1.18, 0.1); // in front of the post
    sign.add(post, board);
    sign.position.set(a.x + ux * 1.2 - nx * 2.0, 0, a.z + uz * 1.2 - nz * 2.0 + 0.2);
    sign.rotation.y = 0.5;
    this.scene.add(sign);
  }

  /** Ice-fishing shack: plank walls, tin roof with snow, stovepipe with smoke, rod and bobber over a hole */
  createFishingHut(x, z) {
    const g = new THREE.Group();
    const lam = (color, extra = {}) => new THREE.MeshLambertMaterial({ color, ...extra });
    const add = (mesh, px, py, pz, parent = g) => {
      mesh.position.set(px, py, pz);
      mesh.castShadow = true;
      parent.add(mesh);
      return mesh;
    };
    const plankA = lam(0xb91c1c);
    const plankB = lam(0x991b1b);
    const trim = lam(0xfef3c7);
    const wood = lam(0x78350f);
    const snow = lam(0xf8fafc);
    const metal = lam(0x475569);

    // Skid runners: it gets dragged out onto the ice
    for (const sz of [-0.42, 0.42]) {
      const skid = add(new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.1, 0.12), wood), 0, 0.05, sz);
      skid.castShadow = false;
    }
    // Plank walls (alternating shades so the boards show)
    for (let i = 0; i < 6; i++) {
      add(new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.17, 1.0), i % 2 ? plankB : plankA), 0, 0.19 + i * 0.17, 0);
    }
    // Corner trim
    for (const cx of [-0.66, 0.66]) for (const cz of [-0.51, 0.51]) {
      add(new THREE.Mesh(new THREE.BoxGeometry(0.07, 1.05, 0.07), trim), cx, 0.62, cz);
    }
    // Peaked roof: red gable ends that close the gap, tin roof slabs, a thick snow cap and icicles
    const iceEdge = lam(0xcfeaf8, { emissive: 0x7dd3fc, emissiveIntensity: 0.15 });
    const wallTop = 1.125;
    const peak = 0.45;
    const gable = new THREE.Shape();
    gable.moveTo(-0.5, 0);
    gable.lineTo(0.5, 0);
    gable.lineTo(0, peak);
    gable.lineTo(-0.5, 0);
    const gableGeo = new THREE.ExtrudeGeometry(gable, { depth: 1.3, bevelEnabled: false });
    gableGeo.rotateY(Math.PI / 2); // extrude along x; shape x becomes -z
    gableGeo.translate(-0.65, 0, 0);
    add(new THREE.Mesh(gableGeo, plankA), 0, wallTop, 0);
    const slope = Math.atan2(peak, 0.5);
    const snowThick = 0.12;
    const slabW = Math.hypot(peak, 0.5) + 0.2;
    const rollSnow = lam(0xf8fafc); // its own material so scenery merging keeps it shadow-free
    const rollGeo = new THREE.CylinderGeometry(snowThick / 2, snowThick / 2, 1.6, 14);
    rollGeo.rotateZ(Math.PI / 2);
    for (const side of [-1, 1]) {
      // Each slab runs from the ridge down past the wall
      const cz = side * Math.cos(slope) * (slabW / 2);
      const cy = wallTop + peak - Math.sin(slope) * (slabW / 2) + 0.04;
      // Roof boards under the snow are frosted pale blue, so any edge that shows reads as ice
      const tin = add(new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.06, slabW), iceEdge), 0, cy, cz);
      tin.rotation.x = side * slope;
      const cover = add(new THREE.Mesh(new THREE.BoxGeometry(1.6, snowThick, slabW + 0.02), snow), 0, cy + 0.07, cz);
      cover.rotation.x = side * slope;
      // Round off the snow's outer edge: a roll as thick as the snow, centered on that edge
      const half = (slabW + 0.02) / 2;
      const roll = add(new THREE.Mesh(rollGeo, rollSnow), 0, cy + 0.07 - Math.sin(slope) * half, cz + side * Math.cos(slope) * half);
      roll.castShadow = false;
    }
    const icicle = new THREE.ConeGeometry(0.045, 0.22, 5);
    icicle.rotateX(Math.PI);
    // Hang them just under the lower edge of each roof slab
    const eaveZ = Math.cos(slope) * slabW - 0.03;
    const eaveY = wallTop + peak - Math.sin(slope) * slabW + 0.02;
    // Underside of the roof boards at the outer edge, and how it rises going inward
    const edgeZ = Math.cos(slope) * slabW - 0.03 * Math.sin(slope);
    const edgeY = wallTop + peak - Math.sin(slope) * slabW + 0.04 - 0.03 * Math.cos(slope);
    const icicleZ = edgeZ - 0.05;
    const icicleTop = edgeY + (edgeZ - icicleZ) * Math.tan(slope) + 0.03; // tucked up into the roof
    for (const side of [-1, 1]) {
      for (let i = 0; i < 6; i++) {
        const len = 0.7 + ((i + (side > 0 ? 0 : 1)) % 3) * 0.35;
        const ic = add(new THREE.Mesh(icicle, snow), -0.62 + i * 0.25, icicleTop - 0.11 * len, side * icicleZ);
        ic.scale.y = len;
        ic.castShadow = false;
      }
    }
    // Door with a little window and a handle
    add(new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.72, 0.05), wood), -0.25, 0.48, 0.52);
    add(new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.16, 0.06), lam(0xfde68a, { emissive: 0xf59e0b, emissiveIntensity: 0.7 })), -0.25, 0.7, 0.53);
    add(new THREE.Mesh(new THREE.SphereGeometry(0.035, 6, 4), lam(0xfacc15)), -0.1, 0.45, 0.56);
    // Round glowing porthole window on the side
    const port = add(new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.05, 16), lam(0xfde68a, { emissive: 0xf59e0b, emissiveIntensity: 0.9 })), 0.66, 0.72, 0.05);
    port.rotation.z = Math.PI / 2;
    const ring = add(new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.035, 6, 16), trim), 0.68, 0.72, 0.05);
    ring.rotation.y = Math.PI / 2;
    // Lantern hanging by the door
    add(new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.14, 0.1), lam(0xfef08a, { emissive: 0xfbbf24, emissiveIntensity: 1 })), 0.18, 0.86, 0.6);
    add(new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.06, 4), metal), 0.18, 0.96, 0.6);
    // Stovepipe chimney
    add(new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.7, 8), metal), 0.38, 1.6, -0.25);
    add(new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.1, 0.08, 8), metal), 0.38, 1.96, -0.25);

    // Fishing spot in front: hole with a slushy rim, rod on a stand, line and a bobber
    const hx = 0.35, hz = 1.25;
    const hole = new THREE.Mesh(new THREE.CircleGeometry(0.3, 18), lam(0x0b3b5e, { emissive: 0x082f49, emissiveIntensity: 0.4 }));
    hole.rotation.x = -Math.PI / 2;
    add(hole, hx, 0.03, hz).castShadow = false;
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.06, 6, 18), snow);
    rim.rotation.x = Math.PI / 2;
    rim.scale.z = 0.5;
    add(rim, hx, 0.03, hz);
    // Bucket stool, upside down
    add(new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.18, 0.3, 10), lam(0x2563eb)), 0.95, 0.15, 1.05);
    // Rod resting on a forked stick, tip right over the hole
    const rodLen = 1.0;
    const rodAngle = 0.5;
    const baseX = hx - Math.cos(rodAngle) * rodLen;
    const baseY = 0.1;
    const tipX = hx;
    const tipY = baseY + Math.sin(rodAngle) * rodLen;
    const rod = add(new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.04, rodLen, 6), lam(0xfacc15, { emissive: 0xca8a04, emissiveIntensity: 0.3 })),
      (baseX + tipX) / 2, (baseY + tipY) / 2, hz);
    rod.rotation.z = -(Math.PI / 2 - rodAngle); // cylinder's up axis now points from base to tip
    const reel = add(new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.05, 10), lam(0x9ca3af)),
      baseX + Math.cos(rodAngle) * 0.2, baseY + Math.sin(rodAngle) * 0.2 - 0.04, hz);
    reel.rotation.x = Math.PI / 2;
    const forkX = baseX + Math.cos(rodAngle) * 0.45;
    const forkTop = baseY + Math.sin(rodAngle) * 0.45 - 0.03;
    add(new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.03, forkTop, 5), wood), forkX, forkTop / 2, hz);
    const lineTop = tipY;
    const line = add(new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 1, 3), lam(0xffffff)), tipX, (lineTop + 0.08) / 2, hz);
    line.scale.y = lineTop - 0.08;
    line.castShadow = false;

    // Animated bits (kept out of scenery merging): bobber and chimney smoke
    this.hutAnimated = this.hutAnimated || [];
    const bobber = new THREE.Group();
    const bTop = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), lam(0xdc2626));
    const bBot = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 6, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), lam(0xffffff));
    bobber.add(bTop, bBot);
    bobber.position.set(tipX, 0.06, hz);
    g.add(bobber);
    const smokeMat = new THREE.MeshLambertMaterial({ color: 0xe2e8f0, transparent: true, opacity: 0.85, depthWrite: false });
    const puffs = [0, 1, 2].map((i) => {
      const puff = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 6), smokeMat.clone());
      g.add(puff);
      return { puff, phase: i / 3 };
    });
    this.hutAnimated.push(bobber, ...puffs.map((p) => p.puff));
    this.animatedObjects.push((t) => {
      bobber.position.y = 0.06 + Math.max(0, Math.sin(t * 2.4)) * 0.03 - (Math.sin(t * 0.7) > 0.96 ? 0.05 : 0);
      for (const p of puffs) {
        const u = (t * 0.35 + p.phase) % 1;
        p.puff.position.set(0.38 + u * 0.35, 2.05 + u * 0.9, -0.25 - u * 0.1);
        p.puff.scale.setScalar(0.7 + u * 1.6);
        p.puff.material.opacity = 0.85 * (1 - u * u);
        p.puff.visible = !this.lowQuality;
      }
    });

    // Snow drifted against the back wall
    const drift = add(new THREE.Mesh(new THREE.SphereGeometry(0.5, 10, 6), snow), 0.1, 0.05, -0.55);
    drift.scale.set(1.6, 0.4, 0.6);

    g.position.set(x, 0.05, z);
    g.rotation.y = 0.35;
    g.scale.setScalar(1.2);
    return g;
  }

  isClearOfMap(x, z, minPathDist = 3.1, minPadDist = 2.6) {
    // Check path segments (lake shortcut included)
    for (const { a, b } of ROAD_SEGMENTS) {
      const vx = b.x - a.x;
      const vz = b.z - a.z;
      const segLenSq = vx * vx + vz * vz || 1;
      const t = Math.max(0, Math.min(1, ((x - a.x) * vx + (z - a.z) * vz) / segLenSq));
      const px = a.x + t * vx;
      const pz = a.z + t * vz;
      if (Math.hypot(x - px, z - pz) < minPathDist) return false;
    }
    // Check build pads
    for (const pad of BUILD_PADS) {
      if (Math.hypot(x - pad.x, z - pad.z) < minPadDist) return false;
    }
    // Check portal & workshop endpoints
    const first = PATH_WAYPOINTS[0];
    const last = PATH_WAYPOINTS[PATH_WAYPOINTS.length - 1];
    if (Math.hypot(x - first.x, z - first.z) < 5.0) return false;
    if (Math.hypot(x - last.x, z - last.z) < 5.5) return false;
    return true;
  }

  buildScenery() {
    // Pine trees framing the valley (auto-filtered so they never overlap any daily map's path or pads)
    const candidateTrees = [
      [-22, -16], [-15, -16.5], [-8, -17], [0, -16.5], [9, -16], [16, -15.5], [22, -14],
      [-23, -3], [-21, 3], [-22, 9], [-18, 16], [-10, 14.5], [-2, 14.5], [6, 14.5],
      [15, 15.5], [22, 14.5], [25, -4], [25, 0], [18, -10], [18, -3],
      [-18, -14], [-11, -15], [13, -12.5], [17, -7.5], [-10, 11.5], [-1, 11.5], [9, 12.2],
      [-24, -10], [-24, 14], [24, 10], [24, -10], [0, 16.5], [-14, 15.5], [12, -16]
    ];
    const treePositions = candidateTrees.filter(([x, z]) => this.isClearOfMap(x, z, 3.0, 2.5) && !this.isOnLake(x, z, 1.15));

    // Instanced pine trees (3 draw calls total instead of 189!)
    const trunkMat = new THREE.MeshLambertMaterial({ color: 0x4b2e19 });
    const leafMat = new THREE.MeshLambertMaterial({ color: 0x14532d });
    const snowMat = new THREE.MeshLambertMaterial({ color: 0xf1f5f9 });
    const tiers = [
      { y: 1.55, r: 1.35, h: 1.65 },
      { y: 2.55, r: 1.05, h: 1.45 },
      { y: 3.45, r: 0.72, h: 1.2 }
    ];
    const trunkInst = new THREE.InstancedMesh(
      new THREE.CylinderGeometry(0.18, 0.28, 1.1, 6),
      trunkMat,
      treePositions.length
    );
    const leafInst = new THREE.InstancedMesh(
      new THREE.ConeGeometry(1, 1, 6),
      leafMat,
      treePositions.length * tiers.length
    );
    leafInst.castShadow = true;
    leafInst.receiveShadow = true;
    const snowInst = new THREE.InstancedMesh(
      new THREE.ConeGeometry(1, 1, 6),
      snowMat,
      treePositions.length * tiers.length
    );

    const dummy = new THREE.Object3D();
    let tierIdx = 0;
    treePositions.forEach(([x, z], idx) => {
      const scale = 0.85 + ((idx * 37) % 10) * 0.075;
      const rotY = idx * 1.1;

      dummy.position.set(x, 0.55 * scale, z);
      dummy.rotation.set(0, rotY, 0);
      dummy.scale.setScalar(scale);
      dummy.updateMatrix();
      trunkInst.setMatrixAt(idx, dummy.matrix);

      for (const tier of tiers) {
        dummy.position.set(x, tier.y * scale, z);
        dummy.rotation.set(0, rotY, 0);
        dummy.scale.set(tier.r * scale, tier.h * scale, tier.r * scale);
        dummy.updateMatrix();
        leafInst.setMatrixAt(tierIdx, dummy.matrix);

        dummy.position.set(x, (tier.y + tier.h * 0.24) * scale, z);
        dummy.scale.set(tier.r * 0.78 * scale, tier.h * 0.55 * scale, tier.r * 0.78 * scale);
        dummy.updateMatrix();
        snowInst.setMatrixAt(tierIdx, dummy.matrix);
        tierIdx++;
      }
    });
    trunkInst.instanceMatrix.needsUpdate = true;
    leafInst.instanceMatrix.needsUpdate = true;
    snowInst.instanceMatrix.needsUpdate = true;
    this.scene.add(trunkInst, leafInst, snowInst);

    // Glowing North Pole lampposts & candy canes auto-placed near key road bends
    let lampsPlaced = 0;
    let canesPlaced = 0;
    for (let i = 1; i < PATH_WAYPOINTS.length - 1; i++) {
      const wp = PATH_WAYPOINTS[i];
      const offsets = [
        [2.3, 2.3], [-2.3, 2.3], [2.3, -2.3], [-2.3, -2.3]
      ];
      for (const [ox, oz] of offsets) {
        const px = wp.x + ox;
        const pz = wp.z + oz;
        if (this.isClearOfMap(px, pz, 2.0, 2.2)) {
          if (lampsPlaced <= canesPlaced && lampsPlaced < 5) {
            const lamp = this.createLamppost();
            lamp.position.set(px, 0, pz);
            this.scene.add(lamp);
            lampsPlaced++;
          } else if (canesPlaced < 4) {
            const cane = this.createCandyCaneProp();
            cane.position.set(px, 0, pz);
            cane.rotation.y = canesPlaced * 1.4;
            this.scene.add(cane);
            canesPlaced++;
          }
          break;
        }
      }
    }
  }

  createPineTree(scale = 1) {
    const group = new THREE.Group();
    const trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.28, 1.1, 7),
      new THREE.MeshLambertMaterial({ color: 0x4b2e19 })
    );
    trunk.position.y = 0.55;
    trunk.castShadow = true;
    group.add(trunk);

    const leafMat = new THREE.MeshLambertMaterial({ color: 0x14532d });
    const snowMat = new THREE.MeshLambertMaterial({ color: 0xf1f5f9 });

    const tiers = [
      { y: 1.55, r: 1.35, h: 1.65 },
      { y: 2.55, r: 1.05, h: 1.45 },
      { y: 3.45, r: 0.72, h: 1.2 }
    ];
    tiers.forEach((tier) => {
      const cone = new THREE.Mesh(new THREE.ConeGeometry(tier.r, tier.h, 7), leafMat);
      cone.position.y = tier.y;
      cone.castShadow = true;
      cone.receiveShadow = true;
      group.add(cone);

      const snowCap = new THREE.Mesh(
        new THREE.ConeGeometry(tier.r * 0.78, tier.h * 0.55, 7),
        snowMat
      );
      snowCap.position.y = tier.y + tier.h * 0.24;
      group.add(snowCap);
    });

    group.scale.setScalar(scale);
    return group;
  }

  createLamppost() {
    const group = new THREE.Group();
    const ironMat = new THREE.MeshLambertMaterial({
      color: 0x1e293b
    });
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.1, 2.7, 8), ironMat);
    post.position.y = 1.35;
    post.castShadow = true;
    group.add(post);

    const lantern = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.24, 0),
      new THREE.MeshLambertMaterial({
        color: 0xfef08a,
        emissive: 0xf59e0b,
        emissiveIntensity: 2.0
      })
    );
    lantern.position.y = 2.85;
    group.add(lantern);

    // Lightweight warm halo instead of expensive per-lamppost PointLight (saves 5 lights across every PBR pixel!)
    const halo = new THREE.Mesh(
      new THREE.SphereGeometry(0.65, 8, 8),
      LAMP_HALO_MAT
    );
    halo.position.y = 2.85;
    group.add(halo);

    return group;
  }

  /** Candy cane post: one bent tube (stick and hook) with spiral stripes, shared by every cane */
  createCandyCaneProp() {
    if (!WorldBuilder.caneParts) {
      // Path: straight up, then over the top in a half circle, then a little way down
      const r = 0.27;
      const top = 1.75;
      const pts = [];
      for (let i = 0; i <= 12; i++) pts.push(new THREE.Vector3(0, (top * i) / 12, 0));
      for (let i = 1; i <= 16; i++) {
        const t = Math.PI - (Math.PI * i) / 16;
        pts.push(new THREE.Vector3(r + r * Math.cos(t), top + r * Math.sin(t), 0));
      }
      for (let i = 1; i <= 3; i++) pts.push(new THREE.Vector3(2 * r, top - 0.07 * i, 0));
      const curve = new THREE.CatmullRomCurve3(pts, false, 'centripetal');
      const geo = new THREE.TubeGeometry(curve, 72, 0.11, 12, false);
      const length = curve.getLength();

      // Spiral stripes: a wide red band with a thin red pinstripe on white, a few turns per unit
      const W = 512;
      const H = 64;
      const c = document.createElement('canvas');
      c.width = W;
      c.height = H;
      const g = c.getContext('2d');
      const img = g.createImageData(W, H);
      const turns = Math.round(length * 2.6);
      for (let y = 0; y < H; y++) {
        for (let x = 0; x < W; x++) {
          const f = (((x / W) * turns + y / H) % 1 + 1) % 1;
          const red = f < 0.34 || (f > 0.52 && f < 0.6);
          const edge = Math.min(Math.abs(f - 0.34), Math.abs(f), Math.abs(f - 1)) < 0.02;
          const k = (y * W + x) * 4;
          img.data[k] = red ? 214 : 255;
          img.data[k + 1] = red ? (edge ? 40 : 22) : 250;
          img.data[k + 2] = red ? (edge ? 70 : 52) : 245;
          img.data[k + 3] = 255;
        }
      }
      g.putImageData(img, 0, 0);
      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = 4;
      const mat = new THREE.MeshLambertMaterial({ map: tex });
      const end = curve.getPointAt(1);
      const capGeo = new THREE.SphereGeometry(0.11, 12, 8);
      WorldBuilder.caneParts = { geo, mat, end, capGeo };
    }
    const { geo, mat, end, capGeo } = WorldBuilder.caneParts;
    const group = new THREE.Group();
    const cane = new THREE.Mesh(geo, mat);
    cane.castShadow = true;
    const cap = new THREE.Mesh(capGeo, mat);
    cap.position.copy(end);
    group.add(cane, cap);
    return group;
  }

  buildSnowfall() {
    const count = 360;
    const geo = new THREE.BufferGeometry();
    const positions = new Float32Array(count * 3);
    const velocities = new Float32Array(count * 3);

    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 60;
      positions[i * 3 + 1] = Math.random() * 24 + 1;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 46;

      velocities[i * 3] = (Math.random() - 0.5) * 0.7;
      velocities[i * 3 + 1] = -(1.4 + Math.random() * 1.4);
      velocities[i * 3 + 2] = (Math.random() - 0.5) * 0.7;
    }

    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.PointsMaterial({
      color: 0xffffff,
      size: 0.28,
      transparent: true,
      opacity: 0.85,
      depthWrite: false
    });

    this.snowSystem = new THREE.Points(geo, mat);
    this.snowSystem.userData = { velocities, count };
    this.scene.add(this.snowSystem);
  }

  update(dt, elapsedTime) {
    // Animate aurora
    for (const fn of this.animatedObjects) fn(elapsedTime);

    // Garage door swings up for the Nutcrawler
    if (this.garageDoor) {
      const target = this.garageOpen ? -1.75 : 0;
      this.garageDoor.rotation.x += (target - this.garageDoor.rotation.x) * Math.min(1, dt * 11);
    }

    // Spin workshop clockwork gear
    if (this.workshopGear) {
      this.workshopGear.rotation.z = elapsedTime * 0.9;
    }

    // Animate hellish Krampus portal vortex, flickering light, braziers & rising embers
    if (this.portalRing && this.portalCore) {
      this.portalRing.rotation.z = -elapsedTime * 1.4;
      if (this.portalInnerRing) {
        this.portalInnerRing.rotation.z = elapsedTime * 2.5;
      }
      const pulse = 1 + Math.sin(elapsedTime * 4.2) * 0.07;
      this.portalCore.scale.setScalar(pulse);
    }
    if (this.riftGlowMat) {
      this.riftGlowMat.opacity =
        0.24 + Math.sin(elapsedTime * 9.5) * 0.05 + Math.cos(elapsedTime * 15.2) * 0.03;
    }
    for (let i = 0; i < this.portalFlames.length; i++) {
      const fl = this.portalFlames[i];
      const fScale = 0.88 + Math.sin(elapsedTime * 12 + i * 2.3) * 0.2;
      fl.scale.set(1, fScale, 1);
      fl.rotation.y = elapsedTime * 3.2 + i;
    }
    for (const ember of this.portalEmbers) {
      if (!ember.visible) continue;
      const p = (ember.userData.phase + elapsedTime * ember.userData.speed) % 1;
      ember.position.set(
        ember.userData.xOff + Math.sin(elapsedTime * 2.5 + p * 8) * 0.35,
        0.3 + p * 4.8,
        ember.userData.zOff + Math.cos(elapsedTime * 2.1 + p * 6) * 0.3
      );
      ember.scale.setScalar(Math.max(0.2, 1 - p));
      ember.material.opacity = (1 - p) * 0.9;
    }

    // Animate chimney smoke
    for (const puff of this.smokePuffs) {
      if (!puff.visible) continue;
      const p = (puff.userData.phase + elapsedTime * 0.18) % 1;
      puff.position.set(
        puff.userData.baseX + Math.sin(elapsedTime * 1.5 + p * 6) * 0.35 * p + p * 1.4,
        puff.userData.baseY + p * 3.8,
        puff.userData.baseZ + Math.cos(elapsedTime + p * 5) * 0.25 * p
      );
      const s = 0.6 + p * 1.9;
      puff.scale.setScalar(s);
      puff.material.opacity = (1 - p) * 0.45;
    }

    // Animate falling snow (direct typed-array mutation for low CPU overhead)
    if (this.snowSystem) {
      const pos = this.snowSystem.geometry.attributes.position;
      const arr = pos.array;
      const vel = this.snowSystem.userData.velocities;
      const count = this.activeSnowCount || this.snowSystem.userData.count;
      const sway = Math.sin(elapsedTime) * 0.22 * dt;
      for (let i = 0; i < count; i++) {
        const i3 = i * 3;
        arr[i3] += vel[i3] * dt + sway;
        arr[i3 + 1] += vel[i3 + 1] * dt;
        arr[i3 + 2] += vel[i3 + 2] * dt;

        if (arr[i3 + 1] < 0.1) {
          arr[i3 + 1] = 22 + Math.random() * 4;
          arr[i3] = (Math.random() - 0.5) * 60;
          arr[i3 + 2] = (Math.random() - 0.5) * 46;
        }
      }
      pos.needsUpdate = true;
    }
  }
}
