/* The 3D stage for Swords vs. Dragons: hard two-tone cel shading on Three.js r160.
   Everything is modelled in code. No textures, models or downloads. */
(function () {
'use strict';
if (!window.THREE) return;
const T = THREE, V3 = T.Vector3, TAU = Math.PI * 2;
T.ColorManagement.enabled = false;

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const rand = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a);
const E = {
  lin: t => t, in3: t => t * t * t, out3: t => 1 - (1 - t) ** 3, io: t => t * t * (3 - 2 * t),
  back: t => 1 + 2.7 * (t - 1) ** 3 + 1.7 * (t - 1) ** 2,
};
function seeded(s) { return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; }

const CALM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const PAL = {
  crimson: '#ee3346', gold: '#ffc23d', grip: '#46283c', steel: '#fff1e6',
  teal: '#12b3a6', tealDark: '#0a8a8c', belly: '#ffe7b0', fin: '#ff9035',
  sand: '#e6c795', sand2: '#d9b57f', grass: '#7cc054', rock: '#b58a72', rock2: '#9d7466',
};
const SIDE = ['#ff4a5a', '#19d1c0'];

/* ---------- Themes: one sky and light per ruleset ---------- */
const THEMES = {
  classic: { top: '#1c7fd6', mid: '#6fcdf0', hor: '#fff0c4', sun: '#fffbe2', lit: '#ffffff', shade: '#908c98',
             cl: '#ffffff', cs: '#a9cde6', fog: '#c6ecf2', stars: 0, aurora: 0, mote: '#ffb3c8' },
  vanish:  { top: '#0b1038', mid: '#263b86', hor: '#7f7fd0', sun: '#fff6d6', lit: '#b4c4ff', shade: '#4a5190',
             cl: '#8f9fe6', cs: '#3d4a94', fog: '#4c5aa8', stars: 1, aurora: 0, mote: '#ffe27a' },
  quantum: { top: '#04121f', mid: '#07384a', hor: '#1f8f86', sun: '#c8fff0', lit: '#e4f4ff', shade: '#5a5f9a',
             cl: '#3f9fa8', cs: '#41327f', fog: '#1f6a7c', stars: 1, aurora: 1, mote: '#8dffe0' },
  dusk:    { top: '#2b2a68', mid: '#c2587a', hor: '#ffc27a', sun: '#ffe9b0', lit: '#ffdcc0', shade: '#7e6484',
             cl: '#ffc6ae', cs: '#a8668c', fog: '#e08f86', stars: .5, aurora: 0, mote: '#ffd9a0' },
};
const LIGHT = new V3(-0.7, 0.9, 0.42).normalize();
const G = {
  uLight: { value: LIGHT }, uTime: { value: 0 },
  uLit: { value: new T.Color() }, uShade: { value: new T.Color() }, uFog: { value: new T.Color() },
  uFogR: { value: new T.Vector2(38, 170) },
};
const Cloud = { lit: { value: new T.Color() }, shade: { value: new T.Color() } };
const Sky = { top: { value: new T.Color() }, mid: { value: new T.Color() }, hor: { value: new T.Color() },
  sun: { value: new T.Color() }, stars: { value: 0 }, aurora: { value: 0 }, uTime: G.uTime,
  sunDir: { value: new V3(-0.42, 0.2, -0.88).normalize() } };
const Mote = { color: { value: new T.Color() }, uTime: G.uTime, uGust: { value: 0 } };

/* ---------- Materials ---------- */
const TOON_V = `
#include <common>
#include <shadowmap_pars_vertex>
varying vec3 vN; varying vec3 vW; varying vec2 vS;
#ifdef BODY
attribute vec2 aS;
#endif
#if defined(USE_COLOR) || defined(USE_INSTANCING_COLOR)
varying vec3 vC;
#endif
void main(){
  vec4 p = vec4(position, 1.0); vec3 n = normal;
  #ifdef USE_INSTANCING
  p = instanceMatrix * p; n = mat3(instanceMatrix) * n;
  #endif
  #ifdef USE_COLOR
  vC = color;
  #elif defined(USE_INSTANCING_COLOR)
  vC = instanceColor;
  #endif
  vS = vec2(0.);
  #ifdef BODY
  vS = aS;
  #endif
  vec4 worldPosition = modelMatrix * p;
  vN = mat3(modelMatrix) * n; vW = worldPosition.xyz;
  vec3 transformedNormal = normalize(mat3(viewMatrix) * vN);
  #include <shadowmap_vertex>
  gl_Position = projectionMatrix * viewMatrix * worldPosition;
}`;
const TOON_F = `
#include <common>
#include <packing>
#include <lights_pars_begin>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
uniform vec3 uColor, uFlash, uLight, uLit, uShade, uFog; uniform vec2 uFogR; uniform float uFlashA, uDither;
varying vec3 vN; varying vec3 vW; varying vec2 vS;
#ifdef USE_COLOR
varying vec3 vC;
#endif
float b2(vec2 a){ a = floor(a); return fract(a.x / 2. + a.y * a.y * .75); }
float b4(vec2 a){ return b2(.5 * a) * .25 + b2(a); }
void main(){
  if (uDither > b4(gl_FragCoord.xy / 2.) + .02) discard;
  vec3 N = normalize(vN);
  #if defined(DOUBLE_SIDED) && !defined(NOFLIP)
  if (!gl_FrontFacing) N = -N;
  #endif
  vec3 base = uColor;
  #ifdef USE_COLOR
  base *= vC;
  #endif
  #ifdef BODY
  // Belly plates, side scallops and back saddles, all with hard edges.
  float s = vS.x, a = vS.y;
  float scal = abs(fract(s * 46.) - .5);
  if (a < -.42) base = fract(s * 46.) < .12 ? vec3(.86,.68,.42) : vec3(1.,.906,.69);
  else if (a < .12 + scal * .5) base *= vec3(.62,.80,.86);
  else if (a > .88) base = vec3(1.,.565,.21);
  #endif
  float x = dot(N, uLight) * .5 + .5 - .55, w = fwidth(x) * .7 + 1e-5;
  float l = smoothstep(-w, w, x) * step(.5, getShadowMask());
  vec3 col = base * mix(uShade, uLit, l);
  col = mix(col, uFlash, uFlashA);
  float f = clamp((length(vW - cameraPosition) - uFogR.x) / (uFogR.y - uFogR.x), 0., 1.);
  gl_FragColor = vec4(mix(col, uFog, f * .85), 1.);
}`;
function toon(o = {}) {
  const m = new T.ShaderMaterial({
    uniforms: T.UniformsUtils.merge([T.UniformsLib.lights, {
      uColor: { value: new T.Color(o.color || '#ffffff') }, uFlash: { value: new T.Color('#ffffff') },
      uFlashA: { value: 0 }, uDither: { value: 0 } }]),
    vertexShader: TOON_V, fragmentShader: TOON_F, lights: true, vertexColors: !!o.vc,
    defines: o.body ? { BODY: 1 } : {}, side: o.double ? T.DoubleSide : T.FrontSide,
  });
  Object.assign(m.uniforms, G);
  if (o.cloud) { m.uniforms.uLit = Cloud.lit; m.uniforms.uShade = Cloud.shade; }
  return m;
}
const glow = (color, opacity = 1, add = false) => new T.MeshBasicMaterial({ color, transparent: true, opacity,
  depthWrite: false, side: T.DoubleSide, blending: add ? T.AdditiveBlending : T.NormalBlending });
function ghostMat(color, strength = 1) {
  return new T.ShaderMaterial({
    uniforms: { c: { value: new T.Color(color) }, k: { value: strength }, uTime: G.uTime },
    vertexShader: `varying vec3 n,v,w; void main(){ n=normalize(normalMatrix*normal); vec4 p=modelViewMatrix*vec4(position,1.); v=normalize(-p.xyz); w=(modelMatrix*vec4(position,1.)).xyz; gl_Position=projectionMatrix*p; }`,
    fragmentShader: `uniform vec3 c; uniform float k,uTime; varying vec3 n,v,w;
      void main(){ float r=1.-abs(dot(normalize(n),normalize(v)));
        float a=r>.62?.95:r>.34?.6:.36; a*=.82+.18*step(.5,fract(w.y*5.-uTime*.8));
        gl_FragColor=vec4(mix(c,vec3(1.),r>.62?.65:.12),a*k); }`,
    transparent: true, depthWrite: false,
  });
}

/* ---------- Geometry helpers ---------- */
const M4 = (x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) =>
  new T.Matrix4().compose(new V3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz)), new V3(sx, sy, sz));
function merge(parts) {                    // [geometry, colour, matrix, flat?] -> one coloured mesh
  const P = [], N = [], C = [], c = new T.Color();
  for (const [geo, color, mat, flat] of parts) {
    let g = geo.index ? geo.toNonIndexed() : geo.clone();
    if (mat) g.applyMatrix4(mat);
    if (flat) g.computeVertexNormals();
    const p = g.attributes.position.array, n = g.attributes.normal.array;
    for (let i = 0; i < p.length; i++) { P.push(p[i]); N.push(n[i]); }
    if (color === null) for (const x of g.attributes.color.array) C.push(x);
    else { c.set(color); for (let i = 0; i < p.length / 3; i++) C.push(c.r, c.g, c.b); }
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(P, 3));
  g.setAttribute('normal', new T.Float32BufferAttribute(N, 3));
  g.setAttribute('color', new T.Float32BufferAttribute(C, 3));
  return g;
}
const box = (x, y, z) => new T.BoxGeometry(x, y, z);
const ball = (r, d = 2) => new T.SphereGeometry(r, 8 + d * 5, 6 + d * 3);
const cone = (r, h, n = 10) => new T.ConeGeometry(r, h, n);
const cyl = (a, b, h, n = 10) => new T.CylinderGeometry(a, b, h, n);

