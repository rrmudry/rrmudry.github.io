/* Castle Crash Lab — the 3D castle yard, cel shaded on Three.js r160.
   The scene never does physics. It draws each cart at the position and force that CC.makeCrash() gives for time t, with
   1 unit = 1 meter, so the ties under the rail (1 m apart) and the crushed length of the barrier can be trusted. */
(function () {
'use strict';
if (!window.THREE || !window.Kit) return;
const { T, V3, TAU, clamp, lerp, smooth, seeded, CALM, PAL, THEMES, LIGHT, G, Cloud, Sky, toon, M4, merge, box, ball, cone, cyl, chunk, Dragon, WHEEL, WHEEL_R, LIFT } = window.Kit;
const WALL = 4, NOSE = 1.75, WAIT = -5.3, WOOD = '#a8662f', WOOD2 = '#8a4f26', IRON = '#3a3346', STONE = '#cfc3bd', STONE2 = '#b7a7a6', DARK = '#7d6c78';

/* ---------- Models ---------- */
const CART = merge([[box(2.3, .2, 1.1), WOOD, M4(0, .42, 0)], [box(2.36, .07, 1.16), PAL.gold, M4(0, .54, 0)], [box(2.1, .12, .8), PAL.grip, M4(0, .28, 0)],
  [box(.1, .42, 1.1), WOOD2, M4(-1.12, .74, 0)], [box(.3, .5, .5), IRON, M4(1.1, .52, 0)]]);
// The ram: a log with an iron cap. It splinters shorter when it meets stone.
const RAM = merge([[cyl(.15, .15, 1, 12), WOOD, M4(.5, 0, 0, 0, 0, Math.PI / 2)], ...[.2, .6].map(x => [cyl(.165, .165, .08, 12), PAL.gold, M4(x, 0, 0, 0, 0, Math.PI / 2)])]);
const CAP = merge([[cyl(.21, .21, .16, 12), IRON, M4(-.08, 0, 0, 0, 0, Math.PI / 2)]]);
const BLOCKS = ['#2c3192', '#5468ee'].map(c => merge([[box(.5, .29, .42), c], [box(.52, .04, .44), '#fff8e8', M4(0, -.135, 0)], [box(.16, .08, .1), '#1b1330', M4(0, .18, 0)]]));
// The kingdom's banner, 1.86 m wide with its middle at x = 0 and its top at y = 0. The dragon is flat shapes in the plane of the
// cloth, like a printed coat of arms, in the flying dragon's own colors. It is drawn on a 200 × 240 grid with y going down, as in SVG.
const BANNER = (() => {
  const p = [], K = .0081, path = d => { const s = new T.ShapePath(), n = d.match(/[MLQCZ]|-?[\d.]+/g); let c = '', i = 0; const xy = () => [(+n[i++] - 113) * K, (18 - n[i++]) * K - .24]; while (i < n.length) { if (/[A-Z]/.test(n[i])) c = n[i++]; if (c === 'M') s.moveTo(...xy()); else if (c === 'L') s.lineTo(...xy()); else if (c === 'Q') s.quadraticCurveTo(...xy(), ...xy()); else if (c === 'C') s.bezierCurveTo(...xy(), ...xy(), ...xy()); } return new T.ShapeGeometry(s.toShapes(false), 10); };
  const print = (z, color, ...ds) => ds.forEach(d => p.push([path(d), color, M4(0, 0, z)])), edge = (w, h, tip) => [[-w, 0], [-w, -h], [0, -tip], [w, -h], [w, 0]].map(q => new T.Vector2(...q));
  p.push([new T.ExtrudeGeometry(new T.Shape(edge(.93, 2.1, 2.62)), { depth: .05, bevelEnabled: false }), PAL.belly]);
  const trim = new T.Shape(edge(.88, 2.07, 2.555)); trim.holes.push(new T.Path(edge(.81, 2.03, 2.47))); p.push([new T.ShapeGeometry(trim), PAL.fin, M4(0, 0, .056)]);
  print(.056, PAL.teal, 'M28 92 Q26 78 40 76 Q50 74 56 80 Q70 78 80 66 Q92 54 112 56 Q134 60 142 80 C160 104 170 140 160 176 Q154 200 138 222 L128 206 L116 228 L104 206 L88 220 C104 196 112 172 106 150 Q102 136 92 130 Q76 135 60 135 Q44 135 36 127 Q33 120 42 119 L84 113 L44 106 Q30 104 28 92 Z');
  print(.056, PAL.fin, 'M147 78 L182 80 L156 98 Z', 'M160 104 L194 112 L166 128 Z', 'M168 134 L198 150 L168 160 Z', 'M167 166 L190 188 L160 190 Z');
  print(.056, PAL.sand2, 'M104 53 Q120 32 160 18 Q146 42 126 57 Z', 'M131 60 Q150 48 180 50 Q160 60 143 73 Z'); print(.056, '#c22f45', 'M42 105 L86 113 L41 120 Z'); print(.062, '#ffffff', 'M40 107 L50 108 L44 120 Z', 'M58 110 L67 111 L62 120 Z');
  print(.062, PAL.fin, 'M108 94 L142 90 L128 103 L146 111 L128 117 L136 131 L108 119 Q116 106 108 94 Z'); print(.062, PAL.belly, 'M110 146 L134 142 L111 151 Z', 'M113 162 L138 158 L113 167 Z', 'M111 178 L137 175 L110 183 Z', 'M105 194 L131 192 L103 199 Z');
  print(.062, '#1b1330', 'M70 84 L100 73 Q100 91 84 92 Q74 91 70 84 Z', 'M34 88 Q38 81 45 84 Q41 90 34 88 Z'); print(.068, PAL.steel, 'M83 82 L92 79 Q92 87 86 88 Q82 87 83 82 Z');
  return merge(p);
})();

// One slice of each barrier, 1 unit thick along x. Slices are squashed one after another as the cart pushes in.
const pile = (n, k, h, make) => { const p = []; for (let i = 0; i < n; i++) for (let j = 0; j < k; j++) p.push(...make((i - (n - 1) / 2) * (1.9 / n), (j + .5) * h / k, i + j)); return merge(p); };
// A pillow, 1 long (x), .98 wide (z) and .46 thick: a top, a bottom and the piping between them. The sides curve in and leave pointed corners.
const PILLOW = (() => {
  const at = (u, v, up) => new V3(u * .52 * (1 - .15 * (1 - v * v)), up * .23 * ((1 - u ** 4) * (1 - v ** 4)) ** .6, v * .51 * (1 - .13 * (1 - u * u)));
  const face = up => { const g = new T.PlaneGeometry(2, 2, 14, 14), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const q = at(p.getX(i), -up * p.getY(i), up); p.setXYZ(i, q.x, q.y, q.z); } g.computeVertexNormals(); return g; };
  const edge = [], N = 8; for (const [u, v, du, dv] of [[-1, -1, 1, 0], [1, -1, 0, 1], [1, 1, -1, 0], [-1, 1, 0, -1]]) for (let i = 0; i < N; i++) edge.push(at(u + du * 2 * i / N, v + dv * 2 * i / N, 0));
  return [face(1), face(-1), new T.TubeGeometry(new T.CatmullRomCurve3(edge, true), 64, .018, 5, true)];
})();
const PADS = {
  planks: { w: .23, sq: .3, stand: true },
  barrels: { w: .7, sq: .2, stand: true, g: pile(2, 2, 1.7, (z, y) => [[cyl(.38, .38, .8, 12), WOOD, M4(0, y, z, 0, 0, 0, 1.18, 1, 1.05)], [cyl(.45, .45, .34, 12), '#c4854a', M4(0, y, z, 0, 0, 0, 1.08, 1, 1)], ...[-.27, .27].map(q => [cyl(.425, .425, .07, 12), IRON, M4(0, y + q, z, 0, 0, 0, 1.14, 1, 1.02)])]) },
  wool: { w: .75, sq: .2, bits: 'tuft', g: pile(2, 2, 1.7, (z, y) => [[ball(.5, 2), '#efe6e4', M4(0, y, z, 0, 0, 0, 1, .86, .95)], [ball(.2, 1), '#fffaf2', M4(-.12, y + .4, z)], [cyl(.12, .12, .07, 8), '#6f8fc4', M4(-.05, y + .34, z)], [ball(.3, 1), '#fffaf2', M4(-.32, y - .04, z + .2)]]) },
  straw: { w: .8, sq: .2, bits: 'straw', g: pile(2, 3, 1.7, (z, y, i) => [[box(.97, .54, .92), i % 2 ? '#f0c04e' : '#e3ae3d', M4(0, y, z)], ...[-.24, .24].map(x => [box(.05, .56, .94), '#a8662f', M4(x, y, z)])]) },
  feathers: { w: .8, sq: .2, bits: 'feather', flip: true, g: pile(2, 4, 1.7, (z, y, i) => { const c = [['#ffffff', '#d3c8dc'], ['#ffc9d6', '#e88fa6'], ['#bfe6f5', '#86bdd6']][(i * 2) % 3], m = M4((i % 2) * .02, y, z, 0, (i % 3 - 1) * .05); return [[PILLOW[0], c[0], m], [PILLOW[1], c[0], m], [PILLOW[2], c[1], m]]; }) }
};
const wallOf = (depth, kind) => depth / (1 - PADS[kind].sq);   // a pad can crush down to a fifth of its thickness (planks: about a third)

window.createYard = function (canvas, hooks) {
  let renderer;
  try { renderer = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); } catch (e) { return null; }
  renderer.outputColorSpace = T.LinearSRGBColorSpace;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFShadowMap; renderer.autoClear = false;
  const scene = new T.Scene(), camera = new T.PerspectiveCamera(36, 1, .3, 900);
  const sunL = new T.DirectionalLight('#fff', 1);
  sunL.position.copy(LIGHT).multiplyScalar(40); sunL.castShadow = true; sunL.shadow.mapSize.set(1024, 1024); sunL.shadow.bias = -.0006; sunL.shadow.normalBias = .03;
  Object.assign(sunL.shadow.camera, { left: -11, right: 11, top: 9, bottom: -7, near: 10, far: 70 }); scene.add(sunL, sunL.target);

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

  /* ---- clouds, islands and the castle: nothing here moves ---- */
  const pass = (o, x) => { o.position.x = x; scene.add(o); return o; }, wrap = (x, L) => x - L * Math.floor(x / L + .5), isleMat = toon({ vc: true });
  {
    const rng = seeded(77), L = 190, n = 230, geo = new T.IcosahedronGeometry(1, 2), ms = [];
    geo.attributes.normal.array.set(geo.attributes.position.array);
    while (ms.length < n) { const far = rng(), z = 10 - far * 150, cx = rng() * L - L / 2, big = 2.6 + far * 8 + rng() * 2;
      for (let k = 0; k < 6 && ms.length < n; k++) { const s = big * (k ? .45 + rng() * .4 : 1), b = rng() * TAU;
        ms.push(M4(cx + (k ? Math.cos(b) * big * 1.15 : 0), -13 + (k ? rng() * .4 : .3) * big, z + (k ? Math.sin(b) * big : 0), 0, 0, 0, s * 1.15, s * .8, s)); } }
    const m = new T.InstancedMesh(geo, toon({ cloud: true }), n); ms.forEach((q, i) => m.setMatrixAt(i, q)); m.frustumCulled = false; scene.add(m);
    const floor = new T.Mesh(new T.CircleGeometry(420, 40), new T.MeshBasicMaterial()); floor.material.color = Cloud.shade.value; floor.rotation.x = -Math.PI / 2; floor.position.y = -13.4;
    floor.material.onBeforeCompile = s => { s.uniforms.uFog = G.uFog; s.fragmentShader = 'uniform vec3 uFog;' + s.fragmentShader.replace('#include <opaque_fragment>', 'outgoingLight=mix(diffuseColor.rgb,uFog,clamp(gl_FragCoord.z/gl_FragCoord.w/170.,0.,1.));\n#include <opaque_fragment>'); };
    scene.add(floor);
  }
  function tree(p, x, y, z, s, rng, tint) { p.push([cyl(.1, .2, 1.4, 7), '#7a4a42', M4(x, y + .6 * s, z, .1, 0, .12, s)]);
    for (let i = 0; i < 6; i++) { const a = i / 6 * TAU, r = i ? .62 : 0; p.push([ball(.6, 1), i % 3 ? tint : '#ffd3dc', M4(x + Math.cos(a) * r * s, y + (1.55 + rng() * .5) * s, z + Math.sin(a) * r * s, 0, 0, 0, s * (.8 + rng() * .4))]); } }
  function pagoda(p, x, y, z, s) { for (let i = 0; i < 3; i++) { const w = 1.5 - i * .32, h = y + i * 1.15 * s;
    p.push([box(w, .8, w), '#fff0dc', M4(x, h + .4 * s, z, 0, 0, 0, s)], [box(w * .3, .55, w * 1.02), '#8a3b46', M4(x, h + .3 * s, z, 0, 0, 0, s)], [new T.ConeGeometry(w * 1.12, .62, 4, 1), i % 2 ? '#d9423e' : '#e8503f', M4(x, h + 1.06 * s, z, 0, Math.PI / 4, 0, s), true]); }
    p.push([cone(.08, 1, 6), PAL.gold, M4(x, y + 4.2 * s, z, 0, 0, 0, s)]); }
  function island(seed, x, y, z, R, deco) { const rng = seeded(seed), p = [];
    p.push([chunk([[0, .93, .04], [-.14 * R, 1.02, .08], [-.2 * R, .82, .15], [-.6 * R, .6, .3], [-1.1 * R, .3, .35], [-1.6 * R, .03, .2]], 14, () => R, rng, k => k < 1 ? PAL.grass : k % 2 ? PAL.rock : PAL.rock2), null]);
    deco(p, rng); const m = new T.Mesh(merge(p), isleMat); m.position.set(x, y, z); m.receiveShadow = m.castShadow = true; m.frustumCulled = false; return pass(m, x); }
  const P1 = '#ff9fb8', P2 = '#ffb0c2';
  island(11, -13, -3.5, -20, 4.4, (p, r) => { tree(p, 1.6, 0, 1, 1.3, r, P2); tree(p, -1.7, 0, -.6, 1.7, r, P1); tree(p, 0, 0, -2.2, 1.2, r, P2); });
  island(23, -27, -4, -34, 5.4, (p, r) => { pagoda(p, -.4, 0, -.8, 1.45); tree(p, 2.8, 0, 1, 1.3, r, P1); tree(p, -3, 0, 1.4, 1.1, r, P2); });
  island(31, 26, 1, -70, 9, (p, r) => { pagoda(p, 0, 0, 0, 2.4); for (let i = 0; i < 4; i++) tree(p, r() * 10 - 5, 0, 3 + r() * 3, 1.6, r, P2); });
  island(44, -42, 3, -78, 10, (p, r) => { for (let i = 0; i < 6; i++) tree(p, r() * 11 - 5, 0, r() * 9 - 4, 2, r, P1); });
  {                                                         // the castle island, with the wall the cart runs into
    const rng = seeded(8), p = [], blocksOn = (x0, x1, y0, y1, z, c) => { for (let y = y0, r = 0; y < y1; y += .5, r++) for (let x = x0 + (r % 2) * .55; x < x1 - .3; x += 1.7 + rng() * .6) p.push([box(.7, .3, .08), c, M4(x + .4, y + .3, z)]); };
    p.push([chunk([[0, .96, .02], [-.9, 1.01, .05], [-1.5, .86, .12], [-4.5, .6, .25], [-8, .3, .3], [-11, .03, .2]], 18, a => 9.4 + 1.2 * Math.cos(a), rng, k => k < 1 ? PAL.grass : k % 2 ? PAL.rock : PAL.rock2), null, M4(8.6, -.42, -3)]);
    const crown = (x0, x1, z0, z1, y) => { const nx = Math.round((x1 - x0) / .8), nz = Math.round((z1 - z0) / .8);
      for (let i = 0; i <= nx; i++) for (const z of [z0, z1]) p.push([box(.42, .5, .42), STONE, M4(lerp(x0, x1, i / nx), y, z)]); for (let i = 1; i < nz; i++) for (const x of [x0, x1]) p.push([box(.42, .5, .42), STONE, M4(x, y, lerp(z0, z1, i / nz))]); };
    p.push([box(3, 4.3, 5.2), STONE, M4(WALL + 1.5, 1.7, -1.2)], [box(3.3, .3, 5.5), STONE2, M4(WALL + 1.5, 3.75, -1.2)]); crown(WALL + .1, WALL + 2.9, -3.7, 1.3, 4.1); blocksOn(WALL + .1, WALL + 2.9, -.2, 3.2, 1.41, STONE2);
    for (let y = 0, r = 0; y < 3.4; y += .5, r++) for (let z = -3.4 + (r % 2) * .6; z < 1; z += 1.3) p.push([box(.08, .3, .7), STONE2, M4(WALL - .02, y + .05, z)]);
    p.push([box(.12, 1.9, 2.1), DARK, M4(WALL - .02, .72, 0)], [box(.1, 1.7, 1.9), '#9c8d95', M4(WALL - .05, .72, 0)]);                // the slab behind the barrier
    for (const [x, z, h, r] of [[10.4, .2, 6.4, 1.7], [6.2, -6.4, 7.6, 1.9], [12.4, -6.5, 5.6, 1.6]]) { p.push([cyl(r, r * 1.08, h, 14), STONE, M4(x, h / 2 - .4, z)], [cyl(r * 1.16, r * 1.02, .5, 14), STONE2, M4(x, h - .4, z)], [cone(r * 1.34, r * 2, 14), '#d9423e', M4(x, h + r - .15, z)], [cyl(.05, .05, 1.2, 6), IRON, M4(x, h + r * 2 + .3, z)], [box(.95, .5, .04), PAL.gold, M4(x + .5, h + r * 2 + .6, z)]);
      for (let k = 0; k < 3; k++) p.push([box(.32, .75, .1), '#3b2b3c', M4(x + (k - 1) * .75, h * .68, z + r * Math.cos((k - 1) * .45))]); }
    p.push([BANNER, null, M4(WALL + 1.3, 2.9, 1.45)], [box(2.1, .13, .13), PAL.gold, M4(WALL + 1.3, 2.93, 1.5)]);
    tree(p, 1.4, -.42, -5.6, 1.7, rng, P1); tree(p, 3.2, -.42, -8, 2, rng, P2); tree(p, 9, -.42, 3.6, 1.1, rng, P1);
    const m = new T.Mesh(merge(p), isleMat); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; scene.add(m);
  }
  {                                                         // the rail: a tie every 1 m, ending at the wall
    const p = [], x0 = -44, L = WALL - x0; for (const z of [-.66, .66]) p.push([box(L, .1, .1), PAL.steel, M4((WALL + x0) / 2, -.05, z)]); p.push([box(L, .16, .5), '#8a5a50', M4((WALL + x0) / 2, -.36, 0)]);
    for (let i = 0; i < L; i++) p.push([box(.24, .12, 1.5), i % 5 ? PAL.sand2 : PAL.crimson, M4(WALL - i, -.17, 0)]); for (let x = -6; x > x0; x -= 8) p.push([cyl(.3, .06, 1.2, 6), PAL.rock2, M4(x, -.95, 0)]);
    const m = new T.Mesh(merge(p), isleMat); m.receiveShadow = true; m.frustumCulled = false; scene.add(m);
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

  /* ---- the cart and its rider ---- */
  const cart = new T.Group(), cartMat = toon({ vc: true }), deck = new T.Group(); scene.add(cart); deck.position.y = LIFT; cart.add(deck);
  const mesh = (g, m = cartMat, to = deck) => { const o = new T.Mesh(g, m); o.castShadow = o.receiveShadow = true; to.add(o); return o; };
  for (const x of [-.75, .75]) mesh(cyl(.035, .035, 1.32, 8), toon({ color: '#6d3f20' }), cart).rotateX(Math.PI / 2).position.set(x, WHEEL_R, 0);
  mesh(CART); const wheels = [[-.75, .66], [.75, .66], [-.75, -.66], [.75, -.66]].map(([x, z]) => { const w = mesh(WHEEL, cartMat, cart); w.position.set(x, WHEEL_R, z); return w; });
  const ram = mesh(RAM), cap = mesh(CAP); ram.position.set(1.15, .55, 0); cap.position.y = .55;
  const tagG = new T.PlaneGeometry(.42, .19), tagMat = new T.MeshBasicMaterial({ transparent: true });
  const blocks = Array.from({ length: 6 }, (_, i) => { const b = mesh(BLOCKS[i % 2]); b.position.set(-.8, .73 + (i % 3) * .32, i < 3 ? .27 : -.27); const l = new T.Mesh(tagG, tagMat); l.position.set(0, .02, .215); l.visible = false; b.add(l); return b; });
  document.fonts.load('900 60px "Zen Kaku Gothic New"').catch(() => 0).then(() => { tagMat.map = textTex('20 kg', '#fff8e8', '#1b1330').map; tagMat.needsUpdate = true; blocks.forEach(b => { b.children[0].visible = true; }); });
  mesh(window.Knight.SEAT, cartMat, cart); const knight = window.Knight.create(scene, cartMat);
  const plate = sprite(.42, true);
  function arrow(color) { const mt = new T.MeshBasicMaterial({ color, depthTest: false, transparent: true }), g = new T.Group(), a = new T.Mesh(box(1, .2, .2), mt), b = new T.Mesh(cone(.27, .5, 10).rotateZ(-Math.PI / 2), mt); a.renderOrder = b.renderOrder = 15; g.add(a, b); scene.add(g); return { g, a, b, s: sprite(.46, true), color }; }
  const aF = arrow('#d0142c'), aV = arrow('#067f77');
  function point(o, len, x, y, str) { const L = Math.abs(len), d = Math.sign(len), on = L > .02; o.g.visible = on; if (!on) { say(o.s, ''); return; }
    const head = Math.min(.5, L); o.a.scale.x = Math.max(.001, L - head); o.a.position.x = d * (L - head) / 2; o.b.position.x = d * (L - head / 2); o.b.scale.set(head / .5, 1, 1); o.b.rotation.y = d < 0 ? Math.PI : 0;
    o.g.position.set(x, y, 0); say(o.s, str, o.color, '#ffffff'); o.s.position.set(x - d * (o.s.scale.x / 2 + .15), y, 0); }

  /* ---- the barrier: slices from front to back ---- */
  const pads = new T.Group(), slices = Array.from({ length: 7 }, () => { const m = new T.Mesh(PADS.straw.g, cartMat); m.castShadow = m.receiveShadow = true; pads.add(m); return m; }); scene.add(pads);
  // Straw, wool and feathers squash. Barrels and planks do not: they stand until the ram reaches them, then come apart (below).
  function drawPads(a, kind, full, crush, late) {
    pads.visible = !!kind && full > 0; drawWreck(a, kind, full, crush, late); if (!pads.visible) return; const P = PADS[kind], n = layers(P, full), w = full / n; let left = crush, x = WALL - full + crush;
    slices.forEach((m, i) => { m.visible = i < n && !!P.g; m.rotation.y = P.flip && i % 2 ? Math.PI : 0; if (!m.visible) return; if (P.stand) { m.visible = !(late >= hits(a, P, full)[i]); m.geometry = P.g; m.position.set(WALL - full + (i + .5) * w, -.1, 0); m.scale.set(w, 1, 1); return; }
      const c = Math.min(left, w * (1 - P.sq)), t = w - c, q = c / w; left -= c; if (m.geometry !== P.g) m.geometry = P.g; m.position.set(x + t / 2, -.1, 0); m.scale.set(t, 1 - q * .12, 1 + q * .22); x += t; });
  }
  const layers = (P, full) => clamp(Math.round(full / P.w), 1, slices.length);

  /* ---- what the crash knocks loose. Every piece is worked out from the clock, so replays match and slow motion slows it down. ----
     Air drag is part of it: a piece loses its launch speed in about `tau` seconds, then falls at `fall` m/s. A splinter keeps
     speeding up as it drops, and a feather drifts. */
  const inst = (geo, mat, n, shade) => { const m = new T.InstancedMesh(geo, mat, n); m.frustumCulled = false; m.castShadow = m.receiveShadow = !!shade; m.visible = false; scene.add(m); return m; }, none = M4(0, -99, 0, 0, 0, 0, 0);
  const ground = (x, z) => (Math.abs(z) < .78 ? -.06 : Math.hypot(x - 8.6, z + 3) > 9.2 ? -60 : -.4), rise = (vy, age, tau, fall) => { const e = tau * (1 - Math.exp(-age / tau)); return vy * e - fall * (age - e); };
  function landing(y, vy, tau, fall, floor) { let lo = 0, hi = 60; for (let i = 0; i < 26; i++) { const m = (lo + hi) / 2; if (m > .05 && y + rise(vy, m, tau, fall) < floor) hi = m; else lo = m; } return hi; }
  // When the ram reaches each layer, in seconds. A layer it never reaches gets Infinity and stays standing.
  function hits(a, P, full) {
    if (a.hits && a.hits.full === full && a.hits.P === P) return a.hits; const n = layers(P, full), out = Array(n).fill(Infinity), step = full / n * (1 - P.sq), N = 400; out.full = full; out.P = P;
    for (let k = 0, i = 0; k <= N && i < n; k++) { const t = a.run.T * k / N; while (i < n && Math.min(a.run.at(t).x, a.depth) > i * step + .01) out[i++] = t; } return a.hits = out;
  }

  // Small bits
  const FEATHER = (() => { const s = new T.Shape(); s.moveTo(-.2, 0); s.quadraticCurveTo(-.16, .11, .0, .105); s.quadraticCurveTo(.17, .1, .27, .02); s.quadraticCurveTo(.17, -.085, .06, -.09); s.lineTo(.02, -.04); s.lineTo(-.02, -.095); s.quadraticCurveTo(-.15, -.09, -.2, 0);
    const g = merge([[new T.ShapeGeometry(s, 8), '#ffffff'], [box(.54, .014, .008), '#a493a6', M4(-.05, 0, 0)]]), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, p.getZ(i) + p.getX(i) ** 2 * 1.3 - Math.abs(p.getY(i)) * .25); return g; })();
  const plain = v => new T.MeshBasicMaterial({ side: T.DoubleSide, vertexColors: v }), BITS = {
    chip: { m: inst(box(.16, .05, .09), plain(), 60), c: [WOOD], tau: 1.2, fall: 12, up: 1, out: 1 },
    straw: { m: inst(box(.46, .026, .026), plain(), 150), c: ['#ffdc7a', '#e3ae3d', '#fff0b0', '#c98f2c'], tau: .4, fall: 2.2, up: 1.5, out: 1.5 },
    tuft: { m: inst(ball(.085, 1), plain(), 60), c: ['#fffaf2', '#efe6e4'], tau: .3, fall: 1.5, up: 1.3, out: 1.3 },
    feather: { m: inst(FEATHER, plain(true), 90), c: ['#ffffff', '#ffc9d6', '#fff6ee', '#bfe6f5'], tau: .42, fall: .42, up: 1.35, out: 1.1 } };
  for (const B of Object.values(BITS)) { const r = seeded(41), k = new T.Color(); B.r = Array.from({ length: B.m.count }, (_, i) => { B.m.setColorAt(i, k.set(B.c[i % B.c.length])); return [r(), r(), r(), r()]; }); }
  function drawBits(a, front, late) {
    const name = !a.run || a.idle || !(a.t > 0) || (a.kind && PADS[a.kind].stand) ? '' : a.kind ? PADS[a.kind].bits : 'chip', B = BITS[name]; for (const k in BITS) BITS[k].m.visible = k === name; if (!B) return;
    if (!a.bits || a.bits.name !== name || a.bits.front !== front) { const T0 = Math.min(a.run.T, .5), hard = Math.sqrt(a.run.v0 / 6);
      a.bits = B.r.map(([p, q, r, s]) => { const v = (1.5 + s * 3.5) * hard, t0 = p * T0 * .8, o = { t0, x: front + a.run.at(t0).x, y: .5 + q * 1.1, z: (r - .5) * 1.7, vx: -v * (.2 + q * .7) * B.out, vy: v * (.5 + r * .7) * B.up, vz: (r - .5) * v * 1.4 * B.out, fall: B.fall * (.8 + q * .5) };
        o.floor = ground(o.x + o.vx * B.tau, o.z + o.vz * B.tau) + .03; o.land = landing(o.y, o.vy, B.tau, o.fall, o.floor); return o; }); Object.assign(a.bits, { name, front }); }
    a.bits.forEach((o, i) => { const [p, q, r, s] = B.r[i], age = Math.min(late - o.t0, o.land); if (age < 0) return B.m.setMatrixAt(i, none); const e = B.tau * (1 - Math.exp(-age / B.tau)), left = o.land - age, x = o.x + o.vx * e, y = o.y + rise(o.vy, age, B.tau, o.fall), z = o.z + o.vz * e;
      if (name === 'feather') { const k = Math.min(1, age) * smooth(0, .7, left), w = age * (1.7 + s) + p * 9; return B.m.setMatrixAt(i, M4(x + Math.sin(w) * .22 * k, y + Math.abs(Math.cos(w)) * .05 * k, z + Math.cos(w * .7) * .12 * k, -Math.PI / 2 + (1.05 + Math.sin(w * .8) * .6) * k, Math.cos(w) * .7 * k, q * TAU + age * (r - .5) * 1.2, .8 + s * .5)); }
      B.m.setMatrixAt(i, M4(x, y, z, left * 5 * s, p * TAU + left * 2 * q, left * 5 * (r - .5), .7 + s * .7)); }); B.m.instanceMatrix.needsUpdate = true; }

  // Barrels burst into staves, hoops and lids. Planks topple sideways off the cross beam, which the ram pins to the wall.
  const wreckMat = toon({ vc: true }), STAVES = 10, LOOSE = 7 * 4, stave = inst(merge([[box(.05, .8, .25), '#b87a42'], [box(.052, .3, .254), '#c4854a']]), wreckMat, LOOSE * STAVES, true), hoop = inst(merge([[new T.TorusGeometry(.42, .03, 5, 18), IRON]]), wreckMat, LOOSE * 2, true), lid = inst(merge([[cyl(.36, .36, .05, 14), WOOD]]), wreckMat, LOOSE, true);
  const board = inst(merge([[box(.05, 1.75, .34), '#b8773a'], [box(.054, .05, .342), WOOD2, M4(0, .55, 0)], [box(.054, .05, .342), WOOD2, M4(0, -.55, 0)]]), wreckMat, 7 * 5, true), beam = inst(merge([[box(.06, .15, 1.9), WOOD2]]), wreckMat, 7, true);
  const wr = seeded(63), dice = Array.from({ length: LOOSE * STAVES }, () => [wr(), wr(), wr(), wr()]);
  // How far a 1.75 m plank has tipped after t seconds, from a small push: angular acceleration = 3g sin(angle) / (2 × length).
  const TIP = [0, 1, 2, 3].map(k => { const out = []; let th = .02, w = .7 + k * .55; while (th < Math.PI / 2) { out.push(th); w += 8.57 * Math.sin(th) * .01; th += w * .01; } return out; });
  const tipped = (k, t) => { const L = TIP[k], i = t * 100; if (t <= 0) return 0; if (i < L.length - 1) return lerp(L[Math.floor(i)], L[Math.floor(i) + 1], i % 1); const u = t - L.length / 100; return Math.PI / 2 - (u < .22 ? .07 * Math.sin(u / .22 * Math.PI) : 0); };
  const qa = new T.Quaternion(), qb = new T.Quaternion(), AX = new V3(1, 0, 0), AY = new V3(0, 1, 0), vp = new V3(), ONE = new V3(1, 1, 1), mm = new T.Matrix4();
  function drawWreck(a, kind, full, crush, late) {
    const cask = kind === 'barrels' && full > 0, wood = kind === 'planks' && full > 0; stave.visible = hoop.visible = lid.visible = cask; board.visible = beam.visible = wood; if (!cask && !wood) return;
    const P = PADS[kind], n = layers(P, full), w = full / n, H = hits(a, P, full), ram = WALL - full + crush;
    if (wood) { stave.count = 0; board.count = n * 5; beam.count = n; const step = w * (1 - P.sq);
      for (let i = 0; i < n; i++) { const back = Math.max(WALL - full + i * w, ram + i * w * P.sq) + .03, t = late - H[i]; beam.setMatrixAt(i, M4(back + .045, .42, 0));
        for (let j = 0; j < 5; j++) { const z0 = (j - 2) * .38, id = i * 5 + j, [p, q, r] = dice[id]; if (j === 2 || !(t > 0)) { board.setMatrixAt(id, M4(j === 2 ? back : WALL - full + i * w + .03, .775 + (j % 2) * .07, z0)); continue; }
          const s = Math.sign(z0), th = tipped(Math.floor(p * 4), t - q * .12), k = th / (Math.PI / 2), flat = Math.min(1, k); qa.setFromAxisAngle(AY, -s * (r * .6 - .05) * flat).multiply(qb.setFromAxisAngle(AX, s * th)); vp.set(0, .875, 0).applyQuaternion(qa); qa.multiply(qb.setFromAxisAngle(AY, Math.PI / 2 * flat));
          vp.x += Math.min(WALL - .2, WALL - full + i * w + .03 + (.02 - .12 * p) * flat); vp.y += lerp(-.1 + (j % 2) * .07, -.38 + ((i % 3) * 2 + (j % 4 ? 1 : 0)) * .05, flat); vp.z += z0 + s * (Math.abs(z0) < .5 ? .5 : .3) * flat; board.setMatrixAt(id, mm.compose(vp, qa, ONE)); } }
      board.instanceMatrix.needsUpdate = beam.instanceMatrix.needsUpdate = true; return; }
    stave.count = n * 4 * STAVES; hoop.count = n * 8; lid.count = n * 4;
    // One loose piece: starts at p with velocity v, ends lying flat (`turn` is the last quarter turn plus whole flips).
    const fly = (m, id, t, x, y, z, vx, vy, vz, rx, ry, rz, lie) => { if (!(t >= 0)) return m.setMatrixAt(id, none); const fz = z + vz * .55, floor = ground(Math.min(x, WALL), fz) + lie, land = (vy + Math.sqrt(Math.max(0, vy * vy + 20 * (y - floor)))) / 10, u = Math.min(t, land), f = land > 0 ? u / land : 1; let X = x + vx * u; const Z = z + (fz - z) * f; if (Math.abs(Z) < .45) X = Math.max(X, ram + .06); m.setMatrixAt(id, M4(Math.min(X, WALL - .08), y + vy * u - 5 * u * u, Z, rx * f, ry, rz * f)); };
    for (let i = 0; i < n; i++) for (let j = 0; j < 4; j++) { const b = i * 4 + j, cx = WALL - full + (i + .5) * w, side = j % 2 ? 1 : -1, cz = side * .475, cy = -.1 + (j < 2 ? .425 : 1.275), t = late < H[i] ? -1 : Math.max(0, late - H[i] - (j < 2 ? 0 : .025)), hard = clamp(a.run.v0 / 6, .6, 1.3);
      for (let k = 0; k < STAVES; k++) { const id = b * STAVES + k, [p, q, r, s] = dice[id], th = k / STAVES * TAU, ox = Math.cos(th), oz = Math.sin(th); fly(stave, id, t, cx + ox * .4 * w / .84, cy, cz + oz * .4, (ox * .8 + .5 - p * .9) * hard, (.4 + q * 2.6 + (j < 2 ? 0 : .5)) * hard, (oz * 1.2 + side * (.6 + r * 2.6)) * hard, 0, -th, Math.PI / 2 * (s < .5 ? 1 : -1) + (p > .7 ? Math.PI : 0), .03 + (k % 3) * .04); }
      for (let k = 0; k < 2; k++) { const id = b * 2 + k, [p, q, r] = dice[id + 60]; fly(hoop, id, t, cx, cy + (k ? .27 : -.27), cz, (p - .6) * 1.6, 1 + q * 2.4, side * (.8 + r * 3), 0, 0, 0, .04); const y = hoop; if (t >= 0) { y.getMatrixAt(id, mm); mm.multiply(M4(0, 0, 0, Math.PI / 2 + Math.sin(Math.min(t, .8) / .8 * Math.PI) * (p - .5) * 3)); y.setMatrixAt(id, mm); } }
      { const [p, q, r] = dice[b + 140]; fly(lid, b, t, cx, cy + .4, cz, (p - .6) * 1.5, 1.5 + q * 2, side * (.5 + r * 2.6), Math.PI * 2 * (r > .5 ? 1 : -1), 0, 0, .04); } }
    stave.instanceMatrix.needsUpdate = hoop.instanceMatrix.needsUpdate = lid.instanceMatrix.needsUpdate = true;
  }

  /* ---- petals and the dragon ---- */
  const moteMat = new T.MeshBasicMaterial({ side: T.DoubleSide }), motes = new T.InstancedMesh(new T.PlaneGeometry(.16, .11), moteMat, 90), mr = seeded(9), ms = Array.from({ length: 90 }, () => [mr(), mr(), mr(), mr()]); motes.frustumCulled = false; scene.add(motes);
  function drawMotes() { ms.forEach((s, i) => { const t = time * (.35 + s[3] * .35); motes.setMatrixAt(i, M4(wrap(s[0] * 34 + t * 1.5, 34), ((s[1] * 12 - t * .45) % 12 + 12) % 12 - 4, s[2] * 20 - 15, t * 3 + s[0] * 9, t * 2 + s[2] * 9, 0, .7 + s[3] * .8)); }); motes.instanceMatrix.needsUpdate = true; }
  // On the title screen the dragon flies this closed route: over the trees, behind the towers, around the castle and across the front
  // of it, out over the islands, up and down through the far clouds, then home behind the last island. It is slower near the camera.
  const ROUTE = new T.CatmullRomCurve3([[-11.7, 6.1, -12], [-5.9, 5.9, -8.3], [-0.5, 6.1, -8.7], [6.4, 6.2, -11.6], [14.7, 5.7, -13.4], [22.7, 4.9, -10.8], [20.7, 3.7, -1.7], [11.6, 3.3, 4.2], [4.3, 3.1, 5.8], [1.4, 3.2, 5.2], [-0.7, 3.5, 4.2], [-2.8, 4.3, 1.5], [-6.5, 5.6, -4.1], [-12.6, 5.3, -14.5],
    [-15.5, 1.8, -26.4], [-8.5, -1.6, -29.5], [0.3, 1.6, -27], [4.7, -3.7, -23.4], [8.8, 0.1, -24.2], [18.4, 1.8, -28.9], [25, 5.1, -39.5], [16.6, 7.2, -47.9], [3.2, 5.1, -51.5], [-9, 7.7, -52.8], [-17.9, 5.5, -45.5], [-19, 6.8, -29.6]].map(q => new V3(...q)), true, 'centripetal');
  ROUTE.arcLengthDivisions = 700; const LAP = ROUTE.getLength(), here = new V3(); let flown = 15;
  function fly(dt) { if (S.title && !CALM) { ROUTE.getPointAt(flown / LAP, here); flown = (flown + dt * lerp(8, 22, smooth(12, 75, here.distanceTo(camera.position)))) % LAP; } }
  const ROAM_KINDS = ['loop', 'corkscrew', 'slalom', 'peek', 'figure8'];
  function makeWaypoints(kind) {
    const jx = (Math.random() - 0.5) * 6;
    const jy = (Math.random() - 0.5) * 1.8;
    const side = Math.random() < 0.5 ? 1 : -1;
    if (kind === 'loop') {
      return [
        [-24 * side, 7.4, -26], [-6 * side, 6.2, -19], [4 * side, 7.8, -19],
        [8 * side, 12.8, -21], [1 * side, 16.6 + jy, -23], [-7 * side, 13.0, -23],
        [-3 * side, 7.0, -19.5], [20 * side, 9.2, -28]
      ];
    }
    if (kind === 'corkscrew') {
      return [
        [-28 * side, 9.4, -30], [-18 * side, 13.6 + jy, -23], [-10 * side, 7.2, -20],
        [-2 * side, 14.0 + jy, -24], [6 * side, 6.8, -19.5], [14 * side, 13.6 + jy, -24],
        [26 * side, 8.6, -30]
      ];
    }
    if (kind === 'slalom') {
      return [
        [-30 * side, 11.4, -32], [-14 * side, 6.6, -19], [-4 * side + jx * 0.4, 12.6 + jy, -22],
        [6 * side, 6.8, -18.5], [16 * side, 13.4 + jy, -24], [30 * side, 8.6, -30],
        [10 * side, 12.2, -38], [-12 * side, 10.6, -38]
      ];
    }
    if (kind === 'peek') {
      return [
        [-24 * side, 12.8, -34], [-10 * side, 7.4, -19], [-2 + jx * 0.4, 5.9, -15.8],
        [5 * side, 6.4, -16.2], [11 * side, 11.8, -19.5], [4 * side, 16.2 + jy, -25],
        [-14 * side, 12.6, -32]
      ];
    }
    return [
      [0 + jx * 0.5, 10.4, -32], [-20 * side, 6.4, -20], [-28 * side, 12.8 + jy, -22],
      [-10 * side, 14.8, -26], [0, 8.2, -28], [16 * side, 6.2, -19.5],
      [28 * side, 13.2 + jy, -22], [10 * side, 14.4, -27]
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
          const dynSpeed = CALM ? baseSpeed : clamp(baseSpeed * (1 - dir.y * 0.42), 7.5, 22);
          const ds = dynSpeed * h;
          pos.addScaledVector(dir, ds);
          if (pos.z > -15.5) pos.z = lerp(pos.z, -15.5, clamp(5 * h));
          if (pos.y < 5.2) pos.y = lerp(pos.y, 5.2, clamp(5 * h));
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
  function drawDragon(dt = 0) {
    if (!dragon) { dragon = new Dragon({ R: .55, L: 25, segs: 90, rad: 12, limbs: true }); scene.add(dragon.group); }
    dragon.group.visible = true;
    if (S.title) {
      dragon.h = flown;
      dragon.update((q, out) => { ROUTE.getPointAt(((q / LAP) % 1 + 1) % 1, out); out.y += Math.sin(q * .42 + time * 1.7) * .45; });
      return;
    }
    const baseSpeed = CALM ? 2.5 : 12.8;
    const boost = joy > 0 ? lerp(0, 7.5, Math.min(1, joy / 2)) : 0;
    roamer.step(dt, baseSpeed + boost);
    const ampY = joy > 0 ? 1.35 : 0.85;
    const ampX = joy > 0 ? 0.90 : 0.55;
    dragon.h = roamer.headS;
    dragon.update((q, out) => roamer.sample(q, out, time, ampY, ampX));
  }

  /* ---- drawing ---- */
  // actor: { m, v, run, t, idle, kind (barrier or null for bare stone), depth (how far it can crush), pop (the helmet flies off), covered }
  const S = { actors: [], title: false, visible: true, inset: { l: 0, r: 0, t: 0, b: 0 } };
  let time = 0, quality = 1, slow = 0, frames = 0, tier = 0, W = 1, H = 1;
  function pose(a, dt) {
    const depth = a.kind ? a.depth : 0, full = a.kind ? wallOf(depth, a.kind) : 0, touch = WALL - full - NOSE, start = Math.min(-.6, (WAIT - touch) / a.run.v0), t = a.idle ? start : a.t, now = a.run.at(t);
    const late = a.idle ? -9 : a.t + (a.late || 0);      // the pieces keep falling after the crash clock stops
    a.start = start; const x = touch + now.x, most = now.v < 0 || t > a.run.T ? a.run.deep : Math.max(0, now.x), crush = Math.min(most, depth), broke = clamp(most - depth, 0, .42);
    cart.position.x = x; wheels.forEach(w => { w.rotation.z = -now.x / WHEEL_R; }); drawPads(a, a.kind, full, crush, late);
    const L = NOSE - 1.15 - broke; ram.scale.x = L; cap.position.x = 1.15 + L; blocks.forEach((b, i) => { b.visible = i < Math.round((a.m - 60) / 20); });
    knight.pose(window.Ragdoll.of(a, full), t, touch);     // the ragdoll only draws the knight; the cart above is exact
    drawBits(a, WALL - full, late);
    say(plate, S.title || a.hideMass ? '' : `${a.m} kg`); plate.position.set(x + .28, .42 + LIFT, .75);
    if (S.title) { point(aF, 0); point(aV, 0); } else { point(aF, a.idle ? 0 : -now.F * .00035, x, 2.85, 'force on cart'); point(aV, a.idle ? 0 : now.v * .4, x, 3.38, 'velocity'); }
    drawMotes();
  }
  function view(y, h) {                                            // one camera, or two stacked for the side-by-side crash
    const { l, r, t, b } = S.inset, split = S.actors.length > 1, freeW = W - l - r, freeH = split ? h - (y ? t : b) : h - t - b;
    const need = S.title ? 11 : 13.6, tall = S.title ? 8 : split ? 5.9 : 6.4, f = Math.tan(camera.fov * Math.PI / 360), D = Math.max(tall / (2 * f) * h / freeH, need / (2 * f * (W / h)) * W / freeW);
    const az = S.title ? -.42 : -.13, el = S.title ? .1 : .15, cx = S.title ? 1.2 : -.35, cy = S.title ? 2.1 : split ? 1.75 : 1.75;
    camera.aspect = W / h; camera.position.set(cx + Math.sin(az) * Math.cos(el) * D, cy + Math.sin(el) * D, Math.cos(az) * Math.cos(el) * D); camera.lookAt(cx, cy, 0);
    camera.setViewOffset(W, h, (r - l) / 2, split ? (y ? -t / 2 : b / 2) : (b - t) / 2, W, h); camera.updateProjectionMatrix();
    sky.position.copy(camera.position); renderer.setViewport(0, y, W, h); renderer.setScissor(0, y, W, h); renderer.setScissorTest(split); renderer.render(scene, camera);
  }
  function draw(dt) {
    if (!S.actors.length) return; renderer.setScissorTest(false); renderer.clear(); drawDragon(dt);
    if (S.actors.length > 1) { const mid = Math.round(H / 2 + (S.inset.b - S.inset.t) / 2); S.actors.forEach((a, i) => { pose(a, dt); view(i ? 0 : mid, i ? mid : H - mid); }); }
    else { pose(S.actors[0], dt); view(0, H); }
  }
  function resize() { W = innerWidth; H = innerHeight; renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2) * quality); renderer.setSize(W, H, false); }
  addEventListener('resize', resize);
  let last = performance.now(), running = true;
  function step(dt) { time += dt; fly(dt); G.uTime.value = time; if (joy > 0) joy = Math.max(0, joy - dt); hooks.frame(dt); if (S.visible) draw(dt); }
  function frame(t) {
    if (!running) return; requestAnimationFrame(frame); const real = (t - last) / 1000; last = t;
    // Slow device: drop resolution first, then shadows. The physics clock is not affected.
    if (S.visible && real < .3 && !document.hidden) { slow += real; if (++frames === 60) { if (slow / 60 > .028 && tier < 3) { tier++; if (tier < 3) { quality = tier === 1 ? .75 : .55; resize(); } else sunL.castShadow = false; } frames = slow = 0; } }
    step(Math.min(.1, real));
  }
  resize(); theme('day'); requestAnimationFrame(frame);
  return { S, theme, flyTo(d) { flown = d % LAP; }, where: () => flown, cheer() { joy = 4.5; }, calm() { joy = 0; }, stop() { running = false; }, step, startOf: a => { const full = a.kind ? wallOf(a.depth, a.kind) : 0; return Math.min(-.6, (WAIT - (WALL - full - NOSE)) / a.run.v0); }, info: () => ({ tier, calls: renderer.info.render.calls, tris: renderer.info.render.triangles }) };
};
})();
