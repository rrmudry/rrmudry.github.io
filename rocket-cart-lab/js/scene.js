/* Rocket Cart Lab — the 3D sky rail: hard two-tone cel shading on Three.js r160, in the style of Swords vs. Dragons.
   Everything is modelled in code. The toon shader, rock chunks and dragon come from swords-vs-dragons/stage.js.
   The scene never does physics. It draws each cart at the position, speed and thrust that RC.makeRun() gives for time t,
   with 1 unit = 1 meter, so the ties (1 m), distance posts (10 m) and one-second flags can be trusted. */
(function () {
'use strict';
if (!window.THREE) return;
const T = THREE, V3 = T.Vector3, TAU = Math.PI * 2;
T.ColorManagement.enabled = false;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
function seeded(s) { return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; }
const CALM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const PAL = { crimson: '#ee3346', gold: '#ffc23d', grip: '#46283c', steel: '#fff1e6', teal: '#12b3a6', tealDark: '#0a8a8c', belly: '#ffe7b0', fin: '#ff9035',
  sand: '#e6c795', sand2: '#d9b57f', grass: '#7cc054', rock: '#b58a72', rock2: '#9d7466' };
const THEMES = {
  day:   { top: '#1c7fd6', mid: '#6fcdf0', hor: '#fff0c4', sun: '#fffbe2', lit: '#ffffff', shade: '#908c98', cl: '#ffffff', cs: '#a9cde6', fog: '#c6ecf2', stars: 0, mote: '#ffb3c8' },
  night: { top: '#0b1038', mid: '#263b86', hor: '#7f7fd0', sun: '#fff6d6', lit: '#c4d0ff', shade: '#565d9c', cl: '#8f9fe6', cs: '#3d4a94', fog: '#4c5aa8', stars: 1, mote: '#ffe27a' },
};
const LIGHT = new V3(-0.55, 0.9, 0.6).normalize();
const G = { uLight: { value: LIGHT }, uTime: { value: 0 }, uLit: { value: new T.Color() }, uShade: { value: new T.Color() }, uFog: { value: new T.Color() }, uFogR: { value: new T.Vector2(45, 190) } };
const Cloud = { lit: { value: new T.Color() }, shade: { value: new T.Color() } };
const Sky = { top: { value: new T.Color() }, mid: { value: new T.Color() }, hor: { value: new T.Color() }, sun: { value: new T.Color() }, stars: { value: 0 }, sunDir: { value: new V3(0.36, 0.2, -0.9).normalize() } };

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
/* ---------- Rocket flame ---------- */
const FLAME_V = `
uniform float uTime, uSeed, uLive; varying float vU, vA; varying vec3 vN, vW;
void main(){
  float u = .5 - position.y, a = atan(position.z, position.x), t = uTime * uLive;   // u: 0 at the nozzle, 1 at the tip
  float r = (.72 + .5 * sin(min(u * 1.9, 1.) * 3.1416)) * pow(max(1. - u, 0.), .6);
  r *= 1. + u * .3 * sin(a * 3. + u * 11. - t * 31. + uSeed) + u * .15 * sin(a * 2. - u * 19. + t * 23.);
  float len = 1. + .07 * sin(t * 29. + uSeed) + .05 * sin(t * 47. + uSeed * 2.);
  vec2 sway = vec2(sin(u * 8. - t * 24. + uSeed), cos(u * 7. - t * 21. + uSeed)) * u * u * .5;
  vec4 w = modelMatrix * vec4(-u * len, sin(a) * r + sway.x, cos(a) * r + sway.y, 1.);
  vU = u; vA = a; vN = vec3(0., sin(a), cos(a)); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w;
}`;
const FLAME_F = `
uniform float uTime, uSeed, uLive; varying float vU, vA; varying vec3 vN, vW;
void main(){
  float t = uTime * uLive, lick = sin(vA * 2. + vU * 15. - t * 33. + uSeed) * .5 + .5;
  if (lick < (vU - .55) * 1.5) discard;                                             // the tail breaks into tongues
  float face = abs(dot(normalize(vN.yz), normalize((cameraPosition - vW).yz)));
  float beads = max(0., .5 - abs(fract(vU * 5.5 - .3) - .5) * 2.) * smoothstep(.75, .2, vU);   // bright beads in the jet
  float h = face * 1.12 - vU * .95 + beads * .5 + (lick - .5) * .16;
  vec3 c = h > .74 ? vec3(1., .985, .88) : h > .46 ? vec3(1., .84, .27) : h > .14 ? vec3(1., .53, .1) : vec3(.93, .16, .17);
  gl_FragColor = vec4(c, 1.);
}`;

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

/* ---------- The dragon ---------- */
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


const FLAG = merge([[cyl(.035, .035, .95, 6), PAL.steel, M4(0, .2, 0)], [box(.42, .26, .03), PAL.gold, M4(.23, .53, 0)]]);

/* ---------- The cart: always the same size. Added mass shows as 1 kg blocks. ---------- */
const WHEEL_R = .34, LIFT = .1;   // LIFT raises everything above the wheels
const CART = (() => {
  const p = [[box(2.3, .2, 1.1), PAL.crimson, M4(0, .42, 0)], [box(2.36, .07, 1.16), PAL.gold, M4(0, .54, 0)], [box(2.1, .12, .8), PAL.grip, M4(0, .28, 0)]];
  for (const z of [-.58, .58]) p.push([box(1.9, .07, .05), PAL.gold, M4(0, .42, z)]);
  p.push([cyl(.13, .2, .5, 8), PAL.teal, M4(1.18, .62, 0, 0, 0, -.7)]);
  const h = M4(1.48, .86, 0, 0, Math.PI / 2, 0, .2); p.push([HEAD, null, h]);
  return merge(p);
})();
// A wooden cart wheel: iron tire, rim in six joined pieces, eight tapered spokes and a turned hub with an iron cap.
const WHEEL = (() => {
  const p = [[new T.TorusGeometry(WHEEL_R - .02, .02, 6, 36), '#3a3346', M4(0, 0, 0, 0, 0, 0, 1, 1, 2.6)]];
  for (let i = 0; i < 6; i++) p.push([new T.ExtrudeGeometry(new T.Shape().absarc(0, 0, WHEEL_R - .022, .008, TAU / 6 - .008, false).absarc(0, 0, WHEEL_R - .092, TAU / 6 - .008, .008, true), { depth: .085, bevelEnabled: false, curveSegments: 7 }), i % 2 ? '#b0703a' : '#9a5c2c', M4(0, 0, -.0425, 0, 0, i / 6 * TAU)]);
  for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; p.push([cyl(.017, .027, WHEEL_R - .1, 7), '#dca25f', M4(-Math.sin(a) * .14, Math.cos(a) * .14, 0, 0, 0, a)]); }
  p.push([cyl(.075, .075, .15, 14), '#8a4f26', M4(0, 0, 0, Math.PI / 2)], [cyl(.045, .045, .19, 12), '#3a3346', M4(0, 0, 0, Math.PI / 2)]);
  return merge(p);
})();
const ENGINE = merge([[cyl(.16, .16, .62, 12), PAL.steel, M4(-.1, 0, 0, 0, 0, Math.PI / 2)], [cyl(.165, .165, .12, 12), PAL.crimson, M4(.02, 0, 0, 0, 0, Math.PI / 2)],
  [cone(.16, .24, 12), PAL.crimson, M4(.32, 0, 0, 0, 0, -Math.PI / 2)], [cyl(.12, .19, .2, 12), '#3b2b3c', M4(-.5, 0, 0, 0, 0, -Math.PI / 2)]]);
// Two blues that nothing else on the cart uses, taking turns so the blocks are easy to count.
const BLOCKS = ['#2c3192', '#5468ee'].map(c => merge([[box(.5, .29, .32), c], [box(.52, .04, .34), '#fff8e8', M4(0, -.135, 0)], [box(.16, .08, .1), '#1b1330', M4(0, .18, 0)]]));
const ENGINE_AT = [[.76, .33], [.76, -.33], [1.14, .33], [1.14, -.33], [1.5, 0]];
const BLOCK_AT = i => { const layer = Math.floor(i / 6), k = i % 6; return [-.12 + (k % 3) * .53, .73 + layer * .32, k < 3 ? .3 : -.3]; };

window.createRail = function (canvas, hooks) {
  let renderer;
  try { renderer = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); } catch (e) { return null; }
  renderer.outputColorSpace = T.LinearSRGBColorSpace;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFShadowMap; renderer.autoClear = false;
  const scene = new T.Scene(), camera = new T.PerspectiveCamera(36, 1, .3, 900);
  const sunL = new T.DirectionalLight('#fff', 1);
  sunL.position.copy(LIGHT).multiplyScalar(40); sunL.castShadow = true; sunL.shadow.mapSize.set(1024, 1024); sunL.shadow.bias = -.0006; sunL.shadow.normalBias = .03;
  Object.assign(sunL.shadow.camera, { left: -9, right: 9, top: 6, bottom: -6, near: 10, far: 70 }); scene.add(sunL, sunL.target);

  /* ---- sky ---- */
  const sky = new T.Mesh(new T.SphereGeometry(500, 40, 24), new T.ShaderMaterial({ uniforms: Sky, side: T.BackSide, depthWrite: false,
    vertexShader: `varying vec3 d; void main(){ d=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader: `uniform vec3 top,mid,hor,sun,sunDir; uniform float stars; varying vec3 d;
      float h(vec3 p){ return fract(sin(dot(p,vec3(12.9,78.2,37.7)))*43758.5); }
      void main(){ vec3 n=normalize(d); float y=n.y; vec3 c=mix(hor,mid,smoothstep(-.02,.2,y)); c=mix(c,top,smoothstep(.16,.75,y));
        float s=dot(n,sunDir); c=mix(c,mix(c,sun,.25),step(.945,s)); c=mix(c,mix(c,sun,.4),step(.975,s)); c=mix(c,sun,smoothstep(.9915,.9919,s));
        float az=atan(n.x,-n.z), st=sin(az*7.+1.)*.5+sin(az*13.)*.3+sin(az*23.+2.)*.2;
        float band=abs(y-.17-.03*sin(az*3.))-.018*(st+.15); c=mix(c,mix(c,vec3(1.),.35),step(band,0.)*(1.-stars*.75));
        if(stars>.01){ vec3 g=floor(n*95.); float r=h(g); vec3 f=fract(n*95.)-.5; c+=step(.985,r)*step(length(f),.2)*stars*smoothstep(.0,.2,y); }
        gl_FragColor=vec4(c,1.); }` }));
  sky.frustumCulled = false; sky.renderOrder = -10; scene.add(sky);
  function theme(name) { const th = THEMES[name]; [['top', Sky.top], ['mid', Sky.mid], ['hor', Sky.hor], ['sun', Sky.sun], ['lit', G.uLit], ['shade', G.uShade], ['cl', Cloud.lit], ['cs', Cloud.shade], ['fog', G.uFog]].forEach(([k, u]) => u.value.set(th[k]));
    Sky.stars.value = th.stars; moteMat.color.set(th.mote); }

  /* ---- things that repeat along the rail. Each one is moved to its copy nearest the cart. ---- */
  const passing = [];                                      // { o, x, L, k } with k < 1 for scenery that is far away
  const pass = (o, x, L) => { scene.add(o); passing.push({ o, x, L }); return o; };
  const wrap = (x, L) => x - L * Math.floor(x / L + .5);
  {
    const rng = seeded(77), L = 150, n = 190, geo = new T.IcosahedronGeometry(1, 2), mat = toon({ cloud: true }), ms = [];
    geo.attributes.normal.array.set(geo.attributes.position.array);
    while (ms.length < n) { const far = rng(), z = 14 - far * 150, cx = rng() * L - L / 2, big = 2.6 + far * 8 + rng() * 2;
      for (let k = 0; k < 6 && ms.length < n; k++) { const s = big * (k ? .45 + rng() * .4 : 1), b = rng() * TAU;
        ms.push(M4(cx + (k ? Math.cos(b) * big * 1.15 : 0), -13 + (k ? rng() * .4 : .3) * big, z + (k ? Math.sin(b) * big : 0), 0, 0, 0, s * 1.15, s * .8, s)); } }
    for (const c of [-1, 0, 1]) { const m = new T.InstancedMesh(geo, mat, n); ms.forEach((q, i) => m.setMatrixAt(i, q)); m.frustumCulled = false; pass(m, c * L, L * 3); }
    const floor = new T.Mesh(new T.CircleGeometry(420, 40), new T.MeshBasicMaterial()); floor.material.color = Cloud.shade.value; floor.rotation.x = -Math.PI / 2; floor.position.y = -13.4;
    floor.material.onBeforeCompile = s => { s.uniforms.uFog = G.uFog; s.fragmentShader = 'uniform vec3 uFog;' + s.fragmentShader.replace('#include <opaque_fragment>', 'outgoingLight=mix(diffuseColor.rgb,uFog,clamp(gl_FragCoord.z/gl_FragCoord.w/170.,0.,1.));\n#include <opaque_fragment>'); };
    scene.add(floor);
  }
  function tree(p, x, y, z, s, rng, tint) { p.push([cyl(.1, .2, 1.4, 7), '#7a4a42', M4(x, y + .6 * s, z, .1, 0, .12, s)]);
    for (let i = 0; i < 6; i++) { const a = i / 6 * TAU, r = i ? .62 : 0; p.push([ball(.6, 1), i % 3 ? tint : '#ffd3dc', M4(x + Math.cos(a) * r * s, y + (1.55 + rng() * .5) * s, z + Math.sin(a) * r * s, 0, 0, 0, s * (.8 + rng() * .4))]); } }
  function torii(p, x, y, z, s, ry = 0) { const m = (a, b, c) => new T.Matrix4().multiplyMatrices(M4(x, y, z, 0, ry, 0, s), M4(a, b, c)), r = '#e8453c';
    for (const k of [-1, 1]) p.push([cyl(.13, .16, 3, 9), r, m(k, 1.5, 0)], [cyl(.2, .22, .3, 9), '#3b2b3c', m(k, .12, 0)]);
    p.push([box(2.7, .2, .22), r, m(0, 2.35, 0)], [box(3.3, .2, .34), r, m(0, 2.98, 0)], [box(3.6, .14, .46), '#3b2b3c', m(0, 3.15, 0)], [box(.3, .5, .12), PAL.gold, m(0, 2.66, .03)]); }
  function pagoda(p, x, y, z, s) { for (let i = 0; i < 3; i++) { const w = 1.5 - i * .32, h = y + i * 1.15 * s;
    p.push([box(w, .8, w), '#fff0dc', M4(x, h + .4 * s, z, 0, 0, 0, s)], [box(w * .3, .55, w * 1.02), '#8a3b46', M4(x, h + .3 * s, z, 0, 0, 0, s)], [new T.ConeGeometry(w * 1.12, .62, 4, 1), i % 2 ? '#d9423e' : '#e8503f', M4(x, h + 1.06 * s, z, 0, Math.PI / 4, 0, s), true]); }
    p.push([cone(.08, 1, 6), PAL.gold, M4(x, y + 4.2 * s, z, 0, 0, 0, s)]); }
  const isleMat = toon({ vc: true });
  function island(seed, x, y, z, R, deco, L = 300) { const rng = seeded(seed), p = [];
    p.push([chunk([[0, .93, .04], [-.14 * R, 1.02, .08], [-.2 * R, .82, .15], [-.6 * R, .6, .3], [-1.1 * R, .3, .35], [-1.6 * R, .03, .2]], 14, () => R, rng, k => k < 1 ? PAL.grass : k % 2 ? PAL.rock : PAL.rock2), null]);
    deco(p, rng); const m = new T.Mesh(merge(p), isleMat); m.position.set(x, y, z); m.frustumCulled = false; return pass(m, x, L); }
  const P1 = '#ff9fb8', P2 = '#ffb0c2';
  island(11, 6, -4.5, -20, 4.4, (p, r) => { tree(p, 1.6, 0, 1, 1.3, r, P2); tree(p, -1.7, 0, -.6, 1.7, r, P1); tree(p, 0, 0, -2.2, 1.2, r, P2); }, 150);
  island(23, 44, -5, -27, 5.4, (p, r) => { pagoda(p, -.4, 0, -.8, 1.45); tree(p, 2.8, 0, 1, 1.3, r, P1); tree(p, -3, 0, 1.4, 1.1, r, P2); }, 150);
  island(5, 82, -6, -36, 6.5, (p, r) => { for (let i = 0; i < 5; i++) tree(p, r() * 8 - 4, 0, r() * 7 - 3.5, 1.3 + r(), r, P1); torii(p, 0, 0, 4, 1.4); }, 150);
  island(52, 24, -6.5, -10, 2.2, (p, r) => tree(p, 0, 0, 0, 1.2, r, P1), 150);
  island(61, 112, -5.6, -13, 2.6, (p, r) => { tree(p, -.6, 0, .2, 1.1, r, P2); torii(p, .8, 0, .6, .5, -.5); }, 150);
  island(31, 20, 1, -70, 9, (p, r) => { pagoda(p, 0, 0, 0, 2.4); for (let i = 0; i < 4; i++) tree(p, r() * 10 - 5, 0, 3 + r() * 3, 1.6, r, P2); });
  island(44, 150, 3, -78, 10, (p, r) => { for (let i = 0; i < 6; i++) tree(p, r() * 11 - 5, 0, r() * 9 - 4, 2, r, P1); torii(p, 0, 0, 6, 2); });
  island(71, 230, -2, -58, 7, (p, r) => { pagoda(p, 1, 0, 0, 1.7); tree(p, -3, 0, 1, 2, r, P1); });

  /* ---- the rail: a tie every 1 m, a post every 10 m ---- */
  const LANE = .66, railMat = toon({ vc: true }), RAIL_L = 10, RAIL_N = 16;
  {
    const p = [[box(RAIL_L, .1, .1), PAL.steel, M4(0, -.05, LANE)], [box(RAIL_L, .1, .1), PAL.steel, M4(0, -.05, -LANE)], [box(RAIL_L, .16, .5), '#8a5a50', M4(0, -.36, 0)]];
    for (let i = 0; i < 10; i++) p.push([box(.24, .12, 1.5), i ? PAL.sand2 : PAL.crimson, M4(i - 5, -.17, 0)]);
    p.push([cyl(.05, .05, 1.25, 6), PAL.grip, M4(-5, .3, -1.05)], [cyl(.3, .06, 1.2, 6), PAL.rock2, M4(-5, -.95, 0)]);
    const g = merge(p);
    for (let i = 0; i < RAIL_N; i++) { const m = new T.Mesh(g, railMat); m.receiveShadow = true; m.frustumCulled = false; pass(m, i * RAIL_L + 5, RAIL_L * RAIL_N); }
  }

  /* ---- text ---- */
  const texts = new Map();
  function textTex(str, bg, fg) {
    const key = str + bg + fg; if (texts.has(key)) { const t = texts.get(key); texts.delete(key); texts.set(key, t); return t; }
    const c = document.createElement('canvas'), x = c.getContext('2d'), font = '900 60px "Zen Kaku Gothic New", system-ui, sans-serif'; x.font = font;
    const w = Math.ceil(x.measureText(str).width) + 40; c.width = w; c.height = 84; x.font = font; x.fillStyle = bg; x.beginPath(); if (x.roundRect) x.roundRect(0, 0, w, 84, 16); else x.rect(0, 0, w, 84); x.fill();
    x.fillStyle = fg; x.textBaseline = 'middle'; x.textAlign = 'center'; x.fillText(str, w / 2, 45);
    const t = { map: new T.CanvasTexture(c), a: w / 84 }; t.map.minFilter = T.LinearFilter; texts.set(key, t);
    if (texts.size > 70) { const [k, old] = texts.entries().next().value; texts.delete(k); old.map.dispose(); }
    return t;
  }
  function sprite(h, front) { const s = new T.Sprite(new T.SpriteMaterial({ transparent: true, depthTest: !front, depthWrite: false })); s.renderOrder = front ? 20 : 4; s.userData.h = h; s.visible = false; scene.add(s); return s; }
  function say(s, str, bg = '#1b1330', fg = '#fff8e8') { if (!str) { s.visible = false; return; } const t = textTex(str, bg, fg); if (s.material.map !== t.map) { if (!s.material.map) s.material.needsUpdate = true; s.material.map = t.map; } s.scale.set(s.userData.h * t.a, s.userData.h, 1); s.visible = true; }
  const posts = Array.from({ length: 9 }, () => sprite(.52)), flags = Array.from({ length: 14 }, () => { const m = new T.Mesh(FLAG, isleMat); m.visible = false; scene.add(m); return { m, s: sprite(.42) }; });

  /* ---- the cart ---- */
  const cart = new T.Group(), cartMat = toon({ vc: true }); scene.add(cart);
  const deck = new T.Group(); deck.position.y = LIFT; cart.add(deck);
  const mesh = (g, m = cartMat, to = deck) => { const o = new T.Mesh(g, m); o.castShadow = o.receiveShadow = true; to.add(o); return o; };
  for (const x of [-.75, .75]) mesh(cyl(.035, .035, LANE * 2, 8), toon({ color: '#6d3f20' }), cart).rotateX(Math.PI / 2).position.set(x, WHEEL_R, 0);
  mesh(CART); const wheels = [[-.75, LANE], [.75, LANE], [-.75, -LANE], [.75, -LANE]].map(([x, z]) => { const w = mesh(WHEEL, cartMat, cart); w.position.set(x, WHEEL_R, z); return w; });
  const engines = ENGINE_AT.map(([y, z]) => { const e = mesh(ENGINE); e.position.set(-.86, y, z); return e; });
  const tagG = new T.PlaneGeometry(.38, .19), tagMat = new T.MeshBasicMaterial({ transparent: true });
  const blocks = Array.from({ length: 9 }, (_, i) => { const b = mesh(BLOCKS[(i + Math.floor(i / 3)) % 2]), p = BLOCK_AT(i); b.position.set(...p);
    const l = new T.Mesh(tagG, tagMat); l.position.set(0, .02, .165); l.visible = false; b.add(l); return b; });
  document.fonts.load('900 60px "Zen Kaku Gothic New"').catch(() => 0).then(() => { tagMat.map = textTex('1 kg', '#fff8e8', '#1b1330').map; tagMat.needsUpdate = true; blocks.forEach(b => { b.children[0].visible = true; }); });
  // One flame per engine: a tube whose color runs from a white core to a red edge, so it reads as layers from any side.
  const flameG = new T.CylinderGeometry(1, 1, 1, 18, 26, true), flames = ENGINE_AT.map(([y, z], i) => {
    const f = new T.Mesh(flameG, new T.ShaderMaterial({ uniforms: { uTime: G.uTime, uSeed: { value: i * 2.4 }, uLive: { value: CALM ? 0 : 1 } }, vertexShader: FLAME_V, fragmentShader: FLAME_F, side: T.DoubleSide }));
    f.position.set(-1.42, y, z); f.frustumCulled = false; deck.add(f); return f; });
  const sparkN = 40, sparks = new T.InstancedMesh(box(.13, .035, .035), new T.MeshBasicMaterial({ color: '#ffb52e' }), sparkN), sparkAt = seeded(41), sparkR = Array.from({ length: sparkN }, () => [sparkAt(), sparkAt(), sparkAt()]);
  sparks.frustumCulled = false; deck.add(sparks);
  function drawSparks(n) { sparks.visible = n > 0 && !CALM; if (!sparks.visible) return;
    sparkR.forEach(([a, b, c], i) => { const q = (time * (1.3 + b * .9) + a) % 1, [y, z] = ENGINE_AT[i % n], out = .06 + q * .55;
      sparks.setMatrixAt(i, M4(-1.5 - q * (2.2 + c * 1.6), y + (b - .5) * 2 * out - q * q * .25, z + (c - .5) * 2 * out, 0, 0, (b - .5) * q, i < n * 8 ? 1 - q * q : 0)); });
    sparks.instanceMatrix.needsUpdate = true; }
  const cover = mesh(merge([[box(.95, 1.25, 1.2), '#5a3f7a'], [box(1, .1, 1.26), PAL.gold, M4(0, .6, 0)]])); cover.position.set(-1, 1.1, 0);
  const plate = sprite(.4, true);
  function arrow(color) { const mt = new T.MeshBasicMaterial({ color, depthTest: false, transparent: true }), g = new T.Group(), a = new T.Mesh(box(1, .2, .2), mt), b = new T.Mesh(cone(.27, .5, 10).rotateZ(-Math.PI / 2), mt); a.renderOrder = b.renderOrder = 15; g.add(a, b); scene.add(g); return { g, a, b, s: sprite(.46, true), color }; }
  const aF = arrow('#d0142c'), aV = arrow('#067f77');
  function point(o, len, y, str) { const L = Math.abs(len), d = Math.sign(len), on = L > .02; o.g.visible = on; if (!on) { say(o.s, ''); return; }
    const head = Math.min(.5, L); o.a.scale.x = Math.max(.001, L - head); o.a.position.x = d * (L - head) / 2; o.b.position.x = d * (L - head / 2); o.b.scale.set(head / .5, 1, 1); o.b.rotation.y = d < 0 ? Math.PI : 0;
    o.g.position.set(0, y, 0); say(o.s, str, o.color, '#ffffff'); o.s.position.set(-d * (o.s.scale.x / 2 + .15), y, 0); }

  /* ---- smoke: worked out from the run, so it is left behind where the cart really was ---- */
  const smokeN = 90, smokeG = new T.IcosahedronGeometry(1, 2); smokeG.attributes.normal.array.set(smokeG.attributes.position.array);
  const smoke = new T.InstancedMesh(smokeG, toon({ cloud: true }), smokeN); smoke.frustumCulled = false; scene.add(smoke);
  const none = M4(0, -99, 0, 0, 0, 0, 0);
  function drawSmoke(a, now) { let i = 0; const gap = .045, last = Math.floor(Math.min(a.t, a.run.tb) / gap);
    if (a.t > 0) for (let k = last; k > 0 && i < smokeN; k--) { const te = k * gap, age = a.t - te; if (age > 1.5) break; const s = a.run.at(te); if (s.F < .5) continue;
      const h = Math.sin(k * 91.7) * 43758.5, r = h - Math.floor(h), r2 = (r * 97) % 1, q = age / 1.5, size = (.14 + .3 * q) * (1 - q ** 3) * (.7 + r * .6);
      smoke.setMatrixAt(i++, M4(s.x - now.x - 1.7 - age * 2.4, .75 + (r2 - .4) * .6 + age * .35, (r - .5) * 1.1, r * 6, r2 * 6, 0, size)); }
    for (; i < smokeN; i++) smoke.setMatrixAt(i, none); smoke.instanceMatrix.needsUpdate = true; }

  /* ---- the gate ---- */
  const gate = new T.Group(); { const p = []; torii(p, 0, -.2, 0, 1.45, Math.PI / 2); gate.add(new T.Mesh(merge(p), isleMat)); scene.add(gate); }
  const doorMat = new T.MeshBasicMaterial({ color: '#ff5c6e', transparent: true, opacity: .72, side: T.DoubleSide, depthWrite: false }), door = new T.Mesh(new T.PlaneGeometry(2.4, 3.1).rotateY(Math.PI / 2), doorMat); door.position.y = 1.45; gate.add(door);
  const gateSign = sprite(.7, true);

  /* ---- petals ---- */
  const moteMat = new T.MeshBasicMaterial({ side: T.DoubleSide }), motes = new T.InstancedMesh(new T.PlaneGeometry(.16, .11), moteMat, 110), mr = seeded(9), ms = Array.from({ length: 110 }, () => [mr(), mr(), mr(), mr()]); motes.frustumCulled = false; scene.add(motes);
  function drawMotes(now, time) { ms.forEach((s, i) => { const t = time * (.35 + s[3] * .35);
    motes.setMatrixAt(i, M4(wrap(s[0] * 34 + t * 1.5 - now.x, 34), ((s[1] * 12 - t * .45) % 12 + 12) % 12 - 4, s[2] * 20 - 15, t * 3 + s[0] * 9, t * 2 + s[2] * 9, 0, .7 + s[3] * .8)); }); motes.instanceMatrix.needsUpdate = true; }

  /* ---- the dragon (playful steered-head flight + sampled wake trail) ---- */
  const ROAM_KINDS = ['loop', 'corkscrew', 'slalom', 'peek', 'figure8'];
  function makeWaypoints(kind) {
    const jx = (Math.random() - 0.5) * 6;
    const jy = (Math.random() - 0.5) * 1.8;
    const side = Math.random() < 0.5 ? 1 : -1;
    if (kind === 'loop') {
      // Swoops in low, rockets up through a joyful vertical loop-de-loop, dives out fast
      return [
        [-22 * side, 6.2, -20], [-6 * side, 5.2, -14], [4 * side, 6.8, -14],
        [8 * side, 11.8, -16], [1 * side, 15.6 + jy, -18], [-7 * side, 12.2, -18],
        [-3 * side, 6.0, -14.5], [18 * side, 8.2, -22]
      ];
    }
    if (kind === 'corkscrew') {
      // Playful 3D spiral weaving across the midground sky
      return [
        [-26 * side, 8.2, -24], [-18 * side, 12.4 + jy, -18], [-10 * side, 6.2, -15],
        [-2 * side, 13.0 + jy, -19], [6 * side, 5.8, -14.5], [14 * side, 12.6 + jy, -19],
        [24 * side, 7.6, -24]
      ];
    }
    if (kind === 'slalom') {
      // Energetic S-curve darting left/right with lively climbs and dips
      return [
        [-28 * side, 10.2, -26], [-14 * side, 5.4, -14], [-4 * side + jx * 0.4, 11.4 + jy, -17],
        [6 * side, 5.6, -13.5], [16 * side, 12.4 + jy, -19], [28 * side, 7.4, -24],
        [10 * side, 11.2, -32], [-12 * side, 9.6, -32]
      ];
    }
    if (kind === 'peek') {
      // Swoops in close behind the rail to inspect the cart, then shoots skyward
      return [
        [-22 * side, 11.8, -28], [-10 * side, 6.4, -14], [-2 + jx * 0.4, 4.9, -10.8],
        [5 * side, 5.4, -11.2], [11 * side, 10.8, -14.5], [4 * side, 15.2 + jy, -20],
        [-14 * side, 11.6, -26]
      ];
    }
    // figure8: snappy, expressive figure-8 with bold vertical swoops
    return [
      [0 + jx * 0.5, 9.4, -26], [-20 * side, 5.2, -15], [-26 * side, 11.8 + jy, -16],
      [-10 * side, 13.8, -21], [0, 7.2, -22], [16 * side, 5.0, -14.5],
      [26 * side, 12.2 + jy, -16], [10 * side, 13.4, -22]
    ];
  }
  function createRoamer() {
    const startKind = ROAM_KINDS[Math.floor(Math.random() * ROAM_KINDS.length)];
    const wps = makeWaypoints(startKind);
    const pos = new V3(...wps[0]);
    const dir = new V3(...wps[1]).sub(pos).normalize();
    const trail = [{ s: 0, x: pos.x, y: pos.y, z: pos.z }];
    const desire = new V3(), goal = new V3();
    const state = {
      pos, dir, headS: 0, trail, kind: startKind, wps, wpIdx: 1,
      step(dt, baseSpeed) {
        let left = Math.max(0, dt);
        while (left > 0) {
          const h = Math.min(0.05, left); left -= h;
          const wp = state.wps[state.wpIdx];
          goal.set(wp[0], wp[1], wp[2]);
          desire.subVectors(goal, pos);
          const dist = desire.length();
          if (dist < 4.2) {
            state.wpIdx++;
            if (state.wpIdx >= state.wps.length) {
              const others = ROAM_KINDS.filter(k => k !== state.kind);
              state.kind = others[Math.floor(Math.random() * others.length)];
              state.wps = makeWaypoints(state.kind);
              state.wpIdx = 0;
            }
          }
          if (dist > 1e-4) {
            desire.divideScalar(dist);
            const alpha = clamp((CALM ? 0.65 : 2.65) * h, 0, 1);
            dir.lerp(desire, alpha).normalize();
          }
          // Dive faster, climb slower for natural playful swoops
          const dynSpeed = CALM ? baseSpeed : clamp(baseSpeed * (1 - dir.y * 0.42), 7.5, 22);
          const ds = dynSpeed * h;
          pos.addScaledVector(dir, ds);
          if (pos.z > -10.5) pos.z = lerp(pos.z, -10.5, clamp(5 * h));
          if (pos.y < 4.2) pos.y = lerp(pos.y, 4.2, clamp(5 * h));
          state.headS += ds;
          const last = trail[trail.length - 1];
          if (state.headS - last.s >= 0.4) {
            trail.push({ s: state.headS, x: pos.x, y: pos.y, z: pos.z });
          }
          while (trail.length > 2 && trail[1].s < state.headS - 36) trail.shift();
        }
      },
      sample(q, out, tNow, ampY, ampX) {
        if (q >= state.headS) {
          out.copy(pos).addScaledVector(dir, q - state.headS);
          return;
        }
        const n = trail.length;
        if (q <= trail[0].s) {
          out.set(trail[0].x, trail[0].y, trail[0].z);
        } else {
          let lo = 0, hi = n - 1;
          while (hi - lo > 1) {
            const mid = (lo + hi) >> 1;
            if (trail[mid].s <= q) lo = mid; else hi = mid;
          }
          const a = trail[lo], b = trail[hi];
          const u = b.s > a.s ? (q - a.s) / (b.s - a.s) : 0;
          out.set(lerp(a.x, b.x, u), lerp(a.y, b.y, u), lerp(a.z, b.z, u));
        }
        const fade = smooth(0, 3.0, state.headS - q);
        out.y += Math.sin(q * 0.34 - tNow * 2.6) * ampY * fade;
        out.x += Math.cos(q * 0.28 - tNow * 2.1) * ampX * fade;
      }
    };
    for (let i = 0; i < 90; i++) state.step(0.05, 12.8);
    return state;
  }
  let dragon = null, joy = 0;
  const roamer = createRoamer();
  const flyer = () => { if (!dragon) { dragon = new Dragon({ R: .55, L: 25, segs: 90, rad: 12, limbs: true }); scene.add(dragon.group); } return dragon; };
  function drawDragon(time, dt = 0) {
    const d = flyer(); d.group.visible = true;
    if (S.title) {
      d.h = 0;
      const x0 = 2.6 + Math.sin(time * .35) * .8;
      d.update((q, out) => out.set(x0 + q, 3.7 + Math.sin(q * .42 + time * 1.7) * 1.1 + q * -.03, -7 + Math.cos(q * .31 + time * 1.2) * 1.3));
      return;
    }
    const baseSpeed = CALM ? 2.5 : 12.8;
    const boost = joy > 0 ? lerp(0, 7.5, Math.min(1, joy / 2)) : 0;
    roamer.step(dt, baseSpeed + boost);
    const ampY = joy > 0 ? 1.35 : 0.85;
    const ampX = joy > 0 ? 0.90 : 0.55;
    d.h = roamer.headS;
    d.update((q, out) => roamer.sample(q, out, time, ampY, ampX));
  }

  /* ---- drawing ---- */
  const S = { actors: [], title: false, visible: true, inset: { l: 0, r: 0, t: 0, b: 0 } };
  let time = 0, quality = 1, slow = 0, frames = 0, tier = 0, W = 1, H = 1, zoom = 0;
  function pose(a) {
    const now = a.run ? a.run.at(a.t) : { x: a.x || 0, v: a.v || 0, F: 0 };
    for (const p of passing) p.o.position.x = wrap(p.x - now.x, p.L);
    const near10 = Math.round(now.x / 10); posts.forEach((s, i) => { const n = (near10 + i - 4) * 10; s.position.set(n - now.x, 1.15, -1.05); if (S.title) s.visible = false; else say(s, `${String(n).replace('-', '−')} m`, '#fff8e8', '#1b1330'); });
    const shown = a.run ? Math.floor(a.t + 1e-6) : -1, from = Math.max(0, shown - flags.length + 1);
    flags.forEach((f, i) => { const k = from + i, on = k <= shown && !a.idle; f.m.visible = on; if (!on) { f.s.visible = false; return; } const x = a.run.at(k).x - now.x; f.m.position.set(x, 0, 1.02); f.s.position.set(x, -.62, 1.05); say(f.s, `${k} s`, '#ffc23d', '#1b1330'); });
    wheels.forEach(w => { w.rotation.z = -now.x / WHEEL_R; });
    engines.forEach((e, i) => { e.visible = i < a.engines; }); blocks.forEach((b, i) => { b.visible = i < a.m - 1; });
    const each = a.engines ? now.F / a.engines : 0; cover.visible = !!a.covered;
    const lit = each > .05 && !a.idle, q = Math.sqrt(each / 5);
    flames.forEach((f, i) => { f.visible = lit && i < a.engines; if (f.visible) f.scale.set(2.3 * q, .2 * q, .2 * q); }); drawSparks(lit ? a.engines : 0);
    say(plate, S.title ? '' : a.covered || a.hideMass ? '' : `${a.m} kg`); plate.position.set(0, .42 + LIFT, .75);
    if (S.title) { point(aF, 0); point(aV, 0); } else { point(aF, a.idle ? 0 : now.F * .13, 2.75, 'net force'); point(aV, clamp(now.v * .11, -7, 7), 3.35, 'velocity'); }
    gate.visible = !!a.gate; if (a.gate) { gate.position.x = a.gate.x - now.x; door.visible = a.gate.state !== 'open'; doorMat.opacity = a.gate.state === 'shut' ? .9 : .62 + .1 * Math.sin(time * 5); say(gateSign, a.gate.label, a.gate.state === 'open' ? '#ffc23d' : '#1b1330', a.gate.state === 'open' ? '#1b1330' : '#fff8e8'); gateSign.position.set(gate.position.x, 5.15, 0); } else gateSign.visible = false;
    drawMotes(now, time); if (a.run && !a.idle) drawSmoke(a, now); else if (smoke.visible) drawSmoke({ t: 0, run: { tb: 0 } }, now);
  }
  function view(a, y, h, dt = 0) {                                 // one camera, or two stacked for the side-by-side race
    const { l, r, t, b } = S.inset, split = S.actors.length > 1, freeW = W - l - r, freeH = split ? h - (y ? t : b) : h - t - b;
    const need = S.title ? 9 : split ? 11 : 13.5, tall = S.title ? 7 : split ? 5.6 : 6.9, f = Math.tan(camera.fov * Math.PI / 360);
    let D = Math.max(tall / (2 * f) * h / freeH, need / (2 * f * (W / h)) * W / freeW);
    const v = a.run ? Math.abs(a.run.at(a.t).v) : 0; zoom += ((CALM ? 0 : Math.min(1, v / 40)) - zoom) * (1 - Math.exp(-2.4 * dt)); D *= 1 + zoom * .16;
    const az = S.title ? .5 : -.1, el = S.title ? .1 : .17, cy = S.title ? 1.4 : split ? 1.45 : 1.95;
    camera.aspect = W / h; camera.position.set(Math.sin(az) * Math.cos(el) * D, cy + Math.sin(el) * D, Math.cos(az) * Math.cos(el) * D); camera.lookAt(0, cy, 0);
    const sx = (r - l) / 2, sy = split ? (y ? -t / 2 : b / 2) : (b - t) / 2; camera.setViewOffset(W, h, sx, sy, W, h); camera.updateProjectionMatrix();
    sky.position.copy(camera.position); renderer.setViewport(0, y, W, h); renderer.setScissor(0, y, W, h); renderer.setScissorTest(split); renderer.render(scene, camera);
  }
  function draw(dt) {
    if (!S.actors.length) return; renderer.clear(); drawDragon(time, dt);
    if (S.actors.length > 1) { const h = H / 2, cut = S.inset.b / 2; S.actors.forEach((a, i) => { pose(a); view(a, i ? 0 : Math.round(h + cut), i ? Math.round(h + cut) : Math.round(h - cut), dt / 2); }); }
    else { pose(S.actors[0]); view(S.actors[0], 0, H, dt); }
  }
  function resize() { W = innerWidth; H = innerHeight; renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2) * quality); renderer.setSize(W, H, false); }
  addEventListener('resize', resize);
  let last = performance.now(), running = true;
  function step(dt) { time += dt; G.uTime.value = time; if (joy > 0) joy = Math.max(0, joy - dt); hooks.frame(dt); if (S.visible) draw(dt); }
  function frame(t) {
    if (!running) return; requestAnimationFrame(frame); const real = (t - last) / 1000; last = t;
    // Slow device: drop resolution first, then shadows. The physics clock is not affected.
    if (S.visible && real < .3 && !document.hidden) { slow += real; if (++frames === 60) { if (slow / 60 > .028 && tier < 3) { tier++; if (tier < 3) { quality = tier === 1 ? .75 : .55; resize(); } else sunL.castShadow = false; } frames = slow = 0; } }
    step(Math.min(.1, real));
  }
  resize(); theme('day'); requestAnimationFrame(frame);
  return { S, theme, cheer() { joy = 4.5; }, calm() { joy = 0; }, stop() { running = false; }, step, info: () => ({ tier, calls: renderer.info.render.calls, tris: renderer.info.render.triangles }) };
};
})();