// A chunk of rock from stacked rings. outline(angle) gives the plan shape.
function chunk(rings, n, outline, rng, color) {
  const pts = rings.map(([y, s, jag]) => Array.from({ length: n }, (_, i) => {
    const a = i / n * TAU + .01, r = outline(a) * s * (1 + (rng() - .5) * jag);
    return new V3(Math.cos(a) * r, y + (rng() - .5) * jag * 1.2, Math.sin(a) * r);
  }));
  const P = [], C = [], c = new T.Color();
  const tri = (a, b, d, col) => { P.push(...a.toArray(), ...b.toArray(), ...d.toArray()); c.set(col); for (let i = 0; i < 3; i++) C.push(c.r, c.g, c.b); };
  for (let k = 0; k + 1 < pts.length; k++) for (let i = 0; i < n; i++) {
    const j = (i + 1) % n, A = pts[k][i], B = pts[k][j], D = pts[k + 1][i], F = pts[k + 1][j], col = color(k, i);
    tri(A, B, D, col); tri(B, F, D, col);
  }
  const top = new V3(0, rings[0][0], 0);
  for (let i = 0; i < n; i++) tri(top, pts[0][(i + 1) % n], pts[0][i], color(-1, i));
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(P, 3));
  g.setAttribute('color', new T.Float32BufferAttribute(C, 3));
  g.computeVertexNormals();
  return g;
}
const squircle = r => a => r / Math.pow(Math.abs(Math.cos(a)) ** 7 + Math.abs(Math.sin(a)) ** 7, 1 / 7);

/* ---------- Swords ---------- */
function bladeGeo() {                       // diamond section, so one facet is lit and one is in shadow
  const S = [[0, 0, 0], [.42, .17, .055], [1.62, .125, .06]], P = [];
  const ring = ([y, w, d]) => [new V3(w, y, 0), new V3(0, y, d), new V3(-w, y, 0), new V3(0, y, -d)];
  for (let k = 0; k < 2; k++) { const a = ring(S[k]), b = ring(S[k + 1]);
    for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; for (const v of [a[i], b[i], a[j], a[j], b[i], b[j]]) P.push(v.x, v.y, v.z); } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.computeVertexNormals(); return g;
}
const SWORD = (() => {
  const p = [[bladeGeo(), PAL.crimson], [bladeGeo(), PAL.steel, M4(0, .16, 0, 0, 0, 0, .42, .86, 1.12)]];
  p.push([box(.5, .1, .17), PAL.gold, M4(0, 1.64, 0)]);
  for (const s of [-1, 1]) p.push([cone(.085, .26, 6), PAL.gold, M4(s * .33, 1.6, 0, 0, 0, s * 2.1), true]);
  p.push([ball(.1, 1), '#19d1c0', M4(0, 1.64, .06)]);
  p.push([cyl(.055, .065, .46, 8), PAL.grip, M4(0, 1.9, 0)]);
  for (let i = 0; i < 3; i++) p.push([new T.TorusGeometry(.062, .018, 5, 10), PAL.gold, M4(0, 1.78 + i * .12, 0, Math.PI / 2)]);
  p.push([ball(.105, 1), PAL.gold, M4(0, 2.17, 0)]);
  return merge(p).applyMatrix4(M4(0, 0, 0, 0, 0, 0, 1.4, 1.06, 1.4));
})();
const TRAIL = cone(.16, 7, 8);
const LEAN = 0.76, TILT = -0.6;            // tilt the X back so it reads from the high camera
const POSE = [1, -1].map(s => ({ s, x: -s * .8, z: .82 + s * .09 }));
const swordQuat = s => new T.Quaternion().setFromEuler(new T.Euler(TILT, 0, 0)).multiply(new T.Quaternion().setFromEuler(new T.Euler(0, 0, -s * LEAN)));
const PAIR = merge(POSE.map(o => [SWORD, null, new T.Matrix4().compose(new V3(o.x, -.06, o.z), swordQuat(o.s), new V3(1, 1, 1))]));

