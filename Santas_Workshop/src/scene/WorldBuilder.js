import * as THREE from 'three';
import { combineMeshes, PAINTED } from '../entities/CombineMeshes.js';
import { ACTIVE_MAP, PATH_WAYPOINTS, BUILD_PADS } from '../game/Config.js';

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
        ...this.auroras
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

  buildPath() {
    const pathMat = new THREE.MeshLambertMaterial({
      color: 0x7a8ca3
    });
    const borderMat = new THREE.MeshLambertMaterial({
      color: 0xe2e8f0
    });
    const cobbleMat = new THREE.MeshLambertMaterial({
      color: 0x94a3b8
    });

    const pathWidth = 2.55;
    const crossing = ACTIVE_MAP.crossing || null;
    const onPlaza = (x, z) =>
      !!crossing && Math.hypot(x - crossing.x, z - crossing.z) < crossing.radius;
    const stoneTransforms = [];
    const curbTransforms = [];

    for (let i = 0; i < PATH_WAYPOINTS.length - 1; i++) {
      const a = PATH_WAYPOINTS[i];
      const b = PATH_WAYPOINTS[i + 1];
      const dx = b.x - a.x;
      const dz = b.z - a.z;
      const len = Math.hypot(dx, dz);
      const angle = Math.atan2(dx, dz);

      // Main cobblestone strip
      // (diagonal maps get round joints; square overlaps would stick out as spikes)
      const segGeo = new THREE.BoxGeometry(pathWidth, 0.14, crossing ? len : len + pathWidth * 0.72);
      if (crossing) {
        const joint = new THREE.Mesh(
          new THREE.CylinderGeometry(pathWidth / 2, pathWidth / 2, 0.14, 28),
          pathMat
        );
        joint.position.set(b.x, 0.04, b.z);
        joint.receiveShadow = true;
        this.scene.add(joint);
      }
      const seg = new THREE.Mesh(segGeo, pathMat);
      seg.position.set((a.x + b.x) / 2, 0.04, (a.z + b.z) / 2);
      seg.rotation.y = angle;
      seg.receiveShadow = true;
      this.scene.add(seg);

      // Collect stepping stones & snow curbs for instanced batching (2 draw calls total)
      const steps = Math.floor(len / 1.45);
      for (let s = 0; s <= steps; s++) {
        const t = steps === 0 ? 0.5 : s / steps;
        const px = a.x + dx * t;
        const pz = a.z + dz * t;
        const nx = -dz / len;
        const nz = dx / len;

        if (onPlaza(px, pz)) continue;
        stoneTransforms.push({
          x: px + (s % 2 === 0 ? 0.35 : -0.35) * nx,
          y: 0.09,
          z: pz + (s % 2 === 0 ? 0.35 : -0.35) * nz,
          sx: 1 + (s % 2) * 0.22
        });

        if (s % 2 === 0) {
          for (const side of [-1, 1]) {
            if (crossing && this.isOnOtherSegment(
              px + side * (pathWidth * 0.58) * nx,
              pz + side * (pathWidth * 0.58) * nz,
              i,
              pathWidth * 0.5
            )) continue;
            curbTransforms.push({
              x: px + side * (pathWidth * 0.58) * nx,
              y: 0.12,
              z: pz + side * (pathWidth * 0.58) * nz
            });
          }
        }
      }
    }

    if (crossing) this.buildPeppermintPlaza(crossing);

    const dummy = new THREE.Object3D();
    if (stoneTransforms.length) {
      const stoneMesh = new THREE.InstancedMesh(
        new THREE.CylinderGeometry(0.45, 0.52, 0.08, 7),
        cobbleMat,
        stoneTransforms.length
      );
      stoneMesh.receiveShadow = true;
      stoneTransforms.forEach((st, idx) => {
        dummy.position.set(st.x, st.y, st.z);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(st.sx, 1, st.sx);
        dummy.updateMatrix();
        stoneMesh.setMatrixAt(idx, dummy.matrix);
      });
      stoneMesh.instanceMatrix.needsUpdate = true;
      this.scene.add(stoneMesh);
    }

    if (curbTransforms.length) {
      const curbMesh = new THREE.InstancedMesh(
        new THREE.DodecahedronGeometry(0.28, 0),
        borderMat,
        curbTransforms.length
      );
      curbMesh.receiveShadow = true;
      curbTransforms.forEach((cb, idx) => {
        dummy.position.set(cb.x, cb.y, cb.z);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(1.2, 0.55, 1.2);
        dummy.updateMatrix();
        curbMesh.setMatrixAt(idx, dummy.matrix);
      });
      curbMesh.instanceMatrix.needsUpdate = true;
      this.scene.add(curbMesh);
    }
  }

  /** True when a point sits on the road surface of any segment other than `ownIndex` */
  isOnOtherSegment(x, z, ownIndex, halfWidth) {
    for (let i = 0; i < PATH_WAYPOINTS.length - 1; i++) {
      if (i === ownIndex) continue;
      const a = PATH_WAYPOINTS[i];
      const b = PATH_WAYPOINTS[i + 1];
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

    // Stone foundation
    const foundation = new THREE.Mesh(
      new THREE.BoxGeometry(6.8, 0.7, 5.4),
      new THREE.MeshLambertMaterial({ color: 0x64748b })
    );
    foundation.position.y = 0.35;
    foundation.castShadow = true;
    foundation.receiveShadow = true;
    ws.add(foundation);

    // Main cabin body
    const body = new THREE.Mesh(new THREE.BoxGeometry(6.2, 3.4, 4.8), redPaintMat);
    body.position.y = 2.4;
    body.castShadow = true;
    body.receiveShadow = true;
    ws.add(body);

    // Corner timber posts
    for (const sx of [-3.1, 3.1]) {
      for (const sz of [-2.4, 2.4]) {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.42, 3.6, 0.42), logMat);
        post.position.set(sx, 2.45, sz);
        post.castShadow = true;
        ws.add(post);
      }
    }

    // Pitched snowy roof
    const roofGeo = new THREE.ConeGeometry(5.1, 3.1, 4);
    roofGeo.rotateY(Math.PI / 4);
    const roof = new THREE.Mesh(roofGeo, snowRoofMat);
    roof.scale.set(1.08, 1, 0.88);
    roof.position.y = 5.45;
    roof.castShadow = true;
    roof.receiveShadow = true;
    ws.add(roof);

    // Red roof gable fascia
    const fascia = new THREE.Mesh(new THREE.BoxGeometry(6.5, 0.32, 5.1), trimMat);
    fascia.position.y = 4.05;
    ws.add(fascia);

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
    gearGroup.position.set(0, 5.05, 2.1);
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

  isClearOfMap(x, z, minPathDist = 3.1, minPadDist = 2.6) {
    // Check path segments
    for (let i = 0; i < PATH_WAYPOINTS.length - 1; i++) {
      const a = PATH_WAYPOINTS[i];
      const b = PATH_WAYPOINTS[i + 1];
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
    const treePositions = candidateTrees.filter(([x, z]) => this.isClearOfMap(x, z, 3.0, 2.5));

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

  createCandyCaneProp() {
    const group = new THREE.Group();
    const redMat = new THREE.MeshLambertMaterial({ color: 0xe11d48 });
    const whiteMat = new THREE.MeshLambertMaterial({ color: 0xffffff });

    for (let i = 0; i < 6; i++) {
      const seg = new THREE.Mesh(
        new THREE.CylinderGeometry(0.11, 0.11, 0.28, 8),
        i % 2 === 0 ? redMat : whiteMat
      );
      seg.position.y = 0.14 + i * 0.28;
      seg.castShadow = true;
      group.add(seg);
    }
    const hook = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.11, 8, 12, Math.PI), redMat);
    hook.position.set(0.26, 1.8, 0);
    group.add(hook);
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
