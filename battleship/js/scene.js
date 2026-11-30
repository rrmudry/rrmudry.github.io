// Three.js world: sky, animated ocean, two 10x10 boards, procedural warships, shells, camera moves.
import * as THREE from 'three';
import { Effects } from './fx.js';
import { SIZE, ROWS, cellsOf, shipInfo, rc } from './rules.js';

const BOARD_GAP = 13; // board centres at x = -13 (mine) and +13 (enemy)
export const BOARD_X = { mine: -BOARD_GAP, enemy: BOARD_GAP };

// ---------------- ocean ----------------
const OCEAN_VERT = `
uniform float uTime;
varying vec3 vWorld;
varying vec3 vNormal;
float wave(vec2 p, vec2 d, float f, float a, float s) { return a * sin(dot(p, d) * f + uTime * s); }
vec3 waves(vec2 p) {
  float h = 0.0; vec2 g = vec2(0.0);
  vec2 D[4]; D[0]=normalize(vec2(1.0,0.3)); D[1]=normalize(vec2(-0.4,1.0)); D[2]=normalize(vec2(0.7,-0.8)); D[3]=normalize(vec2(-1.0,-0.2));
  float F[4]; F[0]=0.55; F[1]=0.9; F[2]=1.7; F[3]=2.6;
  float A[4]; A[0]=0.10; A[1]=0.06; A[2]=0.03; A[3]=0.015;
  float S[4]; S[0]=1.1; S[1]=1.4; S[2]=2.1; S[3]=2.9;
  for (int i = 0; i < 4; i++) {
    float ph = dot(p, D[i]) * F[i] + uTime * S[i];
    h += A[i] * sin(ph);
    g += A[i] * F[i] * cos(ph) * D[i];
  }
  return vec3(h, g);
}
float calm(vec2 p) { float d = max(abs(abs(p.x) - 13.0), abs(p.y)) - 5.4; return mix(0.22, 1.0, smoothstep(0.0, 2.5, d)); }
void main() {
  vec4 w = modelMatrix * vec4(position, 1.0);
  vec3 hw = waves(w.xz) * calm(w.xz);
  w.y += hw.x;
  vWorld = w.xyz;
  vNormal = normalize(vec3(-hw.y, 1.0, -hw.z));
  gl_Position = projectionMatrix * viewMatrix * w;
}`;
const OCEAN_FRAG = `
uniform vec3 uDeep; uniform vec3 uShallow; uniform vec3 uSky; uniform vec3 uSunDir; uniform vec3 uFog; uniform float uTime;
varying vec3 vWorld; varying vec3 vNormal;
vec3 waves(vec2 p) {
  float h = 0.0; vec2 g = vec2(0.0);
  vec2 D[6]; D[0]=normalize(vec2(1.0,0.3)); D[1]=normalize(vec2(-0.4,1.0)); D[2]=normalize(vec2(0.7,-0.8)); D[3]=normalize(vec2(-1.0,-0.2)); D[4]=normalize(vec2(0.2,1.0)); D[5]=normalize(vec2(0.9,0.6));
  float F[6]; F[0]=0.55; F[1]=0.9; F[2]=1.7; F[3]=2.6; F[4]=4.3; F[5]=6.1;
  float A[6]; A[0]=0.10; A[1]=0.06; A[2]=0.03; A[3]=0.015; A[4]=0.004; A[5]=0.002;
  float S[6]; S[0]=1.1; S[1]=1.4; S[2]=2.1; S[3]=2.9; S[4]=3.7; S[5]=4.4;
  for (int i = 0; i < 6; i++) {
    float ph = dot(p, D[i]) * F[i] + uTime * S[i];
    h += A[i] * sin(ph);
    g += A[i] * F[i] * cos(ph) * D[i];
  }
  return vec3(h, g);
}
float calm(vec2 p) { float d = max(abs(abs(p.x) - 13.0), abs(p.y)) - 5.4; return mix(0.22, 1.0, smoothstep(0.0, 2.5, d)); }
void main() {
  vec3 hw = waves(vWorld.xz) * calm(vWorld.xz);
  vec3 n = normalize(vec3(-hw.y, 1.0, -hw.z));
  vec3 v = normalize(cameraPosition - vWorld);
  float fres = pow(1.0 - max(dot(n, v), 0.0), 3.0);
  vec3 col = mix(uDeep, uShallow, clamp(0.45 + hw.x * 3.0, 0.0, 1.0));
  col = mix(col, uSky, fres * 0.55);
  vec3 h = normalize(uSunDir + v);
  col += vec3(1.0, 0.95, 0.85) * pow(max(dot(n, h), 0.0), 600.0) * 0.35;
  float dist = length(cameraPosition.xz - vWorld.xz);
  col = mix(col, uFog, smoothstep(30.0, 85.0, dist));
  gl_FragColor = vec4(col, 1.0);
}`;

