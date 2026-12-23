// Kinetic Energy Crash Lab — the 3D crash-test track (Three.js, vendored in assets/vendor/three.min.js), with a flat 2D
// side view for Chromebooks that cannot make a WebGL context. Both draw the same world from the same state.
// World: the track runs along +x. The vehicle starts on the truck scale at x = 0, a tow cable in the track pulls it up to
// speed and lets go at x = TOW_END, it passes the radar sign at x = RADAR_X, and hits the crash cushion at x = BARRIER_X.
// The instruments students read live in the SVG layer drawn by scene.js; this file reports progress through onFrame.

(function () {
  const TOW_END = 6, RADAR_X = 14, BARRIER_X = 24;
  const calm = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  // ?fast on localhost speeds up every run, for automated play-throughs
  const FAST = typeof location !== 'undefined' && /^(localhost|127\.0\.0\.1)$/.test(location.hostname) && /[?&]fast\b/.test(location.search) ? 6 : 1;
  // Vehicle sizes (m): length, width, wheel radius, wheel x positions, where crates sit (y of the floor they rest on)
  const SPEC = {
    car: { L: 4.0, W: 1.8, r: 0.34, wx: [1.3, -1.3], crateY: 1.62, crateX: [0.55, -0.55], color: 0xe23b3b },
    van: { L: 5.2, W: 2.0, r: 0.4, wx: [1.75, -1.75], crateY: 2.42, crateX: [0.2, -1.05], color: 0xf8fafc },
    truck: { L: 5.4, W: 2.0, r: 0.42, wx: [1.85, -1.75], crateY: 0.86, crateX: [-1.05, -2.05], color: 0x0f9488 }
  };

  // ---------- Shared state ----------
  const S = {
    veh: 'car', crates: 0, x: 0, wheel: 0, crush: 0, crushMax: 0, shake: 0, board: '', radar: '',
    run: null, host: null, area: null, gl: null, flat: null, raf: 0, last: 0, visible: false, cam: '3d', burstT: -1
  };
  const half = () => SPEC[S.veh].L / 2;
  const startX = () => 0;

  // ---------- Runs ----------
  // o = { v (m/s), frac (0..1, how hard the hit is, sets how deep the cushion crushes), onFrame(info), onDone() }
  function crash(o) {
    stopRun();
    // On-screen speed is the real speed times the same factor every time, so twice as fast looks twice as fast.
    // Only the slowest runs (under 3 m/s) are sped up, so nobody waits too long.
    const rate = 1.35 * Math.max(3, o.v) / (calm ? 1.5 : 1);
    const crushLen = 0.35 + 2.2 * Math.sqrt(Math.max(0, Math.min(1, o.frac || 0.3)));
    S.run = { o, phase: 'tow', t: 0, vis: 0, rate, crushLen, hitX: BARRIER_X - half(), settleT: 0, radarShown: false };
    S.x = startX(); S.crush = 0; S.crushMax = crushLen; S.board = ''; S.radar = ''; S.burstT = -1;
    if (S.gl) S.gl.resetBarrels();
    kick();
  }
  function stopRun() { S.run = null; }
  function stepRun(dt) {
    const R = S.run;
    if (!R) return;
    R.t += dt;
    const o = R.o;
    if (R.phase === 'tow') {
      // constant pull: reach full on-screen speed exactly at the end of the tow
      const acc = (R.rate * R.rate) / (2 * TOW_END);
      R.vis = Math.min(R.rate, R.vis + acc * dt);
      S.x += R.vis * dt;
      if (S.x >= TOW_END) { R.vis = R.rate; R.phase = 'cruise'; o.onFrame && o.onFrame({ phase: 'cruise' }); }
    } else if (R.phase === 'cruise') {
      S.x += R.vis * dt;
      if (!R.radarShown && S.x + half() >= RADAR_X) { R.radarShown = true; o.onFrame && o.onFrame({ phase: 'radar' }); }
      if (S.x >= R.hitX) { S.x = R.hitX; R.phase = 'crush'; R.c0 = R.t; S.burstT = 0; S.shake = 0.35; o.onFrame && o.onFrame({ phase: 'impact' }); }
    } else if (R.phase === 'crush') {
      // slows evenly to a stop over the crush length
      const T = (2 * R.crushLen) / R.rate, k = Math.min(1, (R.t - R.c0) / T);
      const p = 1 - (1 - k) * (1 - k);
      S.crush = R.crushLen * p; S.x = R.hitX + S.crush;
      o.onFrame && o.onFrame({ phase: 'crush', p });
      if (k >= 1) { R.phase = 'settle'; R.s0 = R.t; o.onFrame && o.onFrame({ phase: 'stopped', p: 1 }); }
    } else if (R.phase === 'settle') {
      if (R.t - R.s0 > 0.55) { S.run = null; o.onDone && o.onDone(); return; }
    }
    S.wheel -= ((R.phase === 'crush' ? R.rate * 0.5 : R.vis) * dt) / SPEC[S.veh].r;
  }

  // ---------- Placing the vehicle without a run ----------
  // o = { crashed: frac } to show it already stopped in the cushion, with the board showing o.board
  function park(o = {}) {
    stopRun();
    S.x = startX(); S.crush = 0; S.shake = 0; S.burstT = -1;
    S.board = o.board || ''; S.radar = o.radar || '';
    if (S.gl) S.gl.resetBarrels();
    if (o.crashed !== undefined && o.crashed !== null) {
      const len = 0.35 + 2.2 * Math.sqrt(Math.max(0, Math.min(1, o.crashed)));
      S.crushMax = len; S.crush = len; S.x = BARRIER_X - half() + len;
    }
    kick();
  }

  // ---------- Frame loop: runs only while something moves ----------
  function frame(now) {
    S.raf = 0;
    const dt = Math.min(0.05, Math.max(0, (now - S.last) / 1000));
    S.last = now;
    stepRun(dt * FAST);
    if (S.shake > 0) S.shake = Math.max(0, S.shake - dt * FAST);
    if (S.burstT >= 0) { S.burstT += dt * FAST; if (S.burstT > 1.4) S.burstT = -1; }
    if (S.gl) S.gl.draw(); else if (S.flat) S.flat.draw();
    const busy = S.run || S.shake > 0 || S.burstT >= 0;
    if (busy && S.visible) S.raf = requestAnimationFrame(frame);
  }
  function kick() {
    if (!S.visible || S.raf) return;
    S.last = performance.now();
    S.raf = requestAnimationFrame(frame);
  }

  // ---------- Three.js renderer ----------
  function makeGL(host) {
    const THREE = window.THREE;
    if (!THREE) return null;
    let renderer;
    try {
      const probe = document.createElement('canvas');
      if (!(probe.getContext('webgl2') || probe.getContext('webgl'))) return null;
      renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'low-power' });
    } catch (e) { return null; }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    host.appendChild(renderer.domElement);
    renderer.domElement.className = 'view3d-canvas';

    const scene = new THREE.Scene();
    const cam = new THREE.PerspectiveCamera(40, 1, 0.3, 600);
    scene.add(new THREE.HemisphereLight(0xdbeafe, 0x5b7a3a, 1.5));
    const sun = new THREE.DirectionalLight(0xfff4e0, 2.4);
    sun.position.set(-14, 26, 18);
    sun.target.position.set(12, 0, 0);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 1024);
    Object.assign(sun.shadow.camera, { left: -22, right: 22, top: 12, bottom: -12, near: 1, far: 80 });
    sun.shadow.bias = -0.0005;
    sun.shadow.normalBias = 0.02;
    scene.add(sun, sun.target);

    // Sky: a soft gradient behind everything, and haze for depth
    const skyTex = (() => {
      const c = document.createElement('canvas'); c.width = 4; c.height = 256;
      const g = c.getContext('2d'), grd = g.createLinearGradient(0, 0, 0, 256);
      grd.addColorStop(0, '#4f9fe8'); grd.addColorStop(0.55, '#a9d6fb'); grd.addColorStop(1, '#e8f4ff');
      g.fillStyle = grd; g.fillRect(0, 0, 4, 256);
      const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
    })();
    scene.background = skyTex;
    scene.fog = new THREE.Fog(0xdcecfb, 70, 190);

    const std = (color, o = {}) => new THREE.MeshStandardMaterial(Object.assign({ color, roughness: 0.6, metalness: 0 }, o));
    const box = (w, h, d, mat, x, y, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; return m; };
    const canvasTex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return { tex: t, c }; };

    // ---------- The ground, the track and the scenery ----------
    const world = new THREE.Group(); scene.add(world);
    const grassTex = canvasTex(256, 256, (g, w, h) => {
      g.fillStyle = '#6fae4b'; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 1600; i++) { g.fillStyle = Math.random() < 0.5 ? 'rgba(52,110,40,0.35)' : 'rgba(150,200,90,0.3)'; g.fillRect(Math.random() * w, Math.random() * h, 2, 3); }
    }).tex;
    grassTex.wrapS = grassTex.wrapT = THREE.RepeatWrapping; grassTex.repeat.set(60, 60);
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(500, 500), std(0xffffff, { map: grassTex, roughness: 1 }));
    ground.rotation.x = -Math.PI / 2; ground.position.set(12, -0.02, 0); ground.receiveShadow = true;
    world.add(ground);

    // Asphalt with painted edge lines, a center line and distance marks every 2 m
    const trackTex = canvasTex(2048, 256, (g, w, h) => {
      g.fillStyle = '#3d4350'; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 9000; i++) { const s = Math.random(); g.fillStyle = s < 0.5 ? 'rgba(0,0,0,0.18)' : 'rgba(255,255,255,0.08)'; g.fillRect(Math.random() * w, Math.random() * h, 2, 2); }
      g.fillStyle = '#f8fafc'; g.fillRect(0, 10, w, 7); g.fillRect(0, h - 17, w, 7);
      g.fillStyle = '#facc15';
      for (let x = 0; x < w; x += 64) g.fillRect(x, h / 2 - 3, 36, 6);
    }).tex;
    const TRACK_X0 = -10, TRACK_X1 = 40, TRACK_W = 8;
    const track = new THREE.Mesh(new THREE.PlaneGeometry(TRACK_X1 - TRACK_X0, TRACK_W), std(0xffffff, { map: trackTex, roughness: 0.9 }));
    track.rotation.x = -Math.PI / 2; track.position.set((TRACK_X0 + TRACK_X1) / 2, 0.005, 0); track.receiveShadow = true;
    world.add(track);
    // Curbs: red and white blocks along both edges
    const curbR = std(0xdc2626, { roughness: 0.7 }), curbW = std(0xf1f5f9, { roughness: 0.7 });
    for (let x = TRACK_X0; x < TRACK_X1; x += 1) [-1, 1].forEach(side => { const b = box(1, 0.12, 0.5, (x & 1) ? curbR : curbW, x + 0.5, 0.06, side * (TRACK_W / 2 + 0.25)); b.castShadow = false; world.add(b); });
    // The tow-cable groove down the middle of the track, up to where the cable lets go
    const groove = new THREE.Mesh(new THREE.PlaneGeometry(TOW_END + 3, 0.16), new THREE.MeshBasicMaterial({ color: 0x111318 }));
    groove.rotation.x = -Math.PI / 2; groove.position.set((TOW_END - 3) / 2, 0.012, 0); world.add(groove);
    const towStop = box(0.5, 0.18, 0.5, std(0xfacc15), TOW_END, 0.09, 0); world.add(towStop);

    // Painted labels on the asphalt
    function paint(text, x, z, size = 1.6, color = '#f8fafc', rot = 0) {
      const { tex } = canvasTex(512, 128, (g, w, h) => { g.font = '800 92px Outfit, system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = color; g.fillText(text, w / 2, h / 2 + 4, w - 16); });
      const m = new THREE.Mesh(new THREE.PlaneGeometry(size * 4, size), new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: 0.85, depthWrite: false }));
      m.rotation.x = -Math.PI / 2; m.rotation.z = rot; m.position.set(x, 0.015, z); world.add(m);
      return m;
    }
    paint('TOW RELEASE', TOW_END + 0.4, 2.6, 0.7, '#facc15', 0);
    paint('RADAR', RADAR_X, 2.7, 0.75, '#f8fafc', 0);

    // Truck scale: a steel plate set into the track with a hazard-striped border
    const scaleTex = canvasTex(512, 384, (g, w, h) => {
      g.fillStyle = '#9aa4b2'; g.fillRect(0, 0, w, h);
      g.strokeStyle = 'rgba(255,255,255,0.18)'; g.lineWidth = 2;
      for (let x = -h; x < w; x += 18) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x + h, h); g.stroke(); }
      const st = 26; g.save(); g.beginPath(); g.rect(0, 0, w, h); g.rect(st, st, w - 2 * st, h - 2 * st); g.clip('evenodd');
      for (let x = -h; x < w + h; x += 40) { g.fillStyle = '#facc15'; g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 20, 0); g.lineTo(x + 20 - h, h); g.lineTo(x - h, h); g.fill(); }
      g.fillStyle = '#111827'; for (let x = -h + 20; x < w + h; x += 40) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 20, 0); g.lineTo(x + 20 - h, h); g.lineTo(x - h, h); g.fill(); }
      g.restore();
      g.font = '800 44px Outfit, system-ui, sans-serif'; g.fillStyle = '#1f2937'; g.textAlign = 'center'; g.fillText('TRUCK SCALE', w / 2, h - 52);
    }).tex;
    const scalePlate = new THREE.Mesh(new THREE.BoxGeometry(7, 0.08, 5.2), [std(0x6b7280), std(0x6b7280), std(0xffffff, { map: scaleTex, metalness: 0.5, roughness: 0.45 }), std(0x6b7280), std(0x6b7280), std(0x6b7280)]);
    scalePlate.position.set(0, 0.04, 0); scalePlate.receiveShadow = true; world.add(scalePlate);
    // The scale's readout box beside the track (the dial students read is on the instrument panel)
    const scaleBox = box(0.9, 1.1, 0.5, std(0x1e3a5f, { metalness: 0.3, roughness: 0.4 }), -1.5, 0.95, -3.6); world.add(scaleBox, box(0.12, 0.5, 0.12, std(0x475569), -1.5, 0.25, -3.6));

    // LED signs drawn on a canvas, so the radar and the impact board can show live numbers
    function ledSign(w, h, title, color) {
      const c = document.createElement('canvas'); c.width = 512; c.height = Math.round(512 * h / w);
      const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
      let shown = null;
      const set = txt => {
        if (txt === shown) return; shown = txt;
        const g = c.getContext('2d'), W = c.width, H = c.height;
        g.fillStyle = '#0b1220'; g.fillRect(0, 0, W, H);
        g.strokeStyle = '#334155'; g.lineWidth = 10; g.strokeRect(5, 5, W - 10, H - 10);
        g.fillStyle = '#94a3b8'; g.font = `700 ${Math.round(H * 0.17)}px Outfit, system-ui, sans-serif`; g.textAlign = 'center'; g.fillText(title, W / 2, H * 0.27);
        g.shadowColor = color; g.shadowBlur = 18; g.fillStyle = color;
        g.font = `800 ${Math.round(H * (txt.length > 9 ? 0.34 : 0.44))}px "Courier New", ui-monospace, monospace`;
        g.fillText(txt || '– – –', W / 2, H * 0.78); g.shadowBlur = 0;
        tex.needsUpdate = true;
      };
      const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }));
      set('');
      return { mesh, set };
    }
    // Radar speed sign on a pole beside the track
    const radar = ledSign(2.4, 1.3, 'RADAR SPEED', '#fbbf24');
    const radarGroup = new THREE.Group();
    radarGroup.add(box(0.16, 3.2, 0.16, std(0x64748b, { metalness: 0.6, roughness: 0.4 }), 0, 1.6, 0));
    radarGroup.add(box(2.6, 1.5, 0.22, std(0x1f2937), 0, 3.5, -0.02));
    radar.mesh.position.set(0, 3.5, 0.12); radarGroup.add(radar.mesh);
    radarGroup.add(box(0.5, 0.32, 0.4, std(0xe2e8f0), 0, 2.55, 0.2));
    radarGroup.position.set(RADAR_X, 0, -TRACK_W / 2 - 1.3); world.add(radarGroup);

    // ---------- The crash cushion: water-filled barrels in front of a concrete wall with the impact energy board ----------
    const barrelMat = std(0xfacc15, { roughness: 0.45 }), lidMat = std(0x111827, { roughness: 0.6 }), bandMat = std(0xf8fafc, { roughness: 0.5 });
    const barrels = [];
    const BR = 0.42, BH = 1.05;
    for (let row = 0; row < 3; row++) for (let col = 0; col < 5; col++) {
      const g = new THREE.Group();
      const body = new THREE.Mesh(new THREE.CylinderGeometry(BR, BR * 0.96, BH, 20), barrelMat); body.position.y = BH / 2; body.castShadow = body.receiveShadow = true;
      const lid = new THREE.Mesh(new THREE.CylinderGeometry(BR * 0.92, BR * 0.92, 0.07, 20), lidMat); lid.position.y = BH + 0.035;
      const band = new THREE.Mesh(new THREE.CylinderGeometry(BR * 1.01, BR * 1.01, 0.12, 20), bandMat); band.position.y = BH * 0.62;
      g.add(body, lid, band);
      const z = (col - 2) * (BR * 2 + 0.06), x = BARRIER_X + BR + row * (BR * 2 + 0.04);
      g.position.set(x, 0, z); g.userData = { x0: x, z0: z, row, col };
      world.add(g); barrels.push(g);
    }
    const WALL_X = BARRIER_X + 3 * (BR * 2 + 0.04) + 0.5;
    const chevTex = canvasTex(512, 128, (g, w, h) => { g.fillStyle = '#facc15'; g.fillRect(0, 0, w, h); g.fillStyle = '#111827'; for (let x = -h; x < w + h; x += 64) { g.beginPath(); g.moveTo(x, h); g.lineTo(x + 32, h); g.lineTo(x + 32 + h, 0); g.lineTo(x + h, 0); g.fill(); } }).tex;
    const concrete = std(0xcbd5e1, { roughness: 0.95 });
    const wall = new THREE.Mesh(new THREE.BoxGeometry(1.2, 2.4, 10), [concrete, std(0xffffff, { map: chevTex }), concrete, concrete, concrete, concrete]);
    wall.position.set(WALL_X + 0.6, 1.2, 0); wall.castShadow = wall.receiveShadow = true; world.add(wall);
    // The board faces the cameras (toward −x and +z), so it is turned a little toward the track
    const board = ledSign(6.4, 2.0, 'IMPACT ENERGY METER (J)', '#4ade80');
    const boardGroup = new THREE.Group();
    boardGroup.add(box(6.8, 2.4, 0.3, std(0x1f2937), 0, 0, -0.18));
    board.mesh.position.set(0, 0, 0.0); boardGroup.add(board.mesh);
    [-2.6, 2.6].forEach(dx => boardGroup.add(box(0.2, 2.6, 0.2, std(0x64748b, { metalness: 0.6, roughness: 0.4 }), dx, -2.1, -0.2)));
    boardGroup.position.set(WALL_X + 1.6, 4.5, -2.2); boardGroup.rotation.y = -Math.PI / 2 + 0.55; world.add(boardGroup);

    // Scenery: a control tower, light poles, trees and far-off hills
    const tower = new THREE.Group();
    tower.add(box(4, 3.2, 3, std(0xe2e8f0, { roughness: 0.8 }), 0, 1.6, 0));
    tower.add(box(4.4, 0.25, 3.4, std(0x0f4c81), 0, 3.3, 0));
    tower.add(box(3.4, 1.0, 0.06, std(0x1e3a5f, { metalness: 0.6, roughness: 0.1 }), 0, 2.2, 1.52));
    const signTex = canvasTex(512, 96, (g, w, h) => { g.fillStyle = '#0f4c81'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.font = '800 60px Outfit, system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('CRASH TEST LAB', w / 2, h / 2 + 3); }).tex;
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 0.8), new THREE.MeshBasicMaterial({ map: signTex })); sign.position.set(0, 3.9, 1.0); tower.add(sign);
    tower.position.set(-6, 0, -9); world.add(tower);
    const pole = (x, z) => { const g = new THREE.Group(); g.add(box(0.18, 7, 0.18, std(0x94a3b8, { metalness: 0.6, roughness: 0.4 }), 0, 3.5, 0)); g.add(box(1.4, 0.3, 0.5, std(0x334155), 0, 7, 0)); g.add(box(1.2, 0.08, 0.4, new THREE.MeshBasicMaterial({ color: 0xfffbe6 }), 0, 6.83, 0)); g.position.set(x, 0, z); world.add(g); };
    pole(4, -7.5); pole(20, -7.5); pole(34, -7.5);
    const leaf = std(0x2f7d32, { roughness: 0.9 }), leaf2 = std(0x3f9a3c, { roughness: 0.9 }), trunk = std(0x7c4a24, { roughness: 1 });
    [[-14, -14], [-9, -18], [2, -16], [10, -19], [17, -15], [26, -18], [33, -14], [40, -17], [46, -10], [44, 4], [48, 12], [-16, 6], [-18, 14], [-12, 18]].forEach(([x, z], i) => {
      const g = new THREE.Group(), s = 0.8 + ((i * 37) % 10) / 14;
      const t = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.25, 1.4, 8), trunk); t.position.y = 0.7; t.castShadow = true;
      const c1 = new THREE.Mesh(new THREE.ConeGeometry(1.4, 2.6, 10), i % 2 ? leaf : leaf2); c1.position.y = 2.3; c1.castShadow = true;
      const c2 = new THREE.Mesh(new THREE.ConeGeometry(1.05, 2.0, 10), i % 2 ? leaf2 : leaf); c2.position.y = 3.4; c2.castShadow = true;
      g.add(t, c1, c2); g.scale.setScalar(s); g.position.set(x, 0, z); world.add(g);
    });
    const hillMat = std(0x5d9b46, { roughness: 1 }), hillMat2 = std(0x4f8a3d, { roughness: 1 });
    [[-60, -110, 40], [10, -130, 55], [80, -115, 45], [140, -60, 50], [-90, -40, 35]].forEach(([x, z, r], i) => {
      const h = new THREE.Mesh(new THREE.SphereGeometry(r, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), i % 2 ? hillMat : hillMat2);
      h.scale.y = 0.35; h.position.set(x, -1, z); world.add(h);
    });
    // Orange cones along the far edge
    const coneMat = std(0xf97316, { roughness: 0.6 }), coneBand = std(0xf8fafc);
    for (let x = 2; x <= 22; x += 4) { const g = new THREE.Group(); const c = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.75, 14), coneMat); c.position.y = 0.375; c.castShadow = true; const b = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.2, 0.1, 14), coneBand); b.position.y = 0.42; g.add(c, b); g.position.set(x, 0, -TRACK_W / 2 - 0.9); world.add(g); }

    // ---------- Vehicles: smooth side profiles extruded across the width ----------
    function profile(pts) {
      const s = new THREE.Shape();
      pts.forEach((p, i) => {
        if (i === 0) s.moveTo(p[0], p[1]);
        else if (p.length === 4) s.quadraticCurveTo(p[2], p[3], p[0], p[1]);
        else s.lineTo(p[0], p[1]);
      });
      s.closePath();
      return s;
    }
    function extrude(shape, width, mat, bevel = 0.06) {
      const g = new THREE.ExtrudeGeometry(shape, { depth: width - 2 * bevel, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 3, curveSegments: 10 });
      g.translate(0, 0, -(width - 2 * bevel) / 2);
      const m = new THREE.Mesh(g, mat); m.castShadow = true; m.receiveShadow = true;
      return m;
    }
    const glass = std(0x1b2a41, { roughness: 0.08, metalness: 0.65 });
    const tireMat = std(0x16181d, { roughness: 0.85 }), rimMat = std(0xd7dde5, { metalness: 0.85, roughness: 0.25 });
    const dark = std(0x23262d, { roughness: 0.7 }), chrome = std(0xe5e7eb, { metalness: 0.9, roughness: 0.2 });
    const headMat = new THREE.MeshStandardMaterial({ color: 0xfffbea, emissive: 0xfff3c4, emissiveIntensity: 0.9 });
    const tailMat = new THREE.MeshStandardMaterial({ color: 0xb91c1c, emissive: 0xdc2626, emissiveIntensity: 0.6 });
    const wheels = {};
    function addWheels(g, id) {
      const sp = SPEC[id], list = [];
      sp.wx.forEach(x => [-1, 1].forEach(side => {
        const w = new THREE.Group();
        const tire = new THREE.Mesh(new THREE.CylinderGeometry(sp.r, sp.r, 0.3, 24), tireMat); tire.rotation.x = Math.PI / 2; tire.castShadow = true;
        const rim = new THREE.Mesh(new THREE.CylinderGeometry(sp.r * 0.6, sp.r * 0.6, 0.32, 16), rimMat); rim.rotation.x = Math.PI / 2;
        const spoke = new THREE.Mesh(new THREE.BoxGeometry(sp.r * 1.1, sp.r * 0.16, 0.33), rimMat);
        w.add(tire, rim, spoke);
        w.position.set(x, sp.r, side * (sp.W / 2 - 0.12));
        g.add(w); list.push(w);
      }));
      wheels[id] = list;
    }
    function lights(g, L, yH, yT, W, wide = 0.32) {
      [-1, 1].forEach(side => {
        const h = box(0.08, 0.16, wide, headMat, L / 2 + 0.01, yH, side * (W / 2 - 0.3)); h.castShadow = false; g.add(h);
        const t = box(0.08, 0.2, 0.22, tailMat, -L / 2 - 0.01, yT, side * (W / 2 - 0.22)); t.castShadow = false; g.add(t);
      });
    }
    function rack(g, y, x0, x1, W) {
      [x0, x1].forEach(x => g.add(box(0.08, 0.06, W - 0.1, chrome, x, y, 0)));
      [-1, 1].forEach(s => g.add(box(Math.abs(x0 - x1) + 0.3, 0.05, 0.06, chrome, (x0 + x1) / 2, y, s * (W / 2 - 0.12))));
    }
    function makeCar() {
      const g = new THREE.Group(), sp = SPEC.car, paint = std(sp.color, { roughness: 0.28, metalness: 0.45 });
      g.add(extrude(profile([[-2.0, 0.3], [-2.0, 0.92], [-1.88, 1.06, -2.0, 1.04], [-1.55, 1.45], [0.25, 1.48, -0.6, 1.52], [1.05, 0.98], [1.88, 0.86, 1.6, 0.9], [2.0, 0.55, 2.02, 0.76], [1.92, 0.3]]), sp.W, paint, 0.08));
      g.add(extrude(profile([[-1.78, 1.04], [-1.47, 1.4], [0.2, 1.42, -0.6, 1.46], [0.92, 1.02]]), sp.W + 0.03, glass, 0.03));
      g.add(box(0.09, 0.42, 0.06, paint, -0.35, 1.22, sp.W / 2 + 0.01), box(0.09, 0.42, 0.06, paint, -0.35, 1.22, -sp.W / 2 - 0.01));
      g.add(box(0.2, 0.22, sp.W * 0.96, dark, 2.0, 0.38, 0), box(0.2, 0.22, sp.W * 0.96, dark, -2.0, 0.4, 0));
      g.add(box(0.06, 0.16, 0.9, dark, 2.02, 0.62, 0));
      lights(g, 4.0, 0.76, 0.86, sp.W);
      rack(g, 1.53, 0.55, -0.55, sp.W);
      addWheels(g, 'car');
      return g;
    }
    function makeVan() {
      const g = new THREE.Group(), sp = SPEC.van, paint = std(sp.color, { roughness: 0.35, metalness: 0.25 });
      g.add(extrude(profile([[-2.6, 0.36], [-2.6, 2.2], [-2.48, 2.32, -2.6, 2.32], [1.35, 2.32], [1.62, 2.12, 1.55, 2.3], [2.25, 1.28], [2.55, 1.08, 2.45, 1.12], [2.6, 0.42, 2.64, 0.8], [2.5, 0.36]]), sp.W, paint, 0.08));
      g.add(extrude(profile([[0.95, 1.36], [0.95, 2.12], [1.4, 2.12], [2.08, 1.34]]), sp.W + 0.03, glass, 0.03));
      g.add(box(0.06, 0.8, 1.7, glass, 2.03, 1.72, 0));
      const stripe = std(0x2563eb, { roughness: 0.4 });
      [-1, 1].forEach(s => g.add(box(3.4, 0.26, 0.04, stripe, -0.85, 1.25, s * (sp.W / 2 + 0.01))));
      const decal = canvasTex(512, 128, (c, w, h) => { let fs = 60; do { c.font = `800 ${fs}px Outfit, system-ui, sans-serif`; fs -= 2; } while (c.measureText('PHYSICS PARCELS').width > w - 28 && fs > 20); c.fillStyle = '#1e3a8a'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('PHYSICS PARCELS', w / 2, h / 2 + 4); }).tex;
      [-1, 1].forEach(s => { const d = new THREE.Mesh(new THREE.PlaneGeometry(3.0, 0.75), new THREE.MeshBasicMaterial({ map: decal, transparent: true })); d.position.set(-0.85, 1.75, s * (sp.W / 2 + 0.02)); if (s < 0) d.rotation.y = Math.PI; g.add(d); });
      g.add(box(0.22, 0.28, sp.W * 0.98, dark, 2.6, 0.45, 0), box(0.22, 0.28, sp.W * 0.98, dark, -2.62, 0.45, 0));
      lights(g, 5.2, 1.0, 1.0, sp.W, 0.36);
      rack(g, 2.38, 0.2, -1.05, sp.W);
      addWheels(g, 'van');
      return g;
    }
    function makeTruck() {
      const g = new THREE.Group(), sp = SPEC.truck, paint = std(sp.color, { roughness: 0.3, metalness: 0.45 });
      // cab and hood
      g.add(extrude(profile([[-0.75, 0.42], [-0.75, 1.86], [-0.6, 1.94, -0.75, 1.94], [0.55, 1.94], [1.15, 1.32, 0.75, 1.9], [2.55, 1.18, 2.0, 1.25], [2.7, 0.5, 2.74, 0.95], [2.6, 0.42]]), sp.W, paint, 0.08));
      g.add(extrude(profile([[-0.58, 1.3], [-0.58, 1.82], [0.48, 1.82], [1.0, 1.32]]), sp.W + 0.03, glass, 0.03));
      // the open bed: floor, side walls, tailgate
      g.add(box(1.95, 0.12, sp.W - 0.1, dark, -1.75, 0.8, 0));
      [-1, 1].forEach(s => g.add(box(1.95, 0.55, 0.1, paint, -1.75, 1.0, s * (sp.W / 2 - 0.05))));
      g.add(box(0.1, 0.55, sp.W, paint, -2.7, 1.0, 0), box(1.95, 0.4, sp.W, paint, -1.75, 0.55, 0));
      g.add(box(0.24, 0.26, sp.W * 1.02, chrome, 2.72, 0.48, 0), box(0.22, 0.24, sp.W * 0.98, chrome, -2.78, 0.5, 0));
      g.add(box(0.06, 0.34, 1.1, dark, 2.73, 0.86, 0));
      lights(g, 5.4, 0.98, 1.05, sp.W, 0.34);
      addWheels(g, 'truck');
      return g;
    }
    // Crates: wooden boxes stenciled 500 kg
    const crateTex = canvasTex(256, 256, (g, w, h) => {
      g.fillStyle = '#c08a4e'; g.fillRect(0, 0, w, h);
      for (let y = 0; y < h; y += 42) { g.fillStyle = 'rgba(90,50,20,0.35)'; g.fillRect(0, y, w, 3); }
      for (let i = 0; i < 300; i++) { g.fillStyle = 'rgba(80,45,15,0.12)'; g.fillRect(Math.random() * w, Math.random() * h, 18, 1); }
      g.strokeStyle = '#7a4a1f'; g.lineWidth = 18; g.strokeRect(9, 9, w - 18, h - 18);
      g.beginPath(); g.moveTo(18, 18); g.lineTo(w - 18, h - 18); g.lineWidth = 14; g.stroke();
      g.fillStyle = '#1f2937'; g.font = '800 54px Outfit, system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillStyle = 'rgba(255,248,235,0.92)'; g.fillRect(36, 92, w - 72, 74); g.fillStyle = '#1f2937'; g.fillText('500 kg', w / 2, 131);
    }).tex;
    const crateMat = std(0xffffff, { map: crateTex, roughness: 0.85 });
    const vehicles = { car: makeCar(), van: makeVan(), truck: makeTruck() };
    const crateSets = {};
    Object.entries(vehicles).forEach(([id, v]) => {
      const sp = SPEC[id], size = id === 'car' ? 0.82 : 0.9;
      crateSets[id] = sp.crateX.map(x => { const c = box(size, size, size, crateMat, x, sp.crateY + size / 2, 0); c.rotation.y = 0.04; v.add(c); return c; });
      v.visible = false; world.add(v);
    });

    // Impact burst: water spray and bits of plastic
    const N = 140, burstPos = new Float32Array(N * 3), burstVel = [];
    for (let i = 0; i < N; i++) burstVel.push([Math.random() * 3 - 4, 2 + Math.random() * 4.5, (Math.random() - 0.5) * 6]);
    const burstGeo = new THREE.BufferGeometry(); burstGeo.setAttribute('position', new THREE.BufferAttribute(burstPos, 3));
    const burst = new THREE.Points(burstGeo, new THREE.PointsMaterial({ color: 0xbfe6ff, size: 0.16, transparent: true, opacity: 0.9, depthWrite: false }));
    burst.visible = false; world.add(burst);
    const chips = [];
    const chipMat = std(0xfacc15, { roughness: 0.5 });
    for (let i = 0; i < 14; i++) { const c = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.05, 0.12), chipMat); c.visible = false; c.userData.v = [Math.random() * 2 - 3, 2 + Math.random() * 3, (Math.random() - 0.5) * 5, Math.random() * 8]; world.add(c); chips.push(c); }

    function resetBarrels() {
      barrels.forEach(b => { b.position.set(b.userData.x0, 0, b.userData.z0); b.scale.set(1, 1, 1); b.rotation.set(0, 0, 0); });
    }
    // The cushion squashes where the vehicle pushes in: rows in front shrink along x and bulge sideways
    function placeBarrels() {
      const W = SPEC[S.veh].W, depth = S.crush, total = 3 * (BR * 2 + 0.04);
      barrels.forEach(b => {
        const u = b.userData, inPath = Math.abs(u.z0) < W / 2 + BR * 0.6;
        const k = inPath ? 1 : Math.abs(u.z0) < W / 2 + BR * 2.2 ? 0.45 : 0.12;
        const squeeze = Math.min(0.62, (depth / total) * k * 1.4);
        const rowShift = depth * k * (1 - u.row / 3) * 0.95;
        b.position.x = u.x0 + rowShift * 0.6 + (depth * k) * (u.row / 3) * 0.2;
        b.scale.x = 1 - squeeze; b.scale.z = 1 + squeeze * 0.55;
        b.position.z = u.z0 + Math.sign(u.z0 || 0.001) * squeeze * 0.35;
        b.rotation.z = inPath ? -squeeze * 0.25 : 0;
      });
    }
    function placeBurst() {
      const t = S.burstT, on = t >= 0;
      burst.visible = on; chips.forEach(c => { c.visible = on; });
      if (!on) return;
      const x0 = BARRIER_X + 0.1, a = burstGeo.attributes.position.array;
      for (let i = 0; i < N; i++) { const v = burstVel[i]; a[i * 3] = x0 + v[0] * t * 0.7; a[i * 3 + 1] = 0.9 + v[1] * t - 4.9 * t * t * 0.7; a[i * 3 + 2] = v[2] * t * 0.7; if (a[i * 3 + 1] < 0.02) a[i * 3 + 1] = 0.02; }
      burstGeo.attributes.position.needsUpdate = true;
      burst.material.opacity = Math.max(0, 0.9 - t * 0.65);
      chips.forEach(c => { const v = c.userData.v; c.position.set(x0 + v[0] * t, Math.max(0.03, 1.0 + v[1] * t - 4.9 * t * t), v[2] * t); c.rotation.set(v[3] * t, v[3] * t * 0.7, 0); });
    }

    function placeVehicle() {
      Object.entries(vehicles).forEach(([id, v]) => { v.visible = id === S.veh; });
      const v = vehicles[S.veh];
      v.position.set(S.x, 0.08 * (S.x < 3.5 ? 1 : 0) + 0.002, 0);
      // a little nose dip while the cushion stops it
      v.rotation.z = S.crush > 0 && S.run ? -0.025 * Math.sin(Math.min(1, S.crush / S.crushMax) * Math.PI) : 0;
      crateSets[S.veh].forEach((c, i) => { c.visible = i < S.crates; });
      (wheels[S.veh] || []).forEach(w => { w.rotation.z = S.wheel; });
      radar.set(S.radar);
      board.set(S.board);
    }

    // ---------- Cameras ----------
    const fitV = new THREE.Vector3();
    function fitCam(dir, look, pts, top = 0.8) {
      const n = dir.clone().normalize();
      const place = d => { cam.position.copy(look).addScaledVector(n, d); cam.lookAt(look); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); };
      const fits = d => { place(d); return pts.every(p => { fitV.copy(p).project(cam); return fitV.z < 1 && Math.abs(fitV.x) < 0.94 && fitV.y > -0.92 && fitV.y < top; }); };
      let lo = 4, hi = 120;
      for (let i = 0; i < 22; i++) { const mid = (lo + hi) / 2; if (fits(mid)) hi = mid; else lo = mid; }
      place(hi);
    }
    const V = (x, y, z) => new THREE.Vector3(x, y, z);
    function aim(w, h) {
      cam.aspect = w / h;
      if (S.cam === 'chase') {
        const x = S.x, L = SPEC[S.veh].L;
        cam.position.set(x - L - 5.5, 3.0, 4.2); cam.lookAt(x + 6, 1.1, -0.4);
      } else if (S.cam === 'side') {
        fitCam(V(-0.55, 0.42, 1), V(BARRIER_X + 0.5, 1.3, 0), [V(BARRIER_X - 7, 0, 2.5), V(BARRIER_X - 7, 2.6, 0), V(WALL_X + 1.6, 5.6, -4.6), V(WALL_X + 1, 0, 4)], 0.86);
      } else {
        fitCam(V(-0.62, 0.42, 0.9), V(12.5, 3.4, -1), [V(-3.2, 0, 2), V(-3.2, 0, -2), V(-1, 2, 0), V(RADAR_X, 4.3, -TRACK_W / 2 - 1.3), V(WALL_X + 1.2, 5.7, -4.8), V(WALL_X + 1, 0, 3), V(BARRIER_X, 0, 2.6)], 0.8);
      }
      if (S.shake > 0) { const k = S.shake * 0.35; cam.position.x += (Math.random() - 0.5) * k; cam.position.y += (Math.random() - 0.5) * k; }
      cam.updateProjectionMatrix();
    }

    let size = { w: 0, h: 0 };
    function draw() {
      const host = S.host, area = S.area || { w: host.clientWidth, h: host.clientHeight };
      const w = Math.max(10, Math.floor(area.w)), h = Math.max(10, Math.floor(area.h));
      if (w !== size.w || h !== size.h) { renderer.setSize(w, h, false); renderer.domElement.style.width = `${w}px`; renderer.domElement.style.height = `${h}px`; size = { w, h }; }
      placeVehicle();
      placeBarrels();
      placeBurst();
      aim(w, h);
      renderer.render(scene, cam);
    }
    return { kind: 'gl', draw, resetBarrels, dispose: () => renderer.dispose(), _three: { scene, cam, renderer } };
  }

  // ---------- Flat 2D fallback: the same track, seen from the side ----------
  function makeFlat(host) {
    const c = document.createElement('canvas');
    c.className = 'view3d-canvas';
    host.appendChild(c);
    const ctx = c.getContext('2d');
    if (!ctx) return null;
    const COLORS = { car: '#e23b3b', van: '#f1f5f9', truck: '#0f9488' };
    function draw() {
      const area = S.area || { w: host.clientWidth, h: host.clientHeight };
      const dpr = Math.min(window.devicePixelRatio || 1, 2), w = Math.max(10, Math.floor(area.w)), h = Math.max(10, Math.floor(area.h));
      if (c.width !== w * dpr || c.height !== h * dpr) { c.width = w * dpr; c.height = h * dpr; c.style.width = `${w}px`; c.style.height = `${h}px`; }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const sky = ctx.createLinearGradient(0, 0, 0, h); sky.addColorStop(0, '#7cc0f5'); sky.addColorStop(1, '#e8f4ff');
      ctx.fillStyle = sky; ctx.fillRect(0, 0, w, h);
      const x0 = -5, x1 = BARRIER_X + 5, scale = w / (x1 - x0), gy = h * 0.68;
      const X = x => (x - x0) * scale, Y = y => gy - y * scale;
      ctx.fillStyle = '#6fae4b'; ctx.fillRect(0, gy, w, h - gy);
      ctx.fillStyle = '#3d4350'; ctx.fillRect(0, gy, w, 10);
      ctx.fillStyle = '#9aa4b2'; ctx.fillRect(X(-3.5), gy - 2, 7 * scale, 4);
      ctx.fillStyle = '#64748b'; ctx.fillRect(X(RADAR_X) - 2, Y(3.2), 4, 3.2 * scale);
      ctx.fillStyle = '#0b1220'; ctx.fillRect(X(RADAR_X) - 1.2 * scale, Y(4.2), 2.4 * scale, 1.3 * scale);
      ctx.fillStyle = '#fbbf24'; ctx.font = `800 ${Math.round(0.6 * scale)}px monospace`; ctx.textAlign = 'center'; ctx.fillText(S.radar || '–', X(RADAR_X), Y(3.25));
      const squeeze = Math.min(0.6, S.crush / 2.6);
      for (let r = 0; r < 3; r++) { ctx.fillStyle = '#facc15'; const bx = BARRIER_X + 0.42 + r * 0.88 + S.crush * (1 - r / 3) * 0.6; ctx.fillRect(X(bx - 0.42 * (1 - squeeze)), Y(1.05), 0.84 * (1 - squeeze) * scale, 1.05 * scale); }
      ctx.fillStyle = '#cbd5e1'; ctx.fillRect(X(BARRIER_X + 3.2), Y(2.4), 1.2 * scale, 2.4 * scale);
      const sp = SPEC[S.veh], L = sp.L, Hh = S.veh === 'van' ? 2.3 : S.veh === 'truck' ? 1.9 : 1.45;
      ctx.fillStyle = COLORS[S.veh]; ctx.strokeStyle = '#1f2937'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.rect(X(S.x - L / 2), Y(Hh), L * scale, (Hh - 0.3) * scale); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#16181d'; sp.wx.forEach(wx => { ctx.beginPath(); ctx.arc(X(S.x + wx), Y(sp.r), sp.r * scale, 0, Math.PI * 2); ctx.fill(); });
      ctx.fillStyle = '#c08a4e'; for (let i = 0; i < S.crates; i++) { const cx = S.x + sp.crateX[i]; ctx.fillRect(X(cx - 0.42), Y(sp.crateY + 0.84), 0.84 * scale, 0.84 * scale); }
      if (S.board) { ctx.fillStyle = '#0b1220'; ctx.fillRect(X(BARRIER_X + 1), Y(5.6), 5 * scale, 1.4 * scale); ctx.fillStyle = '#4ade80'; ctx.font = `800 ${Math.round(0.7 * scale)}px monospace`; ctx.fillText(S.board, X(BARRIER_X + 3.5), Y(4.55)); }
    }
    return { kind: 'flat', draw, resetBarrels() {} };
  }

  // ---------- Public API ----------
  const World = {
    S, TOW_END, RADAR_X, BARRIER_X, SPEC,
    init(host) {
      S.host = host;
      if (!S.gl && !S.flat) {
        S.gl = makeGL(host);
        if (!S.gl) S.flat = makeFlat(host);
        World.mode = S.gl ? 'gl' : 'flat';
      }
      return World.mode;
    },
    setArea(area) { S.area = area; World.redraw(); },
    show(on) {
      S.visible = !!on;
      if (S.host) S.host.style.visibility = on ? 'visible' : 'hidden';
      if (on) World.redraw(); else if (S.raf) { cancelAnimationFrame(S.raf); S.raf = 0; }
    },
    // o = { veh, crates }
    setup(o) {
      if (o.veh && o.veh !== S.veh && !S.run) S.veh = o.veh;
      if (o.crates !== undefined && !S.run) S.crates = o.crates;
      World.redraw();
    },
    setCam(mode) { S.cam = mode; World.redraw(); },
    setBoard(txt) { S.board = txt || ''; World.redraw(); },
    setRadar(txt) { S.radar = txt || ''; World.redraw(); },
    crash, park,
    stop() { stopRun(); },
    running: () => !!S.run,
    redraw() {
      if (!S.visible || S.raf) return;
      if (S.gl) S.gl.draw(); else if (S.flat) S.flat.draw();
    },
    mode: null
  };
  window.World = World;
})();
