// Spin Battle 3D view for the projector: hard two-tone cel shading (see art-styles/cel-shading-3d).
// Renders into its own WebGL canvas; games.js copies the picture onto the 2D game canvas, so labels and
// text still draw on top. If WebGL isn't available, window.Spin3D stays null and the flat 2D view is used.
(function () {
  'use strict';
  if (!window.THREE) return;
  const THREE = window.THREE;
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
    if (!renderer.getContext()) throw new Error('no webgl');
  } catch (e) { console.info('[Launch Party] No WebGL, using the flat spin battle view.'); return; }

  THREE.ColorManagement.enabled = false;
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
  const W = 960, H = 480;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(W, H, false);
  renderer.setClearColor('#23263a');

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(36, W / H, 0.1, 200);

  // ---------- hard two-tone material ----------
  const LIGHT = new THREE.Vector3(-0.7, 0.9, 0.4).normalize();   // side key light
  const mats = new Map();
  function mat(hex) {
    if (mats.has(hex)) return mats.get(hex);
    const m = new THREE.ShaderMaterial({
      uniforms: { uColor: { value: new THREE.Color(hex) }, uLight: { value: LIGHT } },
      vertexShader: 'varying vec3 vN; void main(){ vN = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(position,1.0); }',
      fragmentShader: 'uniform vec3 uColor, uLight; varying vec3 vN; void main(){ vec3 n = normalize(vN); if (!gl_FrontFacing) n = -n; float ndl = dot(n, uLight) * 0.5 + 0.5; float lit = step(0.55, ndl); gl_FragColor = vec4(mix(uColor * 0.55, uColor, lit), 1.0); }',
    });
    mats.set(hex, m); return m;
  }
  const shadowMat = new THREE.MeshBasicMaterial({ color: '#000000', transparent: true, opacity: 0.22, depthWrite: false });

  // ---------- arena ----------
  let arenaKey = '', arena = null, depthOf = () => 0;
  function buildArena(L) {
    const key = `${L.R}|${L.bowl}`;
    if (key === arenaKey) return;
    arenaKey = key;
    if (arena) scene.remove(arena);
    arena = new THREE.Group();
    const R = L.R, depth = L.bowl > 2 ? 0.7 : 0.3;
    depthOf = (r) => depth * Math.min(1, (r / R) ** 2);
    const prof = [];
    for (let i = 0; i <= 24; i++) { const r = (R * i) / 24; prof.push(new THREE.Vector2(r, depthOf(r))); }
    const bowl = new THREE.Mesh(new THREE.LatheGeometry(prof, 64), mat('#efe3c4'));
    bowl.material.side = THREE.DoubleSide; arena.add(bowl);
    for (const f of [0.33, 0.66]) {   // painted rings on the bowl
      const r = R * f, ring = new THREE.Mesh(new THREE.TorusGeometry(r, 0.025, 6, 80), mat('#c9b98f'));
      ring.rotation.x = Math.PI / 2; ring.position.y = depthOf(r) + 0.01; arena.add(ring);
    }
    // The wall: a red band with a cream lip, all the way around.
    const wallH = 0.55, wall = new THREE.Mesh(new THREE.CylinderGeometry(R + 0.18, R + 0.18, wallH, 72, 1, true), mat('#d4472c'));
    wall.position.y = depth + wallH / 2 - 0.05; wall.material.side = THREE.DoubleSide; arena.add(wall);
    const lip = new THREE.Mesh(new THREE.TorusGeometry(R + 0.18, 0.12, 8, 72), mat('#f2c230'));
    lip.rotation.x = Math.PI / 2; lip.position.y = depth + wallH - 0.05; arena.add(lip);
    scene.add(arena);
    // Camera: in front and above, so the whole bowl fits the screen and the tops show their sides.
    camera.position.set(0, R * 1.95, R * 2.35);
    camera.lookAt(0, 0, R * 0.1);
    camera.updateMatrixWorld();
  }

  // ---------- tops, built from the player's three parts ----------
  const RING_COL = { Spiky: '#d4472c', Balanced: '#7a4fb0', Round: '#2f6db3' };
  const WEIGHT = { Light: ['#ece6d6', 0.05], Medium: ['#b9b3a4', 0.08], Heavy: ['#55555e', 0.12] };
  function emojiSprite(e) {
    const c = document.createElement('canvas'); c.width = c.height = 96;
    const g = c.getContext('2d');
    g.beginPath(); g.arc(48, 48, 40, 0, 7); g.fillStyle = '#fff'; g.fill(); g.lineWidth = 6; g.strokeStyle = '#1b1b1b'; g.stroke();
    g.font = '52px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(e, 48, 52);
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthTest: false }));
    s.scale.set(0.62, 0.62, 1); s.renderOrder = 10; return s;
  }
  function buildTop(kt, avatar) {
    const [ring, wt, tip] = kt, scale = 0.85 + wt.m * 0.15, R = 0.35 * scale;
    const root = new THREE.Group(), lean = new THREE.Group(), spinG = new THREE.Group();
    root.add(lean); lean.add(spinG);
    // tip (the point it spins on is at y = 0)
    let tipMesh;
    if (tip.name === 'Sharp') { tipMesh = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.18, 12), mat('#9a9a9a')); tipMesh.rotation.x = Math.PI; tipMesh.position.y = 0.09; }
    else if (tip.name === 'Ball') { tipMesh = new THREE.Mesh(new THREE.SphereGeometry(0.075, 14, 10), mat('#9a9a9a')); tipMesh.position.y = 0.075; }
    else { tipMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.08, 16), mat('#9a9a9a')); tipMesh.position.y = 0.04; }
    spinG.add(tipMesh);
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.12, 10), mat('#7d7a72')); shaft.position.y = 0.2; spinG.add(shaft);
    // weight disk
    const [wcol, wh] = WEIGHT[wt.name];
    const disk = new THREE.Mesh(new THREE.CylinderGeometry(R * 0.78, R * 0.7, wh, 24), mat(wcol)); disk.position.y = 0.2 + wh / 2; spinG.add(disk);
    // attack ring
    const ry = 0.2 + wh + 0.05, col = RING_COL[ring.name];
    let ringMesh;
    if (ring.name === 'Spiky') {
      const sh = new THREE.Shape();
      for (let i = 0; i < 16; i++) { const rr = i % 2 ? R * 1.3 : R * 0.88, a = (i / 16) * Math.PI * 2; i ? sh.lineTo(Math.cos(a) * rr, Math.sin(a) * rr) : sh.moveTo(Math.cos(a) * rr, Math.sin(a) * rr); }
      ringMesh = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.09, bevelEnabled: false }), mat(col));
      ringMesh.rotation.x = -Math.PI / 2; ringMesh.position.y = ry - 0.045;
    } else if (ring.name === 'Balanced') {
      ringMesh = new THREE.Mesh(new THREE.CylinderGeometry(R * 1.08, R * 1.02, 0.1, 8), mat(col)); ringMesh.position.y = ry;
    } else {
      ringMesh = new THREE.Mesh(new THREE.TorusGeometry(R * 0.95, 0.075, 10, 32), mat(col)); ringMesh.rotation.x = Math.PI / 2; ringMesh.position.y = ry;
    }
    spinG.add(ringMesh);
    // A yellow stripe and a cap make the spin easy to see.
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(R * 0.9, 0.04, 0.09), mat('#f2c230')); stripe.position.set(R * 0.45, ry + 0.07, 0); spinG.add(stripe);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 0.08, 12), mat('#f4ead2')); cap.position.y = ry + 0.09; spinG.add(cap);
    const shadow = new THREE.Mesh(new THREE.CircleGeometry(R * 1.05, 24), shadowMat); shadow.rotation.x = -Math.PI / 2; shadow.position.y = 0.012; root.add(shadow);
    const label = emojiSprite(avatar); label.position.y = 1.05; root.add(label);
    root.userData = { lean, spinG, label, shadow, h: ry + 0.12 };
    return root;
  }

  let tops = [];
  function setTops(list) {   // list: [{ kt, avatar }]
    for (const t of tops) scene.remove(t);
    tops = list.map((x) => { const g = buildTop(x.kt, x.avatar); scene.add(g); return g; });
  }
  function clearTops() { setTops([]); }

  // pose one top. fall: 0 = standing, 1 = lying on its side.
  const UP = new THREE.Vector3(0, 1, 0), axis = new THREE.Vector3();
  function pose(i, x, y, ang, tilt, prec, fall) {
    const g = tops[i]; if (!g) return;
    const r = Math.hypot(x, y);
    g.position.set(x, depthOf(r), y);
    const lean = Math.min(1.45, tilt + fall * 1.4);
    axis.set(Math.sin(prec), 0, -Math.cos(prec)).normalize();
    g.userData.lean.quaternion.setFromAxisAngle(axis, lean);
    g.userData.spinG.rotation.y = ang;
    g.userData.label.material.opacity = fall > 0 ? 0.45 : 1;
    g.userData.label.position.set(Math.cos(prec) * lean * 0.35, 1.05 - fall * 0.45, Math.sin(prec) * lean * 0.35);
    g.userData.shadow.visible = fall < 0.5;
  }

  const v = new THREE.Vector3();
  function project(x, y, up = 1.2) {
    v.set(x, depthOf(Math.hypot(x, y)) + up, y).project(camera);
    return [(v.x * 0.5 + 0.5) * W, (-v.y * 0.5 + 0.5) * H];
  }
  function render() { renderer.render(scene, camera); return renderer.domElement; }

  function showTops(on) { for (const t of tops) t.visible = on; }
  window.Spin3D = { arena: buildArena, setTops, clearTops, showTops, pose, project, render, count: () => tops.length, owner: null };
})();