function makeSky() {
  const geo = new THREE.SphereGeometry(400, 32, 16);
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false,
    uniforms: { uTop: { value: new THREE.Color(0x3d6fa8) }, uHorizon: { value: new THREE.Color(0xbcd3e6) }, uSun: { value: new THREE.Vector3(0.4, 0.5, -0.75).normalize() } },
    vertexShader: 'varying vec3 vDir; void main(){ vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: `uniform vec3 uTop; uniform vec3 uHorizon; uniform vec3 uSun; varying vec3 vDir;
      void main(){ float t = clamp(vDir.y*1.6, 0.0, 1.0); vec3 c = mix(uHorizon, uTop, pow(t, 0.7));
      float s = max(dot(normalize(vDir), uSun), 0.0); c += vec3(1.0,0.9,0.7) * (pow(s, 600.0)*2.0 + pow(s, 12.0)*0.25);
      gl_FragColor = vec4(c, 1.0); }`,
  });
  return new THREE.Mesh(geo, mat);
}

// ---------------- labels ----------------
function textSprite(text, { size = 0.55, color = '#e8f2ff' } = {}) {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d');
  g.font = 'bold 84px "Saira Stencil One", Impact, sans-serif';
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.lineWidth = 10; g.strokeStyle = 'rgba(6,20,40,0.85)';
  g.strokeText(text, 64, 68);
  g.fillStyle = color; g.fillText(text, 64, 68);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(size, size), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false }));
  m.rotation.x = -Math.PI / 2;
  return m;
}

// ---------------- ships ----------------
const MAT = {
  hull: new THREE.MeshStandardMaterial({ color: 0x6f7b86, roughness: 0.6, metalness: 0.35 }),
  hullDark: new THREE.MeshStandardMaterial({ color: 0x4d5761, roughness: 0.7, metalness: 0.3 }),
  deck: new THREE.MeshStandardMaterial({ color: 0x8a8070, roughness: 0.85 }),
  carrierDeck: new THREE.MeshStandardMaterial({ color: 0x3b3f44, roughness: 0.9 }),
  red: new THREE.MeshStandardMaterial({ color: 0x8e2a22, roughness: 0.7 }),
  stripe: new THREE.MeshBasicMaterial({ color: 0xf2f2e8 }),
  black: new THREE.MeshStandardMaterial({ color: 0x1e2226, roughness: 0.5, metalness: 0.5 }),
  window: new THREE.MeshBasicMaterial({ color: 0x9fd6ff }),
  burnt: new THREE.MeshStandardMaterial({ color: 0x5a4a40, roughness: 1, emissive: 0x2a0800 }),
};

function hullGeo(L, W, H, bowSharp = 0.22) {
  const s = new THREE.Shape();
  const hl = L / 2, hw = W / 2;
  s.moveTo(-hl, -hw * 0.85);
  s.lineTo(hl - L * bowSharp, -hw);
  s.quadraticCurveTo(hl - L * 0.05, -hw * 0.7, hl, 0);
  s.quadraticCurveTo(hl - L * 0.05, hw * 0.7, hl - L * bowSharp, hw);
  s.lineTo(-hl, hw * 0.85);
  s.quadraticCurveTo(-hl - W * 0.12, 0, -hl, -hw * 0.85);
  const g = new THREE.ExtrudeGeometry(s, { depth: H, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 2, curveSegments: 10 });
  g.rotateX(-Math.PI / 2); // shape XY -> XZ, extrude goes +Y
  g.translate(0, -0.18, 0);
  return g;
}
function box(w, h, d, mat, x, y, z) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); return m; }
function cyl(rt, rb, h, mat, x, y, z, seg = 14) { const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat); m.position.set(x, y, z); return m; }
function turret(x, y, barrels = 2, scale = 1) {
  const t = new THREE.Group();
  t.add(cyl(0.13 * scale, 0.15 * scale, 0.1 * scale, MAT.hull, 0, 0.05 * scale, 0));
  t.add(box(0.2 * scale, 0.09 * scale, 0.2 * scale, MAT.hull, 0.02 * scale, 0.12 * scale, 0));
  for (let b = 0; b < barrels; b++) {
    const br = cyl(0.018 * scale, 0.022 * scale, 0.36 * scale, MAT.black, 0.26 * scale, 0.13 * scale, (b - (barrels - 1) / 2) * 0.06 * scale, 8);
    br.rotation.z = Math.PI / 2 - 0.08;
    t.add(br);
  }
  t.position.set(x, y, 0);
  t.userData.turret = true;
  return t;
}

export function makeShip(id) {
  const len = shipInfo(id).len;
  const L = len * 0.94, W = id === 'carrier' ? 0.78 : id === 'submarine' ? 0.42 : 0.6;
  const g = new THREE.Group();
  const deckY = 0.2;
  if (id === 'submarine') {
    const body = new THREE.Mesh(new THREE.CapsuleGeometry(W / 2, L - W, 6, 16), MAT.black);
    body.rotation.z = Math.PI / 2; body.scale.set(1, 1, 0.75); body.position.y = 0.02;
    g.add(body);
    g.add(box(0.5, 0.32, 0.16, MAT.black, 0.15, 0.3, 0));
    g.add(box(0.06, 0.02, 0.5, MAT.black, 0.15, 0.36, 0));
    g.add(cyl(0.015, 0.015, 0.3, MAT.black, 0.05, 0.6, 0, 6));
    g.add(box(0.05, 0.2, 0.36, MAT.black, -L / 2 + 0.12, 0.08, 0));
  } else {
    const hull = new THREE.Mesh(hullGeo(L, W, 0.36), MAT.hull);
    g.add(hull);
    const band = new THREE.Mesh(hullGeo(L * 1.005, W * 1.02, 0.07), MAT.red);
    band.position.y = -0.03; g.add(band);
    if (id === 'carrier') {
      g.add(box(L * 1.02, 0.05, W * 1.25, MAT.carrierDeck, 0, deckY + 0.02, -0.04));
      g.add(box(L * 0.92, 0.052, 0.025, MAT.stripe, 0, deckY + 0.025, -0.04));
      for (let k = -2; k <= 2; k++) g.add(box(0.12, 0.053, 0.03, MAT.stripe, k * 0.8, deckY + 0.026, 0.12));
      const isl = new THREE.Group();
      isl.add(box(0.7, 0.4, 0.2, MAT.hull, 0, 0.2, 0));
      isl.add(box(0.5, 0.2, 0.18, MAT.hull, -0.05, 0.5, 0));
      isl.add(box(0.48, 0.04, 0.185, MAT.window, -0.05, 0.53, 0));
      isl.add(cyl(0.02, 0.02, 0.5, MAT.black, 0.05, 0.85, 0, 6));
      isl.add(box(0.03, 0.03, 0.35, MAT.black, 0.05, 0.95, 0));
      isl.position.set(0.4, deckY + 0.04, W * 0.48);
      g.add(isl);
      // parked aircraft
      for (let k = 0; k < 3; k++) {
        const plane = new THREE.Group();
        plane.add(box(0.36, 0.05, 0.06, MAT.hullDark, 0, 0, 0));
        plane.add(box(0.1, 0.02, 0.38, MAT.hullDark, 0.02, 0, 0));
        plane.add(box(0.06, 0.02, 0.16, MAT.hullDark, -0.15, 0.02, 0));
        plane.position.set(-1.6 + k * 0.5, deckY + 0.08, -0.22);
        plane.rotation.y = 0.5;
        g.add(plane);
      }
    } else {
      g.add(box(L * 0.8, 0.04, W * 0.78, MAT.deck, -L * 0.04, deckY - 0.005, 0));
      const big = id === 'battleship';
      const sup = new THREE.Group();
      sup.add(box(big ? 0.9 : 0.6, 0.22, W * 0.55, MAT.hull, 0, 0.11, 0));
      sup.add(box(big ? 0.55 : 0.38, 0.2, W * 0.45, MAT.hull, 0.05, 0.32, 0));
      sup.add(box(big ? 0.4 : 0.28, 0.06, W * 0.46, MAT.window, 0.1, 0.36, 0));
      sup.add(box(0.2, 0.14, W * 0.3, MAT.hull, 0.05, 0.5, 0));
      sup.add(cyl(0.015, 0.02, 0.6, MAT.black, 0.0, 0.8, 0, 6));
      sup.add(box(0.03, 0.025, 0.32, MAT.black, 0.0, 0.92, 0));
      const fun = cyl(0.09, 0.11, 0.38, MAT.hullDark, -0.38, 0.28, 0);
      fun.add(cyl(0.092, 0.092, 0.06, MAT.black, 0, 0.17, 0));
      sup.add(fun);
      sup.position.set(big ? -0.1 : 0, deckY, 0);
      g.add(sup);
      const tScale = big ? 1.25 : 1;
      if (id === 'destroyer') {
        g.add(turret(L * 0.28, deckY, 1, 0.9));
        g.add(turret(-L * 0.36, deckY, 1, 0.9));
      } else {
        g.add(turret(L * 0.3, deckY, big ? 3 : 2, tScale));
        g.add(turret(L * 0.16, deckY + 0.06, big ? 3 : 2, tScale));
        const aft = turret(-L * 0.34, deckY, big ? 3 : 2, tScale);
        aft.rotation.y = Math.PI; g.add(aft);
      }
      // small boats / AA mounts
      g.add(cyl(0.04, 0.05, 0.06, MAT.hullDark, -0.2, deckY + 0.03, W * 0.3, 8));
      g.add(cyl(0.04, 0.05, 0.06, MAT.hullDark, -0.2, deckY + 0.03, -W * 0.3, 8));
    }
  }
  g.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  g.userData.shipId = id;
  return g;
}

// ---------------- the scene ----------------
export class World {
  constructor(canvas) {
    this.canvas = canvas;
    const r = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    r.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    r.outputColorSpace = THREE.SRGBColorSpace;
    r.toneMapping = THREE.ACESFilmicToneMapping;
    r.toneMappingExposure = 1.05;
    r.shadowMap.enabled = true;
    r.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer = r;

    const scene = new THREE.Scene();
    scene.fog = new THREE.Fog(0xbcd3e6, 45, 120);
    this.scene = scene;
    this.camera = new THREE.PerspectiveCamera(42, 1, 0.1, 900);
    this.camTarget = new THREE.Vector3(BOARD_X.mine, 0, 0);
    this.camPos = new THREE.Vector3();
    this.camFrom = null;

    scene.add(makeSky());
    scene.add(new THREE.HemisphereLight(0xcfe4ff, 0x2b4a63, 1.1));
    const sun = new THREE.DirectionalLight(0xfff1dc, 2.2);
    sun.position.set(14, 26, -18);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    Object.assign(sun.shadow.camera, { left: -26, right: 26, top: 12, bottom: -12, near: 1, far: 80 });
    sun.shadow.bias = -0.0005;
    scene.add(sun);
    this.sunDir = sun.position.clone().normalize();

    this.oceanMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 }, uDeep: { value: new THREE.Color(0x14587a) }, uShallow: { value: new THREE.Color(0x3497b5) },
        uSky: { value: new THREE.Color(0xa9c8e0) }, uSunDir: { value: this.sunDir }, uFog: { value: new THREE.Color(0xbcd3e6) },
      },
      vertexShader: OCEAN_VERT, fragmentShader: OCEAN_FRAG,
    });
    const ocean = new THREE.Mesh(new THREE.PlaneGeometry(260, 260, 220, 220).rotateX(-Math.PI / 2), this.oceanMat);
    scene.add(ocean);
    // shadow catcher on the water surface
    const sc = new THREE.Mesh(new THREE.PlaneGeometry(60, 26).rotateX(-Math.PI / 2), new THREE.ShadowMaterial({ opacity: 0.25 }));
    sc.position.y = 0.04; sc.receiveShadow = true; scene.add(sc);

    this.fx = new Effects(scene);
    this.boards = { mine: this.makeBoard('mine'), enemy: this.makeBoard('enemy') };
    this.ships = { mine: new Map(), enemy: new Map() };
    this.markers = { mine: new Map(), enemy: new Map() };
    this.shells = [];
    this.view = 'mine';
    this.clock = new THREE.Clock();
    this.raycaster = new THREE.Raycaster();
    this.time = 0;

    window.addEventListener('resize', () => this.resize());
    this.resize();
    this.setView('mine', true);
    r.setAnimationLoop(() => this.frame());
  }

  makeBoard(which) {
    const bx = BOARD_X[which];
    const grp = new THREE.Group();
    grp.position.set(bx, 0, 0);
    const tint = new THREE.Mesh(new THREE.PlaneGeometry(SIZE, SIZE).rotateX(-Math.PI / 2),
      new THREE.MeshBasicMaterial({ color: which === 'mine' ? 0x3fa7d6 : 0xd65a3f, transparent: true, opacity: 0.1, depthWrite: false }));
    tint.position.y = 0.12; grp.add(tint);
    const pts = [];
    for (let k = 0; k <= SIZE; k++) {
      const p = k - SIZE / 2;
      pts.push(p, 0, -SIZE / 2, p, 0, SIZE / 2, -SIZE / 2, 0, p, SIZE / 2, 0, p);
    }
    const lg = new THREE.BufferGeometry();
    lg.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
    const lines = new THREE.LineSegments(lg, new THREE.LineBasicMaterial({ color: 0xe6f4ff, transparent: true, opacity: 0.55, depthWrite: false }));
    lines.position.y = 0.2; lines.renderOrder = 1; grp.add(lines);
    // frame of floating booms
    const frameMat = new THREE.MeshStandardMaterial({ color: which === 'mine' ? 0x1f5f8b : 0x8b2f1f, roughness: 0.6 });
    for (const [w, d, x, z] of [[SIZE + 0.5, 0.25, 0, -SIZE / 2 - 0.12], [SIZE + 0.5, 0.25, 0, SIZE / 2 + 0.12], [0.25, SIZE + 0.5, -SIZE / 2 - 0.12, 0], [0.25, SIZE + 0.5, SIZE / 2 + 0.12, 0]]) {
      const b = box(w, 0.16, d, frameMat, x, 0.08, z); b.castShadow = true; grp.add(b);
    }
    for (let k = 0; k < SIZE; k++) {
      const L = textSprite(ROWS[k]); L.position.set(-SIZE / 2 - 0.7, 0.25, k - SIZE / 2 + 0.5); grp.add(L);
      const N = textSprite(String(k + 1)); N.position.set(k - SIZE / 2 + 0.5, 0.25, -SIZE / 2 - 0.7); grp.add(N);
    }
    const pick = new THREE.Mesh(new THREE.PlaneGeometry(SIZE, SIZE).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ visible: false }));
    pick.position.y = 0.1; pick.userData.board = which; grp.add(pick);
    const hover = new THREE.Mesh(new THREE.PlaneGeometry(0.94, 0.94).rotateX(-Math.PI / 2),
      new THREE.MeshBasicMaterial({ color: 0xffe066, transparent: true, opacity: 0.45, depthWrite: false }));
    hover.position.y = 0.22; hover.visible = false; hover.renderOrder = 2; grp.add(hover);
    // targeting reticle for the enemy board
    const ret = new THREE.Group();
    const rm = new THREE.MeshBasicMaterial({ color: 0xff4040, transparent: true, opacity: 0.95, depthWrite: false });
    ret.add(new THREE.Mesh(new THREE.RingGeometry(0.3, 0.38, 32).rotateX(-Math.PI / 2), rm));
    for (let a = 0; a < 4; a++) {
      const t = new THREE.Mesh(new THREE.PlaneGeometry(0.06, 0.22).rotateX(-Math.PI / 2), rm);
      t.position.set(Math.cos(a * Math.PI / 2) * 0.47, 0, Math.sin(a * Math.PI / 2) * 0.47);
      t.rotation.y = -a * Math.PI / 2;
      ret.add(t);
    }
    ret.position.y = 0.25; ret.visible = false; ret.renderOrder = 4; grp.add(ret);
    this.scene.add(grp);
    return { grp, pick, hover, ret, bx };
  }

  cellPos(which, cell, y = 0) {
    const [r, c] = rc(cell);
    return new THREE.Vector3(BOARD_X[which] + c - SIZE / 2 + 0.5, y, r - SIZE / 2 + 0.5);
  }

  resize() {
    const w = this.canvas.clientWidth || window.innerWidth, h = this.canvas.clientHeight || window.innerHeight;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.fx.setScale(this.camera, this.renderer);
    this.setView(this.view, true);
  }

  // Frame a board: fit ~12.5 units wide (portrait phones) and ~13 deep.
  viewFor(which) {
    // portrait screens: aim nearer the camera so the board sits above the bottom controls
    const target = new THREE.Vector3(BOARD_X[which], 0, this.camera.aspect < 0.8 ? 2.0 : 0.9);
    const vfov = THREE.MathUtils.degToRad(this.camera.fov);
    const hfov = 2 * Math.atan(Math.tan(vfov / 2) * this.camera.aspect);
    const distW = 6.6 / Math.tan(hfov / 2);
    const distH = 8.2 / Math.tan(vfov / 2);
    const dist = Math.max(distW, distH);
    const dir = new THREE.Vector3(0, 0.82, 0.57).normalize();
    return { pos: target.clone().addScaledVector(dir, dist), target };
  }

  setView(which, instant = false) {
    this.view = which;
    const v = this.viewFor(which);
    if (instant) {
      this.camPos.copy(v.pos); this.camTarget.copy(v.target); this.camFrom = null;
    } else {
      this.camFrom = { pos: this.camPos.clone(), target: this.camTarget.clone(), to: v, t: 0 };
    }
  }

  // ---------- picking ----------
  pickCell(clientX, clientY, which) {
    const rect = this.canvas.getBoundingClientRect();
    const ndc = new THREE.Vector2(((clientX - rect.left) / rect.width) * 2 - 1, -((clientY - rect.top) / rect.height) * 2 + 1);
    this.raycaster.setFromCamera(ndc, this.camera);
    const hit = this.raycaster.intersectObject(this.boards[which].pick)[0];
    if (!hit) return -1;
    const lx = hit.point.x - BOARD_X[which] + SIZE / 2, lz = hit.point.z + SIZE / 2;
    const c = Math.floor(lx), r = Math.floor(lz);
    if (r < 0 || c < 0 || r >= SIZE || c >= SIZE) return -1;
    return r * SIZE + c;
  }

  showHover(which, cells, ok = true) {
    const b = this.boards[which];
    if (!b.hoverPool) b.hoverPool = [b.hover];
    while (b.hoverPool.length < 5) { const h = b.hover.clone(); h.material = b.hover.material.clone(); b.grp.add(h); b.hoverPool.push(h); }
    b.hoverPool.forEach((h, k) => {
      const cell = cells[k];
      if (cell === undefined || cell < 0) { h.visible = false; return; }
      const p = this.cellPos(which, cell);
      h.position.set(p.x - BOARD_X[which], 0.22, p.z);
      h.material.color.set(ok ? 0x7dff9a : 0xff5050);
      h.visible = true;
    });
  }
  hideHover(which) { (this.boards[which].hoverPool || [this.boards[which].hover]).forEach((h) => { h.visible = false; }); }

  showReticle(cell) {
    const ret = this.boards.enemy.ret;
    if (cell < 0) { ret.visible = false; return; }
    const p = this.cellPos('enemy', cell);
    ret.position.set(p.x - BOARD_X.enemy, 0.25, p.z);
    ret.visible = true;
  }

  // ---------- ships ----------
  placeShip(which, ship, { ghost = false } = {}) {
    const key = ship.id;
    let m = this.ships[which].get(key);
    if (!m) { m = makeShip(ship.id); this.scene.add(m); this.ships[which].set(key, m); }
    const cells = cellsOf(ship);
    const a = this.cellPos(which, cells[0]), b = this.cellPos(which, cells[cells.length - 1]);
    m.position.set((a.x + b.x) / 2, 0, (a.z + b.z) / 2);
    m.rotation.set(0, ship.dir === 'h' ? 0 : -Math.PI / 2, 0);
    m.userData.base = m.position.clone();
    m.userData.baseRot = m.rotation.y;
    m.userData.phase = Math.random() * 10;
    m.userData.sinking = null;
    m.visible = true;
    m.traverse((o) => { if (o.isMesh) { o.material = o.userData.origMat || o.material; } });
    return m;
  }
  removeShip(which, id) {
    const m = this.ships[which].get(id);
    if (m) { this.scene.remove(m); this.ships[which].delete(id); }
  }
  clearShips(which) { for (const id of [...this.ships[which].keys()]) this.removeShip(which, id); }

  sinkShip(which, ship, instant = false) {
    const m = this.placeShip(which, ship);
    m.traverse((o) => { if (o.isMesh) { o.userData.origMat = o.userData.origMat || o.material; if (o.material !== MAT.window && o.material !== MAT.stripe) o.material = MAT.burnt; } });
    m.userData.sinking = { t: instant ? 1 : 0, roll: (Math.random() < 0.5 ? -1 : 1) * 0.35 };
  }

  // ---------- markers ----------
  addMarker(which, cell, res, { animate = false } = {}) {
    if (this.markers[which].has(cell)) return;
    const p = this.cellPos(which, cell);
    const g = new THREE.Group();
    if (res === 'miss') {
      const buoy = cyl(0.12, 0.16, 0.22, new THREE.MeshStandardMaterial({ color: 0xf4f4f0, roughness: 0.5 }), 0, 0.1, 0, 12);
      buoy.castShadow = true; g.add(buoy);
      g.add(cyl(0.02, 0.02, 0.25, MAT.black, 0, 0.32, 0, 6));
      const ring = new THREE.Mesh(new THREE.RingGeometry(0.22, 0.3, 24).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.35, depthWrite: false }));
      ring.position.y = 0.21; g.add(ring);
    } else {
      const peg = cyl(0.09, 0.11, 0.3, new THREE.MeshStandardMaterial({ color: 0xd8261c, emissive: 0x551008, roughness: 0.4 }), 0, 0.15, 0, 12);
      peg.castShadow = true; g.add(peg);
      const shipHere = [...this.ships[which].values()].some((m) => m.visible);
      g.userData.fire = this.fx.addFire(p.x, which === 'mine' && shipHere ? 0.35 : 0.25, p.z, which === 'mine' ? 1 : 0.8);
    }
    g.position.copy(p);
    g.userData.phase = Math.random() * 6;
    if (animate) g.scale.setScalar(0.01);
    this.scene.add(g);
    this.markers[which].set(cell, g);
  }
  clearMarkers() {
    for (const w of ['mine', 'enemy']) { for (const g of this.markers[w].values()) this.scene.remove(g); this.markers[w].clear(); }
    this.fx.clearFires();
  }

  // ---------- artillery ----------
  // Fire a shell at a cell on `which` board. Calls onLand() when it hits the water.
  launchShell(which, cell, { from, onLand, duration = 1.8 } = {}) {
    const to = this.cellPos(which, cell, 0.1);
    const fromBoard = which === 'mine' ? 'enemy' : 'mine';
    let start = from;
    if (!start) {
      // fire from a random live ship on the other board, or from the board's far edge
      const live = [...this.ships[fromBoard].values()].filter((m) => !m.userData.sinking && m.visible);
      const m = live[Math.floor(Math.random() * live.length)];
      start = m ? m.position.clone().add(new THREE.Vector3(0, 0.55, 0)) : new THREE.Vector3(BOARD_X[fromBoard], 0.6, (Math.random() - 0.5) * 8);
    }
    const shell = new THREE.Group();
    const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.07, 0.26, 4, 10), new THREE.MeshStandardMaterial({ color: 0x2a2d30, metalness: 0.7, roughness: 0.35, emissive: 0x331100 }));
    body.rotation.z = Math.PI / 2;
    shell.add(body);
    shell.position.copy(start);
    this.scene.add(shell);
    const dir = to.clone().sub(start).setY(0).normalize();
    this.fx.muzzle(start.x, start.y, start.z, new THREE.Vector3(dir.x, 0.6, dir.z).normalize());
    const apex = 5.5 + Math.random() * 1.5; // low enough that the descent stays on screen
    const rec = { shell, start, to, apex, t: 0, duration, onLand, trailAcc: 0 };
    this.shells.push(rec);
    return rec;
  }
  // Remove a shell without triggering its landing (used when the tab was hidden mid-flight).
  dropShell(rec) {
    const i = this.shells.indexOf(rec);
    if (i >= 0) { this.scene.remove(rec.shell); this.shells.splice(i, 1); }
  }

  // ---------- frame ----------
  frame() {
    const dt = Math.min(this.clock.getDelta(), 0.05);
    this.time += dt;
    this.oceanMat.uniforms.uTime.value = this.time;

    if (this.camFrom) {
      const c = this.camFrom;
      c.t = Math.min(1, c.t + dt / 1.1);
      const e = c.t < 0.5 ? 4 * c.t * c.t * c.t : 1 - Math.pow(-2 * c.t + 2, 3) / 2;
      this.camPos.lerpVectors(c.pos, c.to.pos, e);
      this.camTarget.lerpVectors(c.target, c.to.target, e);
      // lift the camera mid-pan so the move reads as a fly-over
      this.camPos.y += Math.sin(e * Math.PI) * 4;
      if (c.t >= 1) this.camFrom = null;
    }
    const shake = this.shake || 0;
    this.camera.position.copy(this.camPos);
    if (shake > 0) {
      this.camera.position.x += (Math.random() - 0.5) * shake;
      this.camera.position.y += (Math.random() - 0.5) * shake;
      this.shake = Math.max(0, shake - dt * 1.5);
    }
    this.camera.lookAt(this.camTarget);

    // bobbing ships
    for (const w of ['mine', 'enemy']) {
      for (const m of this.ships[w].values()) {
        const b = m.userData.base; if (!b) continue;
        const ph = m.userData.phase + this.time;
        const s = m.userData.sinking;
        if (s) {
          s.t = Math.min(1, s.t + dt / 3);
          m.position.set(b.x, b.y - 0.12 * s.t + Math.sin(ph) * 0.02, b.z);
          m.rotation.set(s.roll * s.t, m.userData.baseRot, 0.08 * s.t);
        } else {
          m.position.set(b.x, b.y + Math.sin(ph * 1.3) * 0.035, b.z);
          m.rotation.set(Math.sin(ph * 0.9) * 0.025, m.userData.baseRot, Math.sin(ph * 1.1) * 0.015);
        }
      }
    }
    for (const w of ['mine', 'enemy']) {
      for (const g of this.markers[w].values()) {
        if (g.scale.x < 1) g.scale.setScalar(Math.min(1, g.scale.x + dt * 4));
        g.position.y = Math.sin(this.time * 1.6 + g.userData.phase) * 0.03;
      }
    }
    const ret = this.boards.enemy.ret;
    if (ret.visible) { ret.rotation.y += dt * 1.2; const s = 1 + Math.sin(this.time * 6) * 0.06; ret.scale.set(s, 1, s); }

    // shells
    for (let i = this.shells.length - 1; i >= 0; i--) {
      const s = this.shells[i];
      s.t += dt / s.duration;
      const t = Math.min(1, s.t);
      const p = new THREE.Vector3().lerpVectors(s.start, s.to, t);
      p.y = s.start.y + (s.to.y - s.start.y) * t + 4 * s.apex * t * (1 - t);
      const prev = s.shell.position.clone();
      s.shell.position.copy(p);
      const vel = p.clone().sub(prev);
      if (vel.lengthSq() > 1e-8) {
        s.shell.quaternion.setFromUnitVectors(new THREE.Vector3(1, 0, 0), vel.normalize());
      }
      s.trailAcc += dt;
      while (s.trailAcc > 0.012) { s.trailAcc -= 0.012; this.fx.trail(p.x, p.y, p.z); }
      if (t >= 1) {
        this.scene.remove(s.shell);
        this.shells.splice(i, 1);
        if (s.onLand) s.onLand();
      }
    }

    this.fx.update(dt);
    this.renderer.render(this.scene, this.camera);
  }
}