/* ---------- Dragons ---------- */
const HEAD = (() => {                       // faces +Z, body radius = 1
  const t = PAL.teal, f = PAL.fin, h = PAL.belly, p = [];
  p.push([ball(1.18, 3), t, M4(0, .25, .1, 0, 0, 0, 1, .86, 1.15)]);
  p.push([ball(.84, 2), t, M4(0, .12, 1.35, 0, 0, 0, .95, .6, 1.35)]);        // muzzle
  p.push([ball(.8, 2), h, M4(0, -.42, 1.05, .24, 0, 0, .86, .3, 1.45)]);      // jaw
  p.push([ball(.62, 1), '#c22f45', M4(0, -.2, 1.25, .1, 0, 0, .9, .3, 1.5)]); // mouth
  for (const s of [-1, 1]) {
    p.push([ball(.26, 1), t, M4(s * .4, .5, 2.2)]);                           // nostrils
    p.push([ball(.42, 2), '#fff6b0', M4(s * .78, .68, .72)]);                 // eyes
    p.push([ball(.2, 1), '#221436', M4(s * .98, .74, 1.0, 0, 0, 0, .8, 1.35, .9)]);
    p.push([box(.75, .26, .8), PAL.tealDark, M4(s * .72, 1.08, .72, .28, 0, s * .32)]); // brows
    p.push([cyl(.16, .3, 1.5, 7), h, M4(s * .66, 1.55, -.6, -.95, 0, -s * .28)]);       // horns
    p.push([cone(.17, 1.5, 7), h, M4(s * .96, 2.45, -1.5, -.62, 0, -s * .1)]);
    p.push([cone(.14, .8, 6), h, M4(s * .95, 1.7, -1.25, .55, 0, -s * .6)]);
    p.push([cone(.13, .5, 5), '#ffffff', M4(s * .42, -.3, 2.05, Math.PI)]);             // fangs
    p.push([new T.TubeGeometry(new T.CatmullRomCurve3([new V3(s * .5, .2, 2.2), new V3(s * 1.5, .5, 2.5), new V3(s * 2.1, .1, 1.5), new V3(s * 2.6, .7, .3)]), 14, .085, 5), f]);
    for (let i = 0; i < 4; i++) p.push([cone(.34, 1.7, 5), f, M4(s * (.95 - i * .1), -.5 + i * .5, -.85, -1.75 - i * .1, 0, s * (.85 - i * .15))]);
  }
  p.push([cone(.4, 1.9, 5), f, M4(0, 1.15, -1.0, -1.35)]);
  return merge(p);
})();
// Legs, in units of the body's radius where they join, measured from the center of the body: +x out, +y up, +z forward.
// A flat muscle lies along the flank, and the leg grows out of it as one tapering tube bent at the joints.
function taper(pts, n = 26, m = 10) {                    // [x, y, z, radius] at each joint
  const at = new T.CatmullRomCurve3(pts.map(p => new V3(p[0], p[1], p[2])), false, 'centripetal'), P = [], N = [], idx = [], X = new V3(1, 0, 0);
  for (let i = 0; i <= n; i++) {
    const u = i / n * (pts.length - 1), k = Math.min(pts.length - 2, Math.floor(u)), c = at.getPoint(i / n), t = at.getTangent(i / n), rad = lerp(pts[k][3], pts[k + 1][3], smooth(0, 1, u - k));
    const a = X.clone().addScaledVector(t, -t.x).normalize(), b = new V3().crossVectors(t, a);
    for (let q = 0; q < m; q++) { const w = q / m * TAU, d = a.clone().multiplyScalar(Math.cos(w)).addScaledVector(b, Math.sin(w)); N.push(d.x, d.y, d.z); P.push(c.x + d.x * rad, c.y + d.y * rad, c.z + d.z * rad);
      if (i < n) { const e = i * m + q, g = i * m + (q + 1) % m; idx.push(e, g, e + m, g, g + m, e + m); } }
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setIndex(idx); return g;
}
function leg(muscle, joints, tuft) {
  const p = [[ball(1, 3), PAL.teal, muscle], [taper(joints), PAL.teal]], [x, y, z] = joints[joints.length - 1];
  p.push([ball(.25, 2), PAL.teal, M4(x, y - .02, z + .08, .2, 0, 0, 1.05, .7, 1.25)]);                         // palm
  for (const [dx, dz] of [[-.32, .55], [0, .68], [.32, .55], [.08, -.42]]) {                                   // three toes in front, one behind
    p.push([taper([[x + dx * .3, y, z + dz * .2, .13], [x + dx * .75, y + .03, z + dz * .75, .12], [x + dx, y - .14, z + dz * 1.12, .1]], 8, 7), PAL.teal]);
    p.push([cone(.1, .42, 6), PAL.belly, M4(x + dx * 1.08, y - .3, z + dz * 1.27, dz > 0 ? 2.65 : -2.65)]);
  }
  tuft.forEach(([ty, tz, len, rx]) => p.push([cone(.13, len, 5), PAL.fin, M4(joints[2][0], ty, tz, rx)]));      // fringe behind the joint
  return merge(p);
}
const FORELEG = leg(M4(.66, -.12, -.02, .35, 0, .12, .46, .8, .62), [[.72, -.2, .05, .5], [1.0, -.75, -.25, .4], [1.16, -1.3, -.6, .27], [1.14, -1.75, -.1, .22], [1.12, -2.1, .35, .17]],
  [[-1.12, -.98, .75, -1.9], [-1.36, -.98, .85, -1.65], [-1.55, -.8, .6, -1.4]]);
const HINDLEG = leg(M4(.62, -.2, -.1, -.45, 0, .12, .54, .8, .8), [[.7, -.2, -.05, .66], [1.05, -.75, .4, .52], [1.22, -1.3, .62, .34], [1.18, -1.75, -.15, .23], [1.15, -2.1, -.62, .18], [1.15, -2.5, -.25, .17]],
  [[-1.8, -.85, .7, -1.75], [-2.02, -1.02, .8, -1.55], [-2.25, -.95, .55, -1.35]]);
const _p = new V3(), _q = new V3(), _t = new V3(), _u = new V3(), _r = new V3(), _m = new T.Matrix4(), UP = new V3(0, 1, 0);
class Dragon {
  constructor({ R = .225, L = 4.55, segs = 60, rad = 10, limbs = false } = {}) {
    Object.assign(this, { R, L, segs, rad });
    const nv = (segs + 1) * rad, idx = [], S = new Float32Array(nv * 2);
    for (let i = 0; i <= segs; i++) for (let k = 0; k < rad; k++) {
      S[(i * rad + k) * 2] = i / segs * L / (R * 27); S[(i * rad + k) * 2 + 1] = Math.sin(k / rad * TAU);
      if (i < segs) { const a = i * rad + k, b = i * rad + (k + 1) % rad; idx.push(a, a + rad, b, b, a + rad, b + rad); }
    }
    const g = this.geo = new T.BufferGeometry();
    g.setAttribute('position', new T.BufferAttribute(new Float32Array(nv * 3), 3));
    g.setAttribute('normal', new T.BufferAttribute(new Float32Array(nv * 3), 3));
    g.setAttribute('aS', new T.BufferAttribute(S, 2));
    g.setIndex(idx);
    const f = this.fin = new T.BufferGeometry(), fi = [];
    f.setAttribute('position', new T.BufferAttribute(new Float32Array((segs + 1) * 6), 3));
    f.setAttribute('normal', new T.BufferAttribute(new Float32Array((segs + 1) * 6).map((_, i) => i % 3 === 1 ? 1 : 0), 3));
    for (let i = 0; i < segs; i++) { const a = i * 2; fi.push(a, a + 1, a + 2, a + 2, a + 1, a + 3); }
    f.setIndex(fi);
    this.mat = toon({ color: PAL.teal, body: true }); this.finMat = toon({ color: PAL.fin }); this.finMat.side = T.DoubleSide; this.finMat.defines.NOFLIP = 1;
    this.headMat = toon({ vc: true });
    this.group = new T.Group();
    this.head = new T.Mesh(HEAD, this.headMat);
    this.group.add(new T.Mesh(g, this.mat), new T.Mesh(f, this.finMat), this.head);
    if (limbs) this.limbs = [.19, .19, .57, .57].map((at, i) => {
      const s = i % 2 ? 1 : -1, m = new T.Mesh(i < 2 ? FORELEG : HINDLEG, this.headMat); m.userData = { at, s, i }; this.group.add(m); return m; });
    this.group.traverse(o => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; o.frustumCulled = false; } });
    this.h = 0; this.speed = 0;
  }
  mats(fn) { fn(this.mat); fn(this.finMat); fn(this.headMat); }
  radius(t) { return this.R * lerp(.74, 1, smooth(0, .22, t)) * (1 - .95 * Math.pow(clamp((t - .28) / .72), 1.7)); }
  update(path) {
    const { segs, rad, L, R } = this, P = this.geo.attributes.position.array, N = this.geo.attributes.normal.array,
      F = this.fin.attributes.position.array, e = R * .5;
    const up = this._up || (this._up = new V3(0, 1, 0));
    for (let i = 0; i <= segs; i++) {
      const t = i / segs, d = this.h - t * L;
      path(d, _p); path(d + e, _q); _t.subVectors(_q, _p).normalize();
      if (i === 0) up.set(0, 1, 0); else up.addScaledVector(UP, .22);
      up.addScaledVector(_t, -up.dot(_t)); if (up.lengthSq() < 1e-5) up.set(1, 0, 0); up.normalize();
      _r.crossVectors(up, _t);
      if (i === 0) {
        _m.makeBasis(_r, up, _t); this.head.quaternion.setFromRotationMatrix(_m); this.head.position.copy(_p); this.head.scale.setScalar(R * .98);
        this.mouth = (this.mouth || new V3()).copy(_p).addScaledVector(_t, R * 2.4); this.dir = (this.dir || new V3()).copy(_t);
      }
      const r = this.radius(t);
      for (let k = 0; k < rad; k++) {
        const a = k / rad * TAU, c = Math.cos(a), s = Math.sin(a), o = (i * rad + k) * 3;
        const nx = _r.x * c + up.x * s, ny = _r.y * c + up.y * s, nz = _r.z * c + up.z * s;
        N[o] = nx; N[o + 1] = ny; N[o + 2] = nz;
        P[o] = _p.x + nx * r; P[o + 1] = _p.y + ny * r; P[o + 2] = _p.z + nz * r;
      }
      const fh = r * .8, ft = r + R * (i % 2 ? .95 : .12) * (1 - t * .55), o = i * 6;
      F[o] = _p.x + up.x * fh; F[o + 1] = _p.y + up.y * fh; F[o + 2] = _p.z + up.z * fh;
      const lag = i % 2 ? -R * .45 : 0;
      F[o + 3] = _p.x + up.x * ft + _t.x * lag; F[o + 4] = _p.y + up.y * ft + _t.y * lag; F[o + 5] = _p.z + up.z * ft + _t.z * lag;
      if (this.limbs) for (const m of this.limbs) if (Math.round(m.userData.at * segs) === i) {
        _m.makeBasis(_r, up, _t); m.quaternion.setFromRotationMatrix(_m);
        m.rotateX((i < segs / 2 ? .25 : .5) + (CALM ? 0 : .13 * Math.sin(G.uTime.value * 1.7 + m.userData.i * 1.9)));   // legs trail in flight and paddle slowly
        const k = r * 1.02; m.position.copy(_p); m.scale.set(k * m.userData.s, k, k);
      }
    }
    for (const g of [this.geo, this.fin]) g.attributes.position.needsUpdate = true;
    this.geo.attributes.normal.needsUpdate = true;
  }
  dispose() { this.geo.dispose(); this.fin.dispose(); this.mats(m => m.dispose()); }
}


const RING = .8;
function circleAt(d, out, time) {
  const a = d / RING;
  return out.set(Math.cos(a) * RING, .4 + .07 * Math.sin(a * 2 + time * 1.6), Math.sin(a) * RING);
}
// Spiral in from the sky (d < 0), circle forever, spiral out past `exit`.
function smallPath(o) {
  return (d, out) => {
    const k = d < 0 ? -d : d > o.exit ? d - o.exit : 0;
    circleAt(d, out, o.time);
    if (k) { const g = 1 + k * .1; out.x *= g; out.z *= g; out.y += k * k / (k + 5) * .95; }
    if (o.base) out.add(o.base);
    if (o.aim && k) out.lerp(o.aim(k, _q2), smooth(3, 13, k));
    return out;
  };
}
const _q2 = new V3();
// A static ring dragon for ghosts and previews.
const COIL = (() => {
  const d = new Dragon({ segs: 40, rad: 8 }); d.h = d.L; d.update((x, o) => circleAt(x, o, 0));
  const g1 = d.geo.clone(); g1.deleteAttribute('aS');
  d.head.updateMatrix();
  const g = merge([[g1, PAL.teal], [d.fin.clone(), PAL.fin], [HEAD, null, d.head.matrix.clone()]]);
  d.dispose(); return g;
})();
const MARK = [PAIR, COIL];

