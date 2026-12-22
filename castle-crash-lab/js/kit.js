/* Castle Crash Lab — drawing kit: cel-shading materials, geometry helpers, the dragon and the wooden cart wheel.
   Copied from rocket-cart-lab/js/scene.js, which took the shader and dragon from swords-vs-dragons/stage.js. */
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


const WHEEL_R = .34, LIFT = .1;   // LIFT raises everything above the wheels
// A wooden cart wheel: iron tire, rim in six joined pieces, eight tapered spokes and a turned hub with an iron cap.
const WHEEL = (() => {
  const p = [[new T.TorusGeometry(WHEEL_R - .02, .02, 6, 36), '#3a3346', M4(0, 0, 0, 0, 0, 0, 1, 1, 2.6)]];
  for (let i = 0; i < 6; i++) p.push([new T.ExtrudeGeometry(new T.Shape().absarc(0, 0, WHEEL_R - .022, .008, TAU / 6 - .008, false).absarc(0, 0, WHEEL_R - .092, TAU / 6 - .008, .008, true), { depth: .085, bevelEnabled: false, curveSegments: 7 }), i % 2 ? '#b0703a' : '#9a5c2c', M4(0, 0, -.0425, 0, 0, i / 6 * TAU)]);
  for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; p.push([cyl(.017, .027, WHEEL_R - .1, 7), '#dca25f', M4(-Math.sin(a) * .14, Math.cos(a) * .14, 0, 0, 0, a)]); }
  p.push([cyl(.075, .075, .15, 14), '#8a4f26', M4(0, 0, 0, Math.PI / 2)], [cyl(.045, .045, .19, 12), '#3a3346', M4(0, 0, 0, Math.PI / 2)]);
  return merge(p);
})();
window.Kit = { T, V3, TAU, clamp, lerp, smooth, seeded, CALM, PAL, THEMES, LIGHT, G, Cloud, Sky, toon, M4, merge, box, ball, cone, cyl, chunk, taper, HEAD, Dragon, WHEEL, WHEEL_R, LIFT };
})();