/* ========================================================================= */
window.createStage = function (canvas, hooks) {
  let renderer;
  try { renderer = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); }
  catch (e) { return null; }
  renderer.outputColorSpace = T.LinearSRGBColorSpace;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFShadowMap;
  const scene = new T.Scene(), camera = new T.PerspectiveCamera(42, 1, .3, 900);

  const sunL = new T.DirectionalLight('#fff', 1);
  sunL.position.copy(LIGHT).multiplyScalar(45); sunL.castShadow = true;
  sunL.shadow.mapSize.set(2048, 2048); sunL.shadow.bias = -.0006; sunL.shadow.normalBias = .03;
  Object.assign(sunL.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8, near: 10, far: 80 });
  scene.add(sunL, sunL.target);

  /* ---- clock, tweens ---- */
  let time = 0, hold = 0, speed = 1;
  const tweens = new Set();
  const anim = (dur, fn, ease = E.io) => new Promise(done => { fn(ease(0)); tweens.add({ t: 0, dur, fn, ease, done }); });
  const wait = s => anim(s, () => {});

  /* ---- sky ---- */
  const sky = new T.Mesh(new T.SphereGeometry(500, 40, 24), new T.ShaderMaterial({
    uniforms: Sky, side: T.BackSide, depthWrite: false,
    vertexShader: `varying vec3 d; void main(){ d=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader: `uniform vec3 top,mid,hor,sun,sunDir; uniform float stars,aurora,uTime; varying vec3 d;
      float h(vec3 p){ return fract(sin(dot(p,vec3(12.9,78.2,37.7)))*43758.5); }
      void main(){ vec3 n=normalize(d); float y=n.y;
        vec3 c=mix(hor,mid,smoothstep(-.02,.2,y)); c=mix(c,top,smoothstep(.16,.75,y));
        float s=dot(n,sunDir);
        c=mix(c,mix(c,sun,.25),step(.945,s)); c=mix(c,mix(c,sun,.4),step(.975,s)); c=mix(c,sun,smoothstep(.9915,.9919,s));
        // flat brush-stroke clouds
        float az=atan(n.x,-n.z), st=sin(az*7.+1.)*.5+sin(az*13.)*.3+sin(az*23.+2.)*.2;
        float band=abs(y-.17-.03*sin(az*3.))-.018*(st+.15); c=mix(c,mix(c,vec3(1.),.35),step(band,0.)*(1.-stars*.75));
        if(stars>.01){ vec3 g=floor(n*95.); float r=h(g); vec3 f=fract(n*95.)-.5;
          float tw=.6+.4*sin(uTime*2.+r*90.); c+=step(.985,r)*step(length(f),.22*tw)*stars*smoothstep(.0,.2,y); }
        if(aurora>.01){ float w=sin(az*2.+uTime*.13)*.12+sin(az*5.-uTime*.2)*.05;
          for(int i=0;i<3;i++){ float q=(y-.2-float(i)*.13-w*(1.+float(i)*.3))/(.16+.03*float(i));
            float ray=.55+.45*step(.5,fract(az*17.+sin(uTime*.2+float(i))*2.));
            float a=step(0.,q)*pow(max(0.,1.-q),2.); a=floor(a*4.+.5)/4.;
            c=mix(c,mix(vec3(.25,1.,.7),vec3(.95,.35,.8),clamp(q+.15*float(i),0.,1.)),a*ray*.55*aurora*step(q,1.)); } }
        gl_FragColor=vec4(c,1.); }` }));
  sky.frustumCulled = false; sky.renderOrder = -10; scene.add(sky);

  let themeAnim = 0;
  const TK = [['top', Sky.top], ['mid', Sky.mid], ['hor', Sky.hor], ['sun', Sky.sun], ['lit', G.uLit], ['shade', G.uShade],
    ['cl', Cloud.lit], ['cs', Cloud.shade], ['fog', G.uFog], ['mote', Mote.color]];
  function setTheme(name, dur = 1.8) {
    const id = ++themeAnim, th = THEMES[name], from = TK.map(([, u]) => u.value.clone()), a = Sky.stars.value, b = Sky.aurora.value, c = new T.Color();
    const go = t => { if (id !== themeAnim) return;
      TK.forEach(([k, u], i) => u.value.copy(from[i]).lerp(c.set(th[k]), t));
      Sky.stars.value = lerp(a, th.stars, t); Sky.aurora.value = lerp(b, th.aurora, t); };
    return dur ? anim(dur, go) : go(1);
  }

  /* ---- sea of clouds ---- */
  {
    const rng = seeded(77), n = 560, puff = new T.InstancedMesh(new T.IcosahedronGeometry(1, 3), toon({ cloud: true }), n);
    const smoothN = puff.geometry; smoothN.attributes.normal.array.set(smoothN.attributes.position.array); // round normals
    let i = 0;
    while (i < n) {
      const far = rng(), a = rng() * TAU, r = 6 + far * far * 150, cx = Math.cos(a) * r, cz = Math.sin(a) * r - 25;
      const big = 2.2 + r * .055 + rng() * 2;
      for (let k = 0; k < 7 && i < n; k++) {
        const s = big * (k ? .45 + rng() * .4 : 1), b = rng() * TAU;
        puff.setMatrixAt(i++, M4(cx + (k ? Math.cos(b) * big * 1.15 : 0), -13 + (k ? rng() * .4 : .3) * big, cz + (k ? Math.sin(b) * big : 0), 0, 0, 0, s * 1.15, s * .8, s));
      }
    }
    puff.frustumCulled = false; scene.add(puff);
    const floor = new T.Mesh(new T.CircleGeometry(420, 40), new T.MeshBasicMaterial()); floor.material.color = Cloud.shade.value;
    floor.rotation.x = -Math.PI / 2; floor.position.y = -13.4;
    floor.material.onBeforeCompile = s => { s.uniforms.uFog = G.uFog; s.fragmentShader = 'uniform vec3 uFog;' + s.fragmentShader.replace('#include <opaque_fragment>', 'outgoingLight=mix(diffuseColor.rgb,uFog,clamp(gl_FragCoord.z/gl_FragCoord.w/170.,0.,1.));\n#include <opaque_fragment>'); };
    scene.add(floor);
    hooks.clouds = puff;
  }

  /* ---- drifting petals / fireflies ---- */
  const motes = (() => {
    const n = 170, g = new T.InstancedBufferGeometry(), P = new T.PlaneGeometry(.16, .11);
    g.index = P.index; g.attributes.position = P.attributes.position; g.instanceCount = n;
    g.setAttribute('s', new T.InstancedBufferAttribute(new Float32Array(n * 4).map(() => Math.random()), 4));
    const m = new T.Mesh(g, new T.ShaderMaterial({ uniforms: Mote, side: T.DoubleSide,
      vertexShader: `attribute vec4 s; uniform float uTime,uGust; varying float k;
        void main(){ float t=uTime*(.35+s.w*.35); vec3 c=vec3(mod(s.x*30.+t*1.7+uGust*(1.+s.y),30.)-15., mod(s.y*13.-t*.45,13.)-3.5+sin(t*2.+s.x*20.)*.4, s.z*24.-12.+sin(t+s.y*9.));
          float a=t*3.+s.x*40.,b=t*2.+s.z*30.; vec3 p=position*(.7+s.w*.8);
          p=vec3(p.x*cos(a),p.y,p.x*sin(a)); p=vec3(p.x,p.y*cos(b)-p.z*sin(b),p.y*sin(b)+p.z*cos(b)); k=step(0.,sin(a));
          p*=smoothstep(6.,10.,distance(c,cameraPosition)); gl_Position=projectionMatrix*viewMatrix*vec4(c+p,1.); }`,
      fragmentShader: `uniform vec3 color; varying float k; void main(){ gl_FragColor=vec4(color*mix(.78,1.,k),1.); }` }));
    m.frustumCulled = false; scene.add(m); return m;
  })();

  /* ---- distant islands ---- */
  const isles = [];
  const falls = new T.ShaderMaterial({ uniforms: { uTime: G.uTime, a: Cloud.lit, b: Cloud.shade }, side: T.DoubleSide,
    vertexShader: `varying vec2 u; void main(){ u=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader: `varying vec2 u; uniform vec3 a,b; uniform float uTime; void main(){ float c=floor(u.x*7.); float s=fract(u.y*2.2+uTime*.55+fract(sin(c*7.3)*91.)); if(abs(u.x-.5)>.5-.12*step(.5,s)) discard; gl_FragColor=vec4(mix(b*1.1,a,step(.45,s)),1.); }` });
  function tree(p, x, y, z, s, rng, tint) {
    p.push([cyl(.1, .2, 1.4, 7), '#7a4a42', M4(x, y + .6 * s, z, .1, 0, .12, s)]);
    for (let i = 0; i < 6; i++) { const a = i / 6 * TAU, r = i ? .62 : 0;
      p.push([ball(.6, 1), i % 3 ? tint : '#ffd3dc', M4(x + Math.cos(a) * r * s, y + (1.55 + rng() * .5) * s, z + Math.sin(a) * r * s, 0, 0, 0, s * (.8 + rng() * .4))]); }
  }
  function torii(p, x, y, z, s, ry = 0) {
    const m = (a, b, c, ...r) => new T.Matrix4().multiplyMatrices(M4(x, y, z, 0, ry, 0, s), M4(a, b, c, ...r)), r = '#e8453c';
    for (const k of [-1, 1]) { p.push([cyl(.13, .16, 3, 9), r, m(k, 1.5, 0)], [cyl(.2, .22, .3, 9), '#3b2b3c', m(k, .12, 0)]); }
    p.push([box(2.7, .2, .22), r, m(0, 2.35, 0)], [box(3.3, .2, .34), r, m(0, 2.98, 0)], [box(3.6, .14, .46), '#3b2b3c', m(0, 3.15, 0)], [box(.3, .5, .12), PAL.gold, m(0, 2.66, .03)]);
  }
  function pagoda(p, x, y, z, s) {
    for (let i = 0; i < 3; i++) { const w = 1.5 - i * .32, h = y + i * 1.15 * s;
      p.push([box(w, .8, w), '#fff0dc', M4(x, h + .4 * s, z, 0, 0, 0, s)], [box(w * .3, .55, w * 1.02), '#8a3b46', M4(x, h + .3 * s, z, 0, 0, 0, s)]);
      p.push([new T.ConeGeometry(w * 1.12, .62, 4, 1), i % 2 ? '#d9423e' : '#e8503f', M4(x, h + 1.06 * s, z, 0, Math.PI / 4, 0, s), true]); }
    p.push([cone(.08, 1, 6), PAL.gold, M4(x, y + 4.2 * s, z, 0, 0, 0, s)]);
  }
  function island(seed, x, y, z, R, deco) {
    const rng = seeded(seed), p = [];
    p.push([chunk([[0, .93, .04], [-.14 * R, 1.02, .08], [-.2 * R, .82, .15], [-.6 * R, .6, .3], [-1.1 * R, .3, .35], [-1.6 * R, .03, .2]], 14,
      () => R, rng, k => k < 1 ? PAL.grass : k % 2 ? PAL.rock : PAL.rock2), null]);
    deco(p, rng, R);
    const m = new T.Mesh(merge(p), toon({ vc: true })); m.position.set(x, y, z); m.userData = { y, ph: rng() * 9 };
    scene.add(m); isles.push(m); return m;
  }
  island(11, -13.5, -4.5, -17, 4.2, (p, r) => { torii(p, 1.4, 0, 1.2, 1.05, .35); tree(p, -1.7, 0, -.6, 1.7, r, '#ff9fb8'); tree(p, 0, 0, -2.2, 1.2, r, '#ff8fae'); });
  const im = island(23, 14.5, -5, -21, 5, (p, r) => { pagoda(p, -.4, 0, -.8, 1.35); tree(p, 2.8, 0, 1, 1.3, r, '#ff9fb8'); tree(p, -3, 0, 1.4, 1.1, r, '#ffb0c2'); });
  const wf = new T.Mesh(new T.PlaneGeometry(1.5, 8, 1, 10), falls); wf.position.set(-1.6, -3.8, 4.7); im.add(wf);
  island(5, 1, -7, -42, 6.5, (p, r) => { for (let i = 0; i < 5; i++) tree(p, r() * 8 - 4, 0, r() * 7 - 3.5, 1.3 + r(), r, '#ff9fb8'); torii(p, 0, 0, 4, 1.4); });
  island(31, -33, 1, -52, 8, (p, r) => { pagoda(p, 0, 0, 0, 2.2); for (let i = 0; i < 4; i++) tree(p, r() * 10 - 5, 0, 3 + r() * 3, 1.6, r, '#ffa9bf'); });
  island(44, 38, 3, -60, 9, (p, r) => { for (let i = 0; i < 6; i++) tree(p, r() * 11 - 5, 0, r() * 9 - 4, 2, r, '#ff9fb8'); torii(p, 0, 0, 6, 2); });
  island(52, -13, -7.5, 1.5, 2.2, (p, r) => tree(p, 0, 0, 0, 1.2, r, '#ff9fb8'));
  island(61, 13, -8, -3, 2.4, (p, r) => { tree(p, -.6, 0, .2, 1, r, '#ffb0c2'); torii(p, .8, 0, .6, .5, -.5); });

  /* ---- the board ---- */
  const GAP = 2.62, tiles = [], pickers = [], board = new T.Group(); scene.add(board);
  const frameGeo = (() => { const s = new T.Shape(), o = squircle(1.14), i = squircle(1.02), h = new T.Path();
    for (let k = 0; k <= 48; k++) { const a = k / 48 * TAU; (k ? s.lineTo : s.moveTo).call(s, Math.cos(a) * o(a), Math.sin(a) * o(a)); (k ? h.lineTo : h.moveTo).call(h, Math.cos(a) * i(a), Math.sin(a) * i(a)); }
    s.holes.push(h); return new T.ShapeGeometry(s).rotateX(-Math.PI / 2); })();
  for (let i = 0; i < 9; i++) {
    const rng = seeded(900 + i * 37), odd = i % 2, slab = squircle(1.02);
    const deep = i === 4 ? 1.5 : i % 2 ? 1.05 : .85;
    const g = merge([
      [chunk([[.02, 1, .0], [-.12, 1.09, .05], [-.42, 1.05, .1], [-.5, .86, .1], [-1.1 * deep, .78, .22], [-2 * deep, .5, .3], [-2.9 * deep, .06, .3]], 16, squircle(1.16), rng,
        k => k < 2 ? PAL.grass : k % 2 ? PAL.rock : PAL.rock2), null],
      [chunk([[.1, 1, 0], [-.05, 1.0, 0]], 40, slab, rng, k => k < 0 ? (odd ? PAL.sand2 : PAL.sand) : '#b98f63'), null],
    ]);
    const group = new T.Group(), mesh = new T.Mesh(g, toon({ vc: true })); mesh.castShadow = mesh.receiveShadow = true; group.add(mesh);
    const frame = new T.Mesh(frameGeo, glow('#fff', 0)); frame.position.y = .125; group.add(frame);
    const pick = new T.Mesh(box(GAP, .5, GAP), new T.MeshBasicMaterial()); pick.visible = false; pick.userData.i = i; group.add(pick); pickers.push(pick);
    const home = new V3((i % 3 - 1) * GAP, 0, (Math.floor(i / 3) - 1) * GAP);
    group.position.copy(home); board.add(group);
    tiles.push({ i, group, mesh, frame, home, y: 0, v: 0, lift: 0, tx: 0, tz: 0, vtx: 0, vtz: 0, ph: rng() * TAU, fa: 0, fTo: 0, away: null, mark: null, ghosts: [] });
  }
  const setFrame = (i, color, a = 1, pulse = false) => { const t = tiles[i]; if (color) t.frame.material.color.set(color); t.fTo = color ? a : 0; t.pulse = pulse; };
  const clearFrames = () => tiles.forEach(t => { t.fTo = 0; t.pulse = false; t.lift = 0; });

  /* ---- particles: cel puffs and rock chips ---- */
  function pool(geo, n) {
    const m = new T.InstancedMesh(geo, toon(), n), items = Array.from({ length: n }, () => ({ life: 0 })); let next = 0;
    m.setColorAt(0, new T.Color('#fff')); m.frustumCulled = false; const zero = M4(0, -99, 0, 0, 0, 0, 0);
    for (let i = 0; i < n; i++) m.setMatrixAt(i, zero); scene.add(m);
    return {
      add(o) { const i = next; next = (next + 1) % n; items[i] = Object.assign({ life: 1, dur: 1, g: 0, drag: 1, grow: 0, s: .2, r: rand(9), age: 0 }, o); m.setColorAt(i, new T.Color(o.color)); m.instanceColor.needsUpdate = true; },
      step(dt) { let live = false; for (let i = 0; i < n; i++) { const o = items[i]; if (o.life <= 0) continue; live = true;
        o.age += dt; o.life = 1 - o.age / o.dur; o.vel.y -= o.g * dt; o.vel.multiplyScalar(Math.exp(-o.drag * dt)); o.pos.addScaledVector(o.vel, dt);
        const k = o.life <= 0 ? 0 : o.s * (1 + o.grow * (1 - o.life)) * (o.life < .5 ? o.life * 2 : 1) * Math.min(1, o.age * 14);
        m.setMatrixAt(i, k ? M4(o.pos.x, o.pos.y, o.pos.z, o.r + o.age * 4, o.r, o.age * 3, k) : zero); }
        if (live) m.instanceMatrix.needsUpdate = true; },
    };
  }
  const roundIco = new T.IcosahedronGeometry(1, 2); roundIco.attributes.normal.array.set(roundIco.attributes.position.array);
  const puffs = pool(roundIco, 260), chips = pool(new T.DodecahedronGeometry(1, 0), 220);
  function burst(pos, { n = 14, color = ['#fff4dc'], power = 3, up = 1.4, s = .22, chip = 0 } = {}) {
    for (let i = 0; i < n; i++) { const a = rand(TAU), r = rand(.4, 1);
      puffs.add({ pos: pos.clone().add(new V3(Math.cos(a) * .3, 0, Math.sin(a) * .3)), vel: new V3(Math.cos(a) * power * r, rand(up), Math.sin(a) * power * r), color: color[i % color.length], s: rand(s * .6, s * 1.4), grow: 1, drag: 3.4, dur: rand(.5, 1) }); }
    for (let i = 0; i < chip; i++) { const a = rand(TAU);
      chips.add({ pos: pos.clone(), vel: new V3(Math.cos(a) * rand(1, power), rand(3, 7), Math.sin(a) * rand(1, power)), color: i % 2 ? PAL.sand : PAL.rock, s: rand(.05, .15) * (power / 4 + .3), g: 15, drag: .3, dur: rand(.8, 1.5) }); }
  }
  const ringG = new T.RingGeometry(.86, 1, 48).rotateX(-Math.PI / 2);
  function shock(pos, r = 3, color = '#fff', dur = .5) {
    const m = new T.Mesh(ringG, glow(color, 1)); m.position.copy(pos); scene.add(m);
    anim(dur, t => { m.scale.setScalar(.2 + r * t); m.material.opacity = 1 - t * t; }, E.out3).then(() => { scene.remove(m); m.material.dispose(); });
  }
  let shake = 0; const quake = a => { if (!CALM) shake = Math.max(shake, a); };
  const top = (i, y = .12) => new V3(tiles[i].home.x, tiles[i].group.position.y + y, tiles[i].home.z);
  function thump(i, v = 4) { for (const t of tiles) { const d = t.home.distanceTo(tiles[i].home); if (!d) t.v -= v; else { const k = v * .28 / d; t.v -= k; t.vtx += (t.home.z - tiles[i].home.z) * k * .16; t.vtz -= (t.home.x - tiles[i].home.x) * k * .16; } } }

  /* ---- marks ---- */
  const dragons = new Set();
  function label(n, p) {
    const c = document.createElement('canvas'); c.width = c.height = 96; const x = c.getContext('2d');
    x.fillStyle = '#1b1330'; x.beginPath(); x.arc(48, 48, 46, 0, TAU); x.fill(); x.fillStyle = SIDE[p]; x.beginPath(); x.arc(48, 48, 38, 0, TAU); x.fill();
    x.fillStyle = p ? '#08302f' : '#fff'; x.font = '900 54px system-ui,sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(n, 48, 51);
    const s = new T.Sprite(new T.SpriteMaterial({ map: new T.CanvasTexture(c), depthTest: false, transparent: true })); s.scale.setScalar(.36); s.renderOrder = 20; return s;
  }
  async function strike(i, n) {
    const t = tiles[i], mark = { p: 0, i, group: new T.Group(), swords: [], mat: toon({ vc: true }) };
    t.mark = mark; t.group.add(mark.group);
    hooks.sound('whoosh');
    await Promise.all(POSE.map(async (o, k) => {
      const m = new T.Mesh(SWORD, mark.mat); m.castShadow = m.receiveShadow = true;
      m.quaternion.copy(swordQuat(o.s)); const axis = UP.clone().applyQuaternion(m.quaternion), end = new V3(o.x, -.06, o.z);
      const trail = new T.Mesh(TRAIL, glow('#ffd2c4', .75)); trail.position.y = 4.6; m.add(trail);
      mark.swords.push(m); m.visible = false; mark.group.add(m);
      if (k) await wait(.13); m.visible = true;
      await anim(.34, q => { m.position.copy(end).addScaledVector(axis, (1 - q) * 13); }, t => t * t);
      m.remove(trail); trail.material.dispose();
      hooks.sound('clang', k); hold = CALM ? 0 : .045; quake(k ? .32 : .2); thump(i, k ? 4 : 2.4);
      const at = top(i).add(new V3(o.x, .05, o.z)); burst(at, { n: 9, chip: 7, power: 3.4, color: ['#fff4dc', '#f2d9ae'] }); shock(top(i, .2), k ? 2.6 : 1.7, k ? '#fff' : '#ffd1c9', .45);
      anim(.7, q => { const w = Math.sin(q * 34) * (1 - q) ** 2 * .1; m.quaternion.copy(swordQuat(o.s)).multiply(new T.Quaternion().setFromAxisAngle(UP, w * 2)).multiply(new T.Quaternion().setFromAxisAngle(new V3(0, 0, 1), w * .5)); }, E.lin);
      mark.mat.uniforms.uFlashA.value = 1; anim(.22, q => { mark.mat.uniforms.uFlashA.value = 1 - q; });
    }));
    if (n) { const l = mark.label = label(n, 0); l.position.set(.86, .35, .86); mark.group.add(l); }
    return mark;
  }
  async function descend(i, n) {
    const t = tiles[i], d = new Dragon(), mark = { p: 1, i, dragon: d, o: { exit: 1e9, time: 0, base: null } };
    mark.path = smallPath(mark.o); t.mark = mark; t.group.add(d.group); d.h = -9; dragons.add(mark); hooks.sound('dragon');
    d.speed = .32; mark.busy = true;
    const settle = anim(1.15, q => { d.h = lerp(-9, d.L, q); }, t => 1 - (1 - t) ** 2.4);
    anim(.62, () => {}).then(() => { thump(i, 2.6); burst(top(i, .2), { n: 16, color: ['#d8fff2', '#fff', '#a8f0e2'], power: 4, s: .2 }); shock(top(i, .2), 2.5, '#c9fff3', .6); hooks.sound('thud'); quake(.12); });
    await settle; mark.busy = false;
    if (n) { const l = mark.label = label(n, 1); l.position.set(.86, .35, .86); t.group.add(l); }
    return mark;
  }
  const place = (i, p, n) => (p ? descend(i, n) : strike(i, n));

  async function lift(i, fast) {                       // a mark leaves the board
    const t = tiles[i], m = t.mark; if (!m) return; t.mark = null;
    if (m.label) m.label.parent.remove(m.label);
    if (m.p === 0) {
      hooks.sound('draw'); const base = m.swords.map(s => s.position.clone()), ax = m.swords.map(s => UP.clone().applyQuaternion(s.quaternion));
      await anim(fast ? .5 : .65, q => { m.swords.forEach((s, k) => { s.position.copy(base[k]).addScaledVector(ax[k], q * 15); s.rotateY(q * .25); }); m.mat.uniforms.uDither.value = q * 1.1; }, E.in3);
      t.group.remove(m.group); m.mat.dispose();
    } else {
      hooks.sound('whoosh'); const d = m.dragon; m.o.exit = d.h; m.busy = true; const h0 = d.h;
      await anim(fast ? .9 : 1.1, q => { d.h = h0 + q * 17; d.mats(x => x.uniforms.uDither.value = smooth(.55, 1, q) * 1.1); }, t => t * t);
      t.group.remove(d.group); dragons.delete(m); d.dispose();
    }
  }
  function setFading(i) { tiles.forEach(t => { t.fading = t.i === i; if (t.mark && t.i !== i && t.mark.dith) { t.mark.dith = 0; ditherOf(t.mark, 0); } }); }
  const ditherOf = (m, v) => m.p ? m.dragon.mats(x => { x.uniforms.uDither.value = v; }) : (m.mat.uniforms.uDither.value = v);

  /* ---- hover preview ---- */
  const hints = [0, 1].map(p => { const m = new T.Mesh(MARK[p], ghostMat(SIDE[p], .75)); m.visible = false; m.position.y = .06; m.renderOrder = 5; scene.add(m); return m; });
  let hover = -1;
  function setHover(i, p, kind) {                       // kind: 'full' | 'small' | null
    if (hover >= 0 && tiles[hover] && !tiles[hover].held) tiles[hover].lift = 0;
    hover = i; hints.forEach(h => { h.visible = false; if (h.parent !== scene) scene.add(h); });
    if (i < 0) return; tiles[i].lift = .2;
    if (kind) { const h = hints[p], t = tiles[i]; t.group.add(h); h.visible = true;
      if (kind === 'small') { const s = SLOT(t.ghosts.length); h.scale.setScalar(.5); h.position.set(s[0], .12, s[1]); } else { h.scale.setScalar(1); h.position.set(0, .06, 0); } }
  }
  const hold_ = (i, on) => { tiles[i].held = on; tiles[i].lift = on ? .34 : 0; };

  /* ---- quantum: ghosts and links ---- */
  const SLOT = k => { const o = [[-.52, -.55], [.52, -.55], [-.52, .5], [.52, .5], [0, 0], [0, -.6], [0, .6], [-.6, 0], [.6, 0]][k % 9]; return o; };
  const links = new Map();
  const LINKV = `varying vec2 u; varying vec3 n; void main(){ u=uv; n=normalMatrix*normal; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`;
  async function ghostPair(a, b, p, n) {
    hooks.sound('ghost'); const ends = [];
    for (const i of [a, b]) {
      const t = tiles[i], k = [0, 1, 2, 3, 4, 5, 6, 7, 8].find(k => !t.ghosts.some(g => g.k === k)), s = SLOT(k), g = new T.Group();
      const m = new T.Mesh(MARK[p], ghostMat(SIDE[p], 1)); g.add(m); const l = label(n, p); l.position.set(0, .95, .1); l.scale.setScalar(.72); g.add(l);
      g.position.set(s[0], .12, s[1]); t.group.add(g); const o = { k, n, g, m, p }; t.ghosts.push(o); ends.push({ i, s });
      anim(.55, q => g.scale.setScalar(Math.max(.001, .5 * q)), E.back); shock(top(i, .2), 1.6, SIDE[p], .5); t.v -= 1.4;
    }
    const P = ends.map(e => tiles[e.i].home.clone().add(new V3(e.s[0], .42, e.s[1]))), mid = P[0].clone().lerp(P[1], .5); mid.y += .9 + P[0].distanceTo(P[1]) * .32;
    const tube = new T.TubeGeometry(new T.QuadraticBezierCurve3(P[0], mid, P[1]), 40, .045, 6);
    const mat = new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uTime: G.uTime, c: { value: new T.Color(SIDE[p]) }, k: { value: 0 }, hot: { value: 0 } }, vertexShader: LINKV,
      fragmentShader: `varying vec2 u; uniform vec3 c; uniform float uTime,k,hot; void main(){ if(abs(u.x-.5)>k*.5) discard; float d=step(.42,fract(u.x*9.-uTime*(.8+hot*2.5))); vec3 q=mix(c,vec3(1.,.85,.3),hot); gl_FragColor=vec4(mix(q*.8,mix(q,vec3(1.),.4),d),mix(.38,1.,d)); }` });
    const m = new T.Mesh(tube, mat); m.renderOrder = 6; scene.add(m); links.set(n, { m, mat, a, b, p });
    await anim(.5, q => { mat.uniforms.k.value = q; });
  }
  function heat(ns) { for (const [n, l] of links) l.mat.uniforms.hot.value = ns.includes(n) ? 1 : 0; }
  function dropPair(n) {
    const l = links.get(n); if (!l) return; links.delete(n);
    anim(.35, q => { l.mat.uniforms.k.value = 1 - q; }).then(() => { scene.remove(l.m); l.m.geometry.dispose(); l.mat.dispose(); });
    for (const i of new Set([l.a, l.b])) { const t = tiles[i], g = t.ghosts.find(o => o.n === n); t.ghosts = t.ghosts.filter(o => o !== g);
      if (g) { const s = g.g.scale.x; anim(.3, q => g.g.scale.setScalar(Math.max(.001, s * (1 - q)))).then(() => { t.group.remove(g.g); g.m.material.dispose(); }); } }
  }
  let preview = [];
  function showOutcome(list) {                          // full-size ghosts of one possible collapse
    preview.forEach(m => { m.parent.remove(m); m.material.dispose(); }); preview = [];
    if (list) for (const o of list) { const m = new T.Mesh(MARK[o.p], ghostMat(SIDE[o.p], .9)); m.position.y = .08; tiles[o.sq].group.add(m); preview.push(m); }
    const hide = new Set((list || []).map(o => o.sq)); tiles.forEach(t => t.ghosts.forEach(g => { g.g.visible = !hide.has(t.i); }));
  }
  async function collapse(placed) {
    showOutcome(null); hooks.sound('collapse');
    heat(placed.map(o => o.n)); quake(.15); await wait(.45);
    await Promise.all(placed.map(async (o, k) => { await wait(k * .24); dropPair(o.n); shock(top(o.sq, .25), 3, SIDE[o.p], .55); await place(o.sq, o.p, o.n); }));
  }

  /* ---- the great dragon ---- */
  let giant = null;
  const orbit = (d, out) => { const a = d / 9.4 + .4, r = 10.2 + 1.1 * Math.sin(a * 2);
    return out.set(Math.sin(a) * r * 1.12, .9 - Math.cos(a) * 3.9 + Math.sin(a * 3) * .8, Math.cos(a) * r); };
  function giantPath(d, out) {
    orbit(d, out); const g = giant;
    if (d < 0) out.y += d * .62 - (d * d) * .012;
    if (d > g.exit) { const k = d - g.exit; out.y += k * k / (k + 8) * .9; out.x *= 1 + k * .02; out.z *= 1 + k * .02; }
    return out;
  }
  function callGiant(h = -4, sp = 6.5) {
    if (giant) return giant; const d = new Dragon({ R: .82, L: 40, segs: 110, rad: 14, limbs: true });
    giant = { d, exit: 1e9, fire: 0, cruise: sp }; d.h = h; d.speed = sp; scene.add(d.group); d.update(giantPath); return giant;
  }
  async function dismissGiant() {
    if (!giant || giant.exit < 1e8) return; const g = giant; g.exit = g.d.h; g.cruise = 30; hooks.sound('whoosh');
    await wait(3); scene.remove(g.d.group); g.d.dispose(); if (giant === g) giant = null;
  }

  /* ---- lanterns for a draw ---- */
  const lantG = merge([[cyl(.2, .15, .42, 8), '#ffb04a'], [cyl(.21, .21, .05, 8), '#7a2f3a', M4(0, .22, 0)], [cyl(.16, .16, .05, 8), '#7a2f3a', M4(0, -.22, 0)], [cyl(.155, .13, .2, 8), '#fff0a8', M4(0, 0, 0, 0, 0, 0, 1.22, 1, 1.22)]]);
  let lanterns = null;
  function releaseLanterns() {
    const n = 90, m = new T.InstancedMesh(lantG, new T.MeshBasicMaterial({ vertexColors: true }), n);
    lanterns = { m, it: Array.from({ length: n }, () => ({ x: rand(-13, 13), z: rand(-16, 7), y: rand(-13, 9), v: rand(.7, 1.6), p: rand(9) })) }; m.frustumCulled = false; scene.add(m);
    const l = lanterns; l.k = 0; anim(2.2, q => { if (lanterns === l) l.k = q * 1.5; });
  }

  /* ---- finales ---- */
  let greatSword = null;
  const slashG = new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
  async function winSwords(line, live) {
    const mid = tiles[line[1]].home, dir = tiles[line[2]].home.clone().sub(tiles[line[0]].home).normalize(), ang = Math.atan2(-dir.z, dir.x);
    cam({ az: .55, el: .3, dist: 17, y: 2.2 }, 2.4);
    for (const i of line) { setFrame(i, '#ffd75e'); hooks.sound('chime', line.indexOf(i)); const m = tiles[i].mark; if (m) { m.mat.uniforms.uFlash.value.set('#fff2c4'); anim(.3, q => { m.mat.uniforms.uFlashA.value = Math.sin(q * Math.PI) * .9; }); } await wait(.17); }
    await wait(.25); if (!live()) return;
    // the winning blades rise and fuse
    const heart = new V3(mid.x, 7.2, mid.z), flying = [];
    for (const i of line) { const m = tiles[i].mark; if (!m) continue; if (m.label) m.group.remove(m.label); tiles[i].mark = null; tiles[i].v -= 2;
      for (const s of m.swords) { scene.attach(s); flying.push({ s, p: s.position.clone(), q: s.quaternion.clone(), a: rand(TAU), m }); } burst(top(i), { n: 8, chip: 6 }); }
    hooks.sound('draw');
    await anim(1.15, q => flying.forEach((f, k) => { const a = f.a + q * 7, r = Math.sin(q * Math.PI) * 2.4;
      f.s.position.lerpVectors(f.p, heart, q).add(new V3(Math.cos(a) * r, Math.sin(q * Math.PI) * 1.2, Math.sin(a) * r)); f.s.quaternion.copy(f.q).slerp(DOWN, smooth(.2, 1, q)); }), E.io);
    flying.forEach(f => { scene.remove(f.s); f.m.mat.dispose(); }); shock(heart, 7, '#fff2c4', .5); hooks.sound('fuse');
    const S = greatSword = new T.Mesh(SWORD, toon({ vc: true })); S.castShadow = true; S.position.copy(heart); S.rotation.y = ang; scene.add(S);
    S.material.uniforms.uFlashA.value = 1; anim(.5, q => { S.material.uniforms.uFlashA.value = 1 - q; });
    await anim(.55, q => { S.scale.setScalar(.6 + 3.6 * q); S.position.y = 6.2 + 1.6 * q; S.rotation.y = ang + (1 - q) * 6; }, E.back);
    hooks.lines(true); await wait(.3);
    await anim(.17, q => { S.position.y = lerp(7.8, -.55, q); }, E.in3);
    // the cut
    hooks.impact(); hooks.lines(false); hooks.sound('cleave'); hold = CALM ? 0 : .13; quake(1.3);
    const cut = new T.Mesh(slashG, glow('#fff', 1)); cut.position.set(mid.x, .3, mid.z); cut.rotation.y = ang; scene.add(cut);
    anim(.75, q => { cut.scale.set(10 + q * 34, 1, .75 * (1 - q)); }, E.out3).then(() => scene.remove(cut));
    shock(new V3(mid.x, .3, mid.z), 12, '#fff', .8); shock(new V3(mid.x, .3, mid.z), 7, '#ff9a8c', .6);
    for (const i of line) burst(top(i), { n: 16, chip: 16, power: 6, s: .36, up: 3 });
    const nrm = new V3(-dir.z, 0, dir.x);
    for (const t of tiles) if (!line.includes(t.i)) { const side = Math.sign(t.home.clone().sub(mid).dot(nrm)) || 1;
      t.away = { v: nrm.clone().multiplyScalar(side * rand(2.4, 4.4)).add(new V3(rand(-.6, .6), rand(1.4, 3.4), rand(-.6, .6))), w: new V3(rand(-.9, .9), rand(-.5, .5), rand(-.9, .9)), g: rand(1.2, 2.2) }; }
    cam({ az: -.5, el: .22, dist: 20, y: tall ? 2 : 3.7, spin: .07, shift: side() }, 1.1);
    await wait(.7);
  }
  const DOWN = new T.Quaternion();
  async function winDragons(line, live) {
    cam({ az: -.5, el: .26, dist: 17, y: 2.6 }, 2.2);
    for (const i of line) { setFrame(i, '#ffd75e'); hooks.sound('chime', line.indexOf(i)); await wait(.17); }
    await wait(.25); if (!live()) return; hooks.sound('whoosh');
    // three dragons braid upward together
    const mid = tiles[line[1]].home.clone(), out = [];
    line.forEach((i, k) => { const m = tiles[i].mark; if (!m) return; tiles[i].mark = null; if (m.label) m.label.parent.remove(m.label); const d = m.dragon; scene.add(d.group); d.group.position.set(0, 0, 0);
      m.o.base = tiles[i].home.clone(); m.o.exit = d.h; m.busy = true; const h0 = d.h, x0 = m.o.exit;
      m.o.aim = (q, v) => { const a = q * .42 + k * TAU / 3, r = .9 + q * .045; return v.set(mid.x + Math.cos(a) * r, q * .62, mid.z + Math.sin(a) * r); };
      m.path = (dd, v) => { const q = dd - x0; circleAt(dd, v, m.o.time).add(m.o.base); if (q > 0) { v.y += q * .4; v.lerp(m.o.aim(q, _q2), smooth(1, 8, q)); } return v; };
      out.push(anim(2.5, q => { d.h = h0 + q * 44; }, t => t * t * (1.6 - .6 * t)).then(() => { scene.remove(d.group); dragons.delete(m); d.dispose(); })); });
    await wait(1.75); if (!live()) return; hooks.sound('rumble'); anim(1, () => quake(.16)); await wait(.75); if (!live()) return;
    cam({ az: .35, el: .2, dist: 20, y: tall ? 1 : 3, spin: .05, shift: side() }, 1.6);
    callGiant(2, 17); giant.cruise = 8.5; shock(new V3(4, -8, 9), 14, '#fff', 1);
    for (let i = 0; i < 26; i++) puffs.add({ pos: new V3(rand(1, 8), -7, rand(6, 11)), vel: new V3(rand(-4, 4), rand(4, 11), rand(-3, 3)), color: '#ffffff', s: rand(.5, 1.1), grow: 1, drag: 1.6, dur: rand(1, 1.8) });
    await wait(.5); hooks.sound('roar'); hooks.impact(); quake(.9); anim(2.2, q => { gust = Math.sin(q * Math.PI) * 9; });
    for (const t of tiles) { t.v += rand(-3, 3); t.vtx += rand(-1, 1); t.vtz += rand(-1, 1); if (t.mark && t.mark.p === 0) { const i = t.i; wait(rand(.6)).then(() => { if (live()) lift(i); }); } }
    giant.fire = 2.4; await wait(1.1);
  }
  let gust = 0;
  async function draw() { hooks.sound('draw_end'); setTheme('dusk', 2.6); cam({ az: .4, el: .3, dist: 19, y: tall ? 1 : 2.6, spin: .04, shift: side() }, 2.4); releaseLanterns(); await wait(1.6); }

  async function reset(theme) {                         // clear every mark and rebuild the island
    clearFrames(); setHover(-1); setFading(-1); showOutcome(null); heat([]); [...links.keys()].forEach(dropPair); tiles.forEach(t => { t.held = false; });
    if (theme) setTheme(theme);
    const jobs = tiles.map(t => t.mark ? wait(rand(.25)).then(() => lift(t.i, true)) : 0);
    if (giant) dismissGiant();
    if (greatSword) { const S = greatSword; greatSword = null; const y = S.position.y; jobs.push(anim(.6, q => { S.position.y = y + q * 26; }, E.in3).then(() => { scene.remove(S); S.material.dispose(); })); }
    if (lanterns) { const l = lanterns; lanterns = null; anim(.6, q => { l.k = (1 - q) * 1.5; stepLanterns(l, 0); }).then(() => { scene.remove(l.m); l.m.dispose(); }); }
    for (const t of tiles) if (t.away) { t.away = null; const from = new V3(t.home.x * 1.6, -13, t.home.z * 1.6);
      t.locked = true; jobs.push(wait(rand(.35)).then(() => anim(.85, q => { t.group.position.lerpVectors(from, t.home, q); t.group.rotation.set((1 - q) * 1.5, (1 - q) * 2, 0); }, E.back)).then(() => { t.locked = false; t.y = 0; t.v = -1.5; })); }
    await Promise.all(jobs);
  }

  /* ---- camera ---- */
  const cur = { az: .75, el: .1, dist: 24, y: 3, spin: 0, shift: 0 }, goal = { ...cur }; let rate = 1.5, px = 0, py = 0, sx = 0, sy = 0, fit = 1, tall = false;
  function cam(o, r = 1.4) { Object.assign(goal, { spin: 0, shift: 0 }, o); rate = r; cur.az = Math.atan2(Math.sin(cur.az), Math.cos(cur.az)); }
  const PLAY = () => tall ? { az: 0, el: .86, dist: 16.5, y: -.3 } : { az: 0, el: .76, dist: 14, y: .1 };
  const side = () => tall ? 0 : -.13;        // leave room for the result text
  const views = { title: () => ({ az: .62, el: .13, dist: 21, y: tall ? -5 : 2.2, spin: .035, shift: tall ? 0 : -.2 }), play: PLAY };

  function resize() {
    const w = innerWidth, h = innerHeight; camera.aspect = w / h; tall = w / h < .9;
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2) * quality); renderer.setSize(w, h, false);
    const need = 8.7 / (2 * Math.tan(camera.fov * Math.PI / 360) * camera.aspect); fit = Math.max(1, need / 13.6); camera.updateProjectionMatrix();
    if (goal.name) cam({ ...views[goal.name](), name: goal.name }, 3);
  }
  let quality = 1, slow = 0, frames = 0, tier = location.hash === '#hq' ? 3 : 0;
  addEventListener('resize', resize);
  addEventListener('pointermove', e => { px = e.clientX / innerWidth * 2 - 1; py = e.clientY / innerHeight * 2 - 1; });

  const ray = new T.Raycaster(), v2 = new T.Vector2();
  function tileAt(x, y) { v2.set(x / innerWidth * 2 - 1, 1 - y / innerHeight * 2); ray.setFromCamera(v2, camera); const hit = ray.intersectObjects(pickers, false)[0]; return hit ? hit.object.userData.i : -1; }

  function stepLanterns(l, dt) { l.it.forEach((o, i) => { o.y += o.v * dt; if (o.y > 16) o.y = -12; l.m.setMatrixAt(i, M4(o.x + Math.sin(time * .5 + o.p) * .7, o.y, o.z, Math.sin(time + o.p) * .1, o.p, Math.cos(time * .8 + o.p) * .1, l.k ?? 1)); }); l.m.instanceMatrix.needsUpdate = true; }

  let last = performance.now();
  function frame(now) {
    requestAnimationFrame(frame);
    const real = (now - last) / 1000; last = now; let dt = Math.min(.05 * Math.max(1, speed), real * speed);
    // Drop resolution, then shadows, on a slow device.
    if (real < .3 && !document.hidden) { slow += real; if (++frames === 70) { if (slow / 70 > .027 && tier < 3) { tier++; if (tier < 3) { quality = tier === 1 ? .72 : .5; resize(); } else { sunL.shadow.mapSize.set(1024, 1024); sunL.shadow.map?.dispose(); sunL.shadow.map = null; } } frames = slow = 0; } }
    if (hold > 0) { hold -= dt; dt *= .04; }
    time += dt; G.uTime.value = time; Mote.uGust.value += gust * dt;
    for (const t of [...tweens]) { t.t += dt; const q = Math.min(1, t.t / t.dur); t.fn(t.ease(q)); if (q >= 1) { tweens.delete(t); t.done(); } }

    for (const t of tiles) {
      if (t.away) { const a = t.away; a.v.y -= a.g * 3 * dt; t.group.position.addScaledVector(a.v, dt); t.group.rotation.x += a.w.x * dt; t.group.rotation.y += a.w.y * dt; t.group.rotation.z += a.w.z * dt; if (t.group.position.y < -14 && !a.sunk) { a.sunk = true; burst(new V3(t.group.position.x, -11, t.group.position.z), { n: 8, color: ['#fff'], power: 5, up: 5, s: .8 }); } }
      else if (!t.locked) {
        const bob = Math.sin(time * .9 + t.ph) * .045; const steps = Math.ceil(dt / .012), h = dt / steps;   // small fixed steps keep the springs stable on slow frames
        for (let q = 0; q < steps; q++) { t.v += ((t.lift - t.y) * 95 - t.v * 9) * h; t.y += t.v * h;
          t.vtx += (-t.tx * 80 - t.vtx * 7) * h; t.tx += t.vtx * h; t.vtz += (-t.tz * 80 - t.vtz * 7) * h; t.tz += t.vtz * h; }
        t.group.position.set(t.home.x, t.y + bob, t.home.z); t.group.rotation.set(t.tx + Math.sin(time * .7 + t.ph) * .008, 0, t.tz + Math.cos(time * .6 + t.ph) * .008);
      }
      t.fa += (t.fTo - t.fa) * Math.min(1, dt * 10); t.frame.material.opacity = t.fa * (t.pulse ? .55 + .45 * Math.sin(time * 6) : 1); t.frame.visible = t.fa > .01;
      if (t.fading && t.mark && !t.mark.busy) { t.mark.dith = 1; ditherOf(t.mark, .34 + .2 * Math.sin(time * 4)); }
      for (const g of t.ghosts) g.m.rotation.y = g.p ? time * .7 : Math.sin(time * 1.3 + g.n) * .22;
    }
    hints.forEach((h, p) => { if (h.visible) h.rotation.y = p ? time * .6 : 0; });
    for (const m of dragons) { if (!m.busy) m.dragon.h += m.dragon.speed * dt; m.o.time = time; m.dragon.update(m.path); }
    if (giant) { const d = giant.d; d.speed += (giant.cruise - d.speed) * Math.min(1, dt * 1.4); d.h += d.speed * dt; d.update(giantPath);
      if (giant.fire > 0) { giant.fire -= dt; for (let i = 0; i < 2; i++) puffs.add({ pos: d.mouth.clone(), vel: d.dir.clone().multiplyScalar(d.speed + rand(7, 13)).add(new V3(rand(-1.5, 1.5), rand(-1.5, 1.5), rand(-1.5, 1.5))), color: ['#ffdf5a', '#ff8a2a', '#ff5436'][i ? 1 + Math.floor(rand(2)) : 0], s: rand(.25, .5), grow: 2.4, drag: 1.4, dur: rand(.5, .9) }); } }
    if (greatSword) greatSword.material.uniforms.uFlashA.value *= .98;
    puffs.step(dt); chips.step(dt); if (lanterns) stepLanterns(lanterns, dt);
    isles.forEach(m => { m.position.y = m.userData.y + Math.sin(time * .4 + m.userData.ph) * .25; });
    hooks.clouds.rotation.y = time * .0035;

    const k = 1 - Math.exp(-rate * dt * 1.8); goal.az += goal.spin * dt; for (const q of ['az', 'el', 'dist', 'y', 'shift']) cur[q] += (goal[q] - cur[q]) * k;
    const pk = CALM ? 0 : 1; sx += (px - sx) * Math.min(1, dt * 4); sy += (py - sy) * Math.min(1, dt * 4);
    const az = cur.az + sx * .1 * pk, el = Math.max(.05, cur.el - sy * .045 * pk), D = cur.dist * fit;
    camera.position.set(Math.sin(az) * Math.cos(el) * D, cur.y + Math.sin(el) * D, Math.cos(az) * Math.cos(el) * D);
    if (shake > .002) { camera.position.x += rand(-1, 1) * shake * .4; camera.position.y += rand(-1, 1) * shake * .4; shake *= Math.exp(-5.5 * dt); }
    camera.lookAt(0, cur.y, 0);
    if (Math.abs(cur.shift) > .001) camera.setViewOffset(innerWidth, innerHeight, innerWidth * cur.shift, 0, innerWidth, innerHeight); else if (camera.view) camera.clearViewOffset();
    sky.position.copy(camera.position);
    renderer.render(scene, camera);
  }
  setTheme('classic', 0); resize(); requestAnimationFrame(frame);

  return {
    wait, place, lift, setFading, setFrame, clearFrames, setHover, hold: hold_, tileAt, setTheme, reset,
    ghostPair, heat, showOutcome, collapse, winSwords, winDragons, draw,
    view(name, r) { cam({ ...views[name](), name }, r); },
    title() { callGiant(20, 6.5); giant.cruise = 6.5; }, dismissGiant,
    setSpeed(s) { speed = s; }, info: () => ({ tier, calls: renderer.info.render.calls, tris: renderer.info.render.triangles, tweens: tweens.size, geos: renderer.info.memory.geometries }),
  };
};
})();
