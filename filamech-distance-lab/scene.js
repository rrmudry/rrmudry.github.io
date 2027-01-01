/* Robot Walk Lab: 3D Filamech scene (Kit Manual Page aesthetic) + 2D HTML5 Canvas fallback.
   Math convention: +x = East, -x = West, +y = North, -y = South.
   Three.js mapping: math (x, y) -> world (x, 0, -y).
   Filamech forward axis (from motion.js): (sin(heading), 0, cos(heading)). */
import * as THREE from 'three';
import { GLTFLoader } from './vendor/GLTFLoader.js';
import { HumanoidController } from './motion.js';

const GLB_BASE = './glb/';

function makeCanvasTexture(w, h, draw, aniso = 8) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = aniso;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.magFilter = THREE.LinearFilter;
  return t;
}

function themeColors(dark) {
  return dark
    ? {
        bg: 0x121412,
        fog: 0x121412,
        paper: '#161816',
        horizon: '#121412',
        lane: '#1f221f',
        line: '#343831',
        lineMajor: '#555a50',
        ink: '#f3f2ec',
        muted: '#b5b4ac',
        blue: '#4eb3ff',
        orange: '#ff6442',
        green: '#34d399',
        rim: 0x99b8d4,
        hemiSky: 0xf4f4ee,
        hemiGround: 0x262925,
        sun: 2.15,
        shadowOp: 0.45
      }
    : {
        bg: 0xdcd8cb,
        fog: 0xdcd8cb,
        paper: '#e9e6db',
        horizon: '#dcd8cb',
        lane: '#f3f2ec',
        line: '#c9c7be',
        lineMajor: '#55584f',
        ink: '#1f221e',
        muted: '#55584f',
        blue: '#145da0',
        orange: '#ee4b2a',
        green: '#1c7c54',
        rim: 0xd9e1e8,
        hemiSky: 0xffffff,
        hemiGround: 0xb9b2a0,
        sun: 2.25,
        shadowOp: 0.24
      };
}

/* Horizontal 3D folded-paper tabletop texture (single draw call, zero live SVG blur/blend overhead) */
function drawPaperTable(dark, aniso = 4) {
  const S = 1024;
  return makeCanvasTexture(S, S, (g, W, H) => {
    // Base warm bone / dark drafting paper
    g.fillStyle = dark ? '#181a18' : '#e9e6db';
    g.fillRect(0, 0, W, H);

    // Subtle 3-panel vertical folds (max ~6% darkening so creases feel horizontal & flat)
    const vGrad = g.createLinearGradient(0, 0, W, 0);
    if (dark) {
      vGrad.addColorStop(0.0, 'rgba(0,0,0,0.0)');
      vGrad.addColorStop(0.328, 'rgba(0,0,0,0.14)');
      vGrad.addColorStop(0.332, 'rgba(255,255,255,0.04)');
      vGrad.addColorStop(0.5, 'rgba(255,255,255,0.02)');
      vGrad.addColorStop(0.664, 'rgba(255,255,255,0.035)');
      vGrad.addColorStop(0.668, 'rgba(0,0,0,0.14)');
      vGrad.addColorStop(1.0, 'rgba(0,0,0,0.0)');
    } else {
      vGrad.addColorStop(0.0, 'rgba(0,0,0,0.0)');
      vGrad.addColorStop(0.328, 'rgba(0,0,0,0.055)');
      vGrad.addColorStop(0.332, 'rgba(255,255,255,0.28)');
      vGrad.addColorStop(0.5, 'rgba(255,255,255,0.16)');
      vGrad.addColorStop(0.664, 'rgba(255,255,255,0.24)');
      vGrad.addColorStop(0.668, 'rgba(0,0,0,0.06)');
      vGrad.addColorStop(1.0, 'rgba(0,0,0,0.0)');
    }
    g.fillStyle = vGrad;
    g.fillRect(0, 0, W, H);

    // Subtle horizontal fold crease across the middle of the sheet
    const hGrad = g.createLinearGradient(0, 0, 0, H);
    if (dark) {
      hGrad.addColorStop(0.46, 'rgba(0,0,0,0)');
      hGrad.addColorStop(0.525, 'rgba(255,255,255,0.045)');
      hGrad.addColorStop(0.531, 'rgba(0,0,0,0.16)');
      hGrad.addColorStop(0.58, 'rgba(0,0,0,0)');
    } else {
      hGrad.addColorStop(0.46, 'rgba(0,0,0,0)');
      hGrad.addColorStop(0.525, 'rgba(255,255,255,0.3)');
      hGrad.addColorStop(0.531, 'rgba(0,0,0,0.058)');
      hGrad.addColorStop(0.58, 'rgba(0,0,0,0)');
    }
    g.fillStyle = hGrad;
    g.fillRect(0, 0, W, H);

    // Faint drafting mat sub-grid to reinforce horizontal 3D perspective receding to the horizon
    g.strokeStyle = dark ? 'rgba(255,255,255,0.04)' : 'rgba(31,34,30,0.055)';
    g.lineWidth = 1.5;
    for (let i = 0; i <= 16; i++) {
      const p = (i / 16) * W;
      g.beginPath(); g.moveTo(p, 0); g.lineTo(p, H); g.stroke();
      g.beginPath(); g.moveTo(0, p); g.lineTo(W, p); g.stroke();
    }

    // Subtle baked paper fiber speckle (cheap single-texture cost!)
    let seed = 1337;
    const rand = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
    for (let i = 0; i < 6500; i++) {
      const alpha = rand() * (dark ? 0.035 : 0.032);
      g.fillStyle = dark ? `rgba(255,255,245,${alpha})` : `rgba(45,42,34,${alpha})`;
      g.fillRect(rand() * W, rand() * H, 2, 2);
    }
  }, aniso);
}

/* Soft radial contact shadow disc (replaces expensive 100k-tri shadow map pass on Chromebooks) */
function makeContactShadowTex() {
  return makeCanvasTexture(128, 128, (g, W, H) => {
    const gr = g.createRadialGradient(W / 2, H / 2, 8, W / 2, H / 2, W / 2);
    gr.addColorStop(0, 'rgba(31,34,30,0.38)');
    gr.addColorStop(0.55, 'rgba(31,34,30,0.16)');
    gr.addColorStop(1, 'rgba(31,34,30,0)');
    g.fillStyle = gr;
    g.fillRect(0, 0, W, H);
  }, 1);
}

function draw1DFloor(dark, aniso = 8, maxTex = 4096) {
  const c = themeColors(dark);
  const tw = Math.min(4096, maxTex);
  const th = Math.round(tw / 4);
  const k = tw / 2048;
  return makeCanvasTexture(tw, th, (g, W, H) => {
    g.clearRect(0, 0, W, H);
    // Warm lit paper strip sitting on the folded sheet
    g.fillStyle = c.lane;
    g.fillRect(10 * k, H * 0.14, W - 20 * k, H * 0.72);
    g.strokeStyle = c.ink;
    g.lineWidth = 5 * k;
    g.strokeRect(10 * k, H * 0.14, W - 20 * k, H * 0.72);

    const toPx = x => ((x + 9.5) / 19) * W;
    // Dotted half-meter technical ticks
    g.strokeStyle = c.line;
    g.lineWidth = 2 * k;
    g.setLineDash([7 * k, 7 * k]);
    for (let x = -8.5; x <= 8.5; x += 1) {
      const px = toPx(x);
      g.beginPath();
      g.moveTo(px, H * 0.14);
      g.lineTo(px, H * 0.86);
      g.stroke();
    }
    g.setLineDash([]);

    // Meter lines & crisp monospace labels
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    for (let m = -8; m <= 8; m++) {
      const px = toPx(m);
      const isZero = m === 0;
      const isEven = m % 2 === 0;
      g.strokeStyle = isZero ? c.green : isEven ? c.lineMajor : c.line;
      g.lineWidth = (isZero ? 9 : isEven ? 3.5 : 2) * k;
      g.beginPath();
      g.moveTo(px, H * 0.14);
      g.lineTo(px, H * 0.86);
      g.stroke();

      const label = m > 0 ? `+${m}` : String(m).replace('-', '−');
      g.font = `700 ${(isZero ? 48 : 38) * k}px "JetBrains Mono", Consolas, monospace`;
      g.fillStyle = isZero ? c.green : c.ink;
      g.fillText(label, px, H * 0.935);
      g.font = `700 ${(isZero ? 36 : 28) * k}px "JetBrains Mono", Consolas, monospace`;
      g.fillText(label, px, H * 0.075);
    }

    // Technical axis labels
    g.font = `700 ${34 * k}px "JetBrains Mono", Consolas, monospace`;
    g.fillStyle = c.muted;
    g.textAlign = 'left';
    g.fillText('← WEST (−)', 46 * k, H * 0.235);
    g.textAlign = 'right';
    g.fillText('EAST (+) →', W - 46 * k, H * 0.235);

    g.textAlign = 'center';
    g.fillStyle = c.green;
    g.font = `700 ${28 * k}px "JetBrains Mono", Consolas, monospace`;
    g.fillText('0m START', toPx(0), H * 0.215);
  }, aniso);
}

function draw2DFloor(dark, aniso = 8, maxTex = 2048) {
  const c = themeColors(dark);
  const sz = Math.min(2048, maxTex);
  const k = sz / 1536;
  return makeCanvasTexture(sz, sz, (g, W, H) => {
    g.clearRect(0, 0, W, H);
    const toPx = v => ((v + 7) / 14) * W;
    const p0 = toPx(-6), p1 = toPx(6);

    g.fillStyle = c.lane;
    g.fillRect(p0, p0, p1 - p0, p1 - p0);

    for (let m = -6; m <= 6; m++) {
      const p = toPx(m);
      const isAxis = m === 0;
      g.strokeStyle = isAxis ? c.green : c.line;
      g.lineWidth = (isAxis ? 6.5 : 2.5) * k;
      g.beginPath(); g.moveTo(p, p0); g.lineTo(p, p1); g.stroke();
      g.beginPath(); g.moveTo(p0, p); g.lineTo(p1, p); g.stroke();
    }

    g.strokeStyle = c.ink;
    g.lineWidth = 6 * k;
    g.strokeRect(p0, p0, p1 - p0, p1 - p0);

    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.font = `700 ${32 * k}px "JetBrains Mono", Consolas, monospace`;
    for (let m = -6; m <= 6; m += 2) {
      const px = toPx(m);
      g.fillStyle = m === 0 ? c.green : c.ink;
      const lbl = m > 0 ? `+${m}` : String(m).replace('-', '−');
      g.fillText(lbl, px, p1 + 36 * k);
      g.fillText(lbl, p0 - 42 * k, toPx(-m));
    }

    g.fillStyle = c.green;
    g.beginPath(); g.arc(toPx(0), toPx(0), 20 * k, 0, Math.PI * 2); g.fill();
    g.font = `700 ${28 * k}px "JetBrains Mono", Consolas, monospace`;
    g.fillText('START', toPx(0), toPx(0) + 46 * k);

    g.font = `700 ${44 * k}px "JetBrains Mono", Consolas, monospace`;
    g.fillStyle = c.ink;
    g.fillText('NORTH (+Y)', W / 2, 54 * k);
    g.fillText('SOUTH (−Y)', W / 2, H - 30 * k);
    g.save(); g.translate(42 * k, H / 2); g.rotate(-Math.PI / 2); g.fillText('WEST (−X)', 0, 0); g.restore();
    g.save(); g.translate(W - 42 * k, H / 2); g.rotate(Math.PI / 2); g.fillText('EAST (+X)', 0, 0); g.restore();
  }, aniso);
}

function buildWalkSegments(waypoints, mode) {
  if (!waypoints || waypoints.length < 2) return [];
  const segs = [];
  if (mode === '1d') {
    for (let i = 0; i < waypoints.length - 1; i++) {
      const a = waypoints[i], b = waypoints[i + 1];
      const zLane = i === 0 ? 0 : Math.min(1.05, i * 0.44);
      const prevZ = i === 0 ? 0 : Math.min(1.05, (i - 1) * 0.44);
      if (i > 0 && Math.abs(zLane - prevZ) > 0.01) {
        segs.push({ x0: a.x, z0: prevZ, x1: a.x, z1: zLane, isConnector: true });
      }
      segs.push({ x0: a.x, z0: zLane, x1: b.x, z1: zLane, isConnector: false });
    }
  } else {
    for (let i = 0; i < waypoints.length - 1; i++) {
      const a = waypoints[i], b = waypoints[i + 1];
      segs.push({ x0: a.x, z0: -a.y, x1: b.x, z1: -b.y, isConnector: false });
    }
  }
  return segs.map(s => ({ ...s, len: Math.hypot(s.x1 - s.x0, s.z1 - s.z0) })).filter(s => s.len > 1e-4);
}

/* Pick unit normal (nx, nz) perpendicular to START -> B that projects cleanly into open space
   away from the blue path waypoints (so the CAD readout is never obscured by the robot or path). */
function pickClearNormal(bx, bz, waypoints) {
  const len = Math.hypot(bx, bz);
  if (len < 1e-4) return { nx: 0, nz: 1 };
  const ux = bx / len, uz = bz / len;
  const n1 = { nx: uz, nz: -ux };
  const n2 = { nx: -uz, nz: ux };
  const mx = bx / 2, mz = bz / 2;
  const score = n => {
    const px = mx + n.nx * 1.25, pz = mz + n.nz * 1.25;
    let dSum = 0;
    const pts = (waypoints || []).slice(1, -1);
    if (!pts.length) {
      // No bend yet: keep extension line slightly toward open upper-left / camera side
      return pz * 0.2 - Math.abs(px) * 0.05;
    }
    for (const w of pts) {
      const wx = w.x, wz = -w.y;
      dSum += (px - wx) ** 2 + (pz - wz) ** 2;
    }
    // Slight preference to stay inside the 6 m grid bounds
    const oob = Math.max(0, Math.abs(px) - 5.8) + Math.max(0, Math.abs(pz) - 5.8);
    return dSum - oob * 8;
  };
  return score(n1) >= score(n2) ? n1 : n2;
}

/* Crisp flat CAD dimension plaque canvas texture (redrawn only when rounded reading changes) */
function makePlaqueCanvas() {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 96;
  return { c, g: c.getContext('2d') };
}
function paintPlaque(ctxObj, label, dark) {
  const { c, g } = ctxObj;
  const W = c.width, H = c.height;
  g.clearRect(0, 0, W, H);
  g.fillStyle = dark ? '#1f221f' : '#f3f2ec';
  g.strokeStyle = dark ? '#f3f2ec' : '#1f221e';
  g.lineWidth = 6;
  g.fillRect(6, 6, W - 12, H - 12);
  g.strokeRect(6, 6, W - 12, H - 12);
  g.fillStyle = dark ? '#f3f2ec' : '#1f221e';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.font = '700 46px "JetBrains Mono", Consolas, monospace';
  g.fillText(label, W / 2, H / 2 + 2);
}

/* Flat ribbon geometry lying in XZ plane so rotation.y spins cleanly on the floor */
function makeFlatPlane(w, d) {
  const g = new THREE.PlaneGeometry(w, d);
  g.rotateX(-Math.PI / 2);
  return g;
}

/* Flat notched drafting chevron shape pointing +x in XZ plane */
function makeChevronGeo(len = 0.48, halfW = 0.22, notch = 0.12) {
  const s = new THREE.Shape();
  s.moveTo(len, 0);
  s.lineTo(0, halfW);
  s.lineTo(notch, 0);
  s.lineTo(0, -halfW);
  s.closePath();
  const geo = new THREE.ShapeGeometry(s);
  geo.rotateX(-Math.PI / 2);
  return geo;
}

/* Flat technical origin reticle (replaces chunky 3D flagpole) */
function makeStartReticle(dark) {
  const c = themeColors(dark);
  const g = new THREE.Group();
  const mat = new THREE.MeshBasicMaterial({ color: c.green, side: THREE.DoubleSide, transparent: true, depthWrite: false });
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.19, 0.27, 40), mat);
  ring.rotation.x = -Math.PI / 2;
  const dot = new THREE.Mesh(new THREE.CircleGeometry(0.065, 24), mat);
  dot.rotation.x = -Math.PI / 2;
  const tickH = new THREE.Mesh(new THREE.PlaneGeometry(0.76, 0.045), mat);
  tickH.rotation.x = -Math.PI / 2;
  const tickV = new THREE.Mesh(new THREE.PlaneGeometry(0.045, 0.76), mat);
  tickV.rotation.x = -Math.PI / 2;
  g.add(ring, dot, tickH, tickV);
  g.position.y = 0.014;
  return { group: g, mat };
}

/* Flat technical drafting dimension arrow (unlit, crisp, printed on the paper sheet) */
function makeArrow3D(color) {
  const group = new THREE.Group();
  const mat = new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide, depthWrite: false });

  const shaft = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.12), mat);
  shaft.rotation.x = -Math.PI / 2;

  const headGeo = makeChevronGeo(0.5, 0.23, 0.13);
  const head = new THREE.Mesh(headGeo, mat);

  // Perpendicular CAD witness tick at the START tail
  const tailTick = new THREE.Mesh(new THREE.PlaneGeometry(0.055, 0.36), mat);
  tailTick.rotation.x = -Math.PI / 2;

  // Flat concentric double ring + crosshair for 0 m displacement
  const zeroGroup = new THREE.Group();
  const zOuter = new THREE.Mesh(new THREE.RingGeometry(0.31, 0.4, 40), mat);
  zOuter.rotation.x = -Math.PI / 2;
  const zInner = new THREE.Mesh(new THREE.RingGeometry(0.13, 0.19, 32), mat);
  zInner.rotation.x = -Math.PI / 2;
  const zX = new THREE.Mesh(new THREE.PlaneGeometry(0.96, 0.045), mat);
  zX.rotation.x = -Math.PI / 2;
  const zZ = new THREE.Mesh(new THREE.PlaneGeometry(0.045, 0.96), mat);
  zZ.rotation.x = -Math.PI / 2;
  zeroGroup.add(zOuter, zInner, zX, zZ);
  zeroGroup.visible = false;

  group.add(shaft, head, tailTick, zeroGroup);
  group.visible = false;

  return {
    group,
    mat,
    update(start, end) {
      const dx = end.x - start.x, dz = end.z - start.z;
      const len = Math.hypot(dx, dz);
      if (len < 0.05) {
        shaft.visible = head.visible = tailTick.visible = false;
        zeroGroup.visible = true;
        zeroGroup.position.set(start.x, 0.028, start.z);
        group.rotation.y = 0;
        group.position.set(0, 0, 0);
        group.visible = true;
        return;
      }
      zeroGroup.visible = false;
      shaft.visible = head.visible = tailTick.visible = true;
      const headLen = Math.min(0.5, len * 0.48);
      const shaftLen = Math.max(0.04, len - headLen + 0.11 * (headLen / 0.5));
      group.position.set(start.x, 0.028, start.z);
      group.rotation.y = Math.atan2(-dz, dx);
      tailTick.position.set(0, 0, 0);
      shaft.scale.set(shaftLen, 1, 1);
      shaft.position.set(shaftLen / 2, 0, 0);
      head.scale.set(headLen / 0.5, 1, headLen / 0.5);
      head.position.set(len - headLen, 0, 0);
      group.visible = true;
    },
    hide() { group.visible = false; }
  };
}

export async function make3D(host, onBootProgress) {
  // Auto-detect Chromebooks / low-core laptops so 100k-tri Filamech models stay smooth
  const isLowPower = /CrOS/i.test(navigator.userAgent) || (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4);
  const dprCap = isLowPower ? 1.25 : 2.5;
  const texCap1D = isLowPower ? 2048 : 4096;
  const texCap2D = isLowPower ? 1024 : 2048;

  // Opaque renderer (alpha: false) avoids expensive CSS blend compositing on Chromebooks!
  const renderer = new THREE.WebGLRenderer({ antialias: !isLowPower, alpha: false, powerPreference: isLowPower ? 'low-power' : 'default' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, dprCap));
  renderer.shadowMap.enabled = !isLowPower;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.02;
  const maxAniso = Math.min(isLowPower ? 4 : 16, renderer.capabilities.getMaxAnisotropy?.() || 8);
  const maxTex = renderer.capabilities.maxTextureSize || 4096;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xdcd8cb);
  scene.fog = new THREE.Fog(0xdcd8cb, 26, 62);
  const camera = new THREE.PerspectiveCamera(38, 1.5, 0.1, 120);

  const hemi = new THREE.HemisphereLight(0xffffff, 0xb9b2a0, 1.2);
  scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xfffaf0, 2.25);
  sun.position.set(6, 12, 9);
  if (!isLowPower) {
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    Object.assign(sun.shadow.camera, { left: -12, right: 12, top: 10, bottom: -10, near: 1, far: 36 });
    sun.shadow.bias = -0.0004;
    sun.shadow.normalBias = 0.02;
  }
  scene.add(sun);
  const rim = new THREE.DirectionalLight(0xd9e1e8, 0.8);
  rim.position.set(-7, 5, -6);
  scene.add(rim);

  let isDark = false;
  let mode = '1d';
  let W = 640, H = 480;

  // Horizontal 3D folded-paper tabletop plane receding in perspective to the horizon!
  let paperTex = drawPaperTable(false, maxAniso);
  const paperFloor = new THREE.Mesh(
    new THREE.PlaneGeometry(78, 60),
    new THREE.MeshBasicMaterial({ map: paperTex })
  );
  paperFloor.rotation.x = -Math.PI / 2;
  paperFloor.position.y = -0.025;
  paperFloor.renderOrder = -3;
  scene.add(paperFloor);

  // Real shadow catcher (desktop) OR ultra-cheap contact shadow disc (Chromebooks)
  let shadowFloor = null;
  let contactShadow = null;
  if (!isLowPower) {
    shadowFloor = new THREE.Mesh(
      new THREE.PlaneGeometry(40, 32),
      new THREE.ShadowMaterial({ opacity: 0.22 })
    );
    shadowFloor.rotation.x = -Math.PI / 2;
    shadowFloor.position.y = -0.01;
    shadowFloor.receiveShadow = true;
    shadowFloor.renderOrder = -2;
    scene.add(shadowFloor);
  } else {
    contactShadow = new THREE.Mesh(
      makeFlatPlane(1.28, 1.28),
      new THREE.MeshBasicMaterial({ map: makeContactShadowTex(), transparent: true, depthWrite: false })
    );
    contactShadow.position.y = 0.008;
    contactShadow.renderOrder = 0;
    scene.add(contactShadow);
  }

  // Drafting sheet floor planes (transparent borders, lit paper grid interior)
  let tex1d = draw1DFloor(false, maxAniso, Math.min(maxTex, texCap1D));
  let tex2d = draw2DFloor(false, maxAniso, Math.min(maxTex, texCap2D));
  const floor1d = new THREE.Mesh(
    new THREE.PlaneGeometry(19, 5.2),
    new THREE.MeshStandardMaterial({ map: tex1d, transparent: true, depthWrite: false, roughness: 0.96 })
  );
  floor1d.rotation.x = -Math.PI / 2;
  floor1d.receiveShadow = true;
  floor1d.renderOrder = -1;
  scene.add(floor1d);

  const floor2d = new THREE.Mesh(
    new THREE.PlaneGeometry(14, 14),
    new THREE.MeshStandardMaterial({ map: tex2d, transparent: true, depthWrite: false, roughness: 0.96 })
  );
  floor2d.rotation.x = -Math.PI / 2;
  floor2d.receiveShadow = true;
  floor2d.visible = false;
  floor2d.renderOrder = -1;
  scene.add(floor2d);

  function setTreeOrder(obj, order) {
    obj.traverse(n => { if (n.isMesh) n.renderOrder = order; });
  }

  const startReticle = makeStartReticle(false);
  startReticle.group.position.set(0, 0.014, 0);
  setTreeOrder(startReticle.group, 1);
  scene.add(startReticle.group);

  // Flat drafting target reticle (Step 4 Mission Dispatch)
  const targetMat = new THREE.MeshBasicMaterial({ color: 0xee4b2a, side: THREE.DoubleSide, transparent: true, depthWrite: false });
  const targetGroup = new THREE.Group();
  const targetOuter = new THREE.Mesh(new THREE.RingGeometry(0.42, 0.52, 40), targetMat);
  targetOuter.rotation.x = -Math.PI / 2;
  const targetInner = new THREE.Mesh(new THREE.RingGeometry(0.16, 0.23, 32), targetMat);
  targetInner.rotation.x = -Math.PI / 2;
  const tTickA = new THREE.Mesh(new THREE.PlaneGeometry(1.24, 0.05), targetMat);
  tTickA.rotation.x = -Math.PI / 2;
  const tTickB = new THREE.Mesh(new THREE.PlaneGeometry(0.05, 1.24), targetMat);
  tTickB.rotation.x = -Math.PI / 2;
  targetGroup.add(targetOuter, targetInner, tTickA, tTickB);
  targetGroup.position.y = 0.022;
  setTreeOrder(targetGroup, 4);
  targetGroup.visible = false;
  scene.add(targetGroup);

  // Distance path (flat unlit drafting blueprint ribbon + leg chevrons)
  const trailGroup = new THREE.Group();
  scene.add(trailGroup);
  const trailMat = new THREE.MeshBasicMaterial({ color: 0x145da0, side: THREE.DoubleSide, transparent: true, depthWrite: false });
  const chevGeo = makeChevronGeo(0.32, 0.16, 0.09);

  // Crisp hollow finish waypoint ring under the robot's stop point
  const finishDot = new THREE.Group();
  const finishOuter = new THREE.Mesh(new THREE.RingGeometry(0.12, 0.22, 32), trailMat);
  finishOuter.rotation.x = -Math.PI / 2;
  const finishFillMat = new THREE.MeshBasicMaterial({ color: 0xf3f2ec, side: THREE.DoubleSide, transparent: true, depthWrite: false });
  const finishFill = new THREE.Mesh(new THREE.CircleGeometry(0.125, 24), finishFillMat);
  finishFill.rotation.x = -Math.PI / 2;
  finishDot.add(finishFill, finishOuter);
  finishDot.position.y = 0.021;
  setTreeOrder(finishDot, 3);
  finishDot.visible = false;
  scene.add(finishDot);

  // Displacement arrow (safety orange-red flat CAD vector)
  const dispArrow = makeArrow3D(0xee4b2a);
  dispArrow.mat.transparent = true;
  setTreeOrder(dispArrow.group, 5);
  scene.add(dispArrow.group);

  // Kit Manual CAD Extension-Line Dimension Tool (projects readout cleanly off the robot!)
  const CAD_MAX = 12, CAD_OFF = 1.18, CAD_GAP = 0.24, CAD_OVER = 0.24;
  const cadGroup = new THREE.Group();
  const cadInkMat = new THREE.MeshBasicMaterial({ color: 0x1f221e, side: THREE.DoubleSide, transparent: true, depthWrite: false });
  const cadAccentMat = new THREE.MeshBasicMaterial({ color: 0xee4b2a, side: THREE.DoubleSide, transparent: true, depthWrite: false });
  const unitBarGeo = makeFlatPlane(1, 1);
  const cadNeedleGeo = makeChevronGeo(0.36, 0.11, 0.04);

  const extA = new THREE.Mesh(unitBarGeo, cadInkMat);
  const extB = new THREE.Mesh(unitBarGeo, cadInkMat);
  const dimLine = new THREE.Mesh(unitBarGeo, cadInkMat);
  const headA = new THREE.Mesh(cadNeedleGeo, cadInkMat);
  const headB = new THREE.Mesh(cadNeedleGeo, cadInkMat);
  const ticksGroup = new THREE.Group();

  // Centered CAD dimension plaque (only redrawn when rounded 0.1 m string changes!)
  const plaqueObj = makePlaqueCanvas();
  paintPlaque(plaqueObj, '2.2 m', false);
  const plaqueTex = new THREE.CanvasTexture(plaqueObj.c);
  plaqueTex.colorSpace = THREE.SRGBColorSpace;
  plaqueTex.anisotropy = maxAniso;
  const plaqueMat = new THREE.MeshBasicMaterial({ map: plaqueTex, transparent: true, depthWrite: false, side: THREE.DoubleSide });
  const plaqueMesh = new THREE.Mesh(makeFlatPlane(1.42, 0.54), plaqueMat);

  // Draggable safety-orange-red crosshair handle at endpoint B
  const tapeTip = new THREE.Group();
  const tapeHandle = new THREE.Mesh(new THREE.RingGeometry(0.24, 0.34, 36), cadAccentMat);
  tapeHandle.rotation.x = -Math.PI / 2;
  const tipH = new THREE.Mesh(makeFlatPlane(0.86, 0.055), cadAccentMat);
  const tipV = new THREE.Mesh(makeFlatPlane(0.055, 0.86), cadAccentMat);
  tapeTip.add(tapeHandle, tipH, tipV);

  cadGroup.add(extA, extB, dimLine, headA, headB, ticksGroup, plaqueMesh, tapeTip);
  cadGroup.visible = false;
  setTreeOrder(cadGroup, 6);
  scene.add(cadGroup);

  let tapeEnabled = false, tapeDragging = false, tapeTouched = false;
  let tapeX = 2.0, tapeZ = 1.0, lastPlaqueKey = '';
  function layoutTape() {
    const len = Math.max(0.25, Math.min(CAD_MAX, Math.hypot(tapeX, tapeZ)));
    const bx = (tapeX / (Math.hypot(tapeX, tapeZ) || 1)) * len;
    const bz = (tapeZ / (Math.hypot(tapeX, tapeZ) || 1)) * len;
    const ux = bx / len, uz = bz / len;
    const ang = Math.atan2(-uz, ux);
    const { nx, nz } = pickClearNormal(bx, bz, lastWaypoints);
    const nAng = Math.atan2(-nz, nx);

    // Extension lines from A and B out into clear space
    const extLen = CAD_OFF + CAD_OVER - CAD_GAP;
    const extMid = CAD_GAP + extLen / 2;
    extA.scale.set(extLen, 1, 0.042);
    extA.rotation.y = nAng;
    extA.position.set(nx * extMid, 0.036, nz * extMid);
    extB.scale.set(extLen, 1, 0.042);
    extB.rotation.y = nAng;
    extB.position.set(bx + nx * extMid, 0.036, bz + nz * extMid);

    // Double-headed CAD dimension line
    const ax = nx * CAD_OFF, az = nz * CAD_OFF;
    const ex = bx + nx * CAD_OFF, ez = bz + nz * CAD_OFF;
    dimLine.scale.set(len, 1, 0.048);
    dimLine.rotation.y = ang;
    dimLine.position.set((ax + ex) / 2, 0.038, (az + ez) / 2);

    headA.rotation.y = ang;
    headA.position.set(ax, 0.04, az);
    headB.rotation.y = ang + Math.PI;
    headB.position.set(ex, 0.04, ez);

    // Subtle 1 m ticks along the dimension line
    while (ticksGroup.children.length) ticksGroup.children.pop();
    const maxTick = Math.floor(len - 0.15);
    for (let m = 1; m <= maxTick; m++) {
      const tk = new THREE.Mesh(unitBarGeo, cadInkMat);
      tk.scale.set(0.24, 1, 0.036);
      tk.rotation.y = nAng;
      tk.position.set(ax + ux * m, 0.039, az + uz * m);
      tk.renderOrder = 6;
      ticksGroup.add(tk);
    }

    // Centered readout plaque (always upright!)
    const lbl = `${len.toFixed(1)} m`;
    const key = `${lbl}|${isDark ? 1 : 0}`;
    if (key !== lastPlaqueKey) {
      lastPlaqueKey = key;
      paintPlaque(plaqueObj, lbl, isDark);
      plaqueTex.needsUpdate = true;
    }
    const pAng = Math.abs(ang) > Math.PI / 2 ? ang + Math.PI : ang;
    plaqueMesh.rotation.y = pAng;
    plaqueMesh.position.set((ax + ex) / 2, 0.044, (az + ez) / 2);
    plaqueMesh.renderOrder = 7;

    // Crosshair handle sits right on dragged point B
    tapeTip.position.set(bx, 0.042, bz);
  }
  function setTapeEnabled(on) {
    tapeEnabled = !!on;
    cadGroup.visible = tapeEnabled;
    renderer.domElement.style.cursor = tapeEnabled ? 'crosshair' : '';
    renderer.domElement.style.touchAction = tapeEnabled ? 'none' : '';
    if (tapeEnabled) layoutTape();
    else tapeDragging = false;
  }
  function resetTape() {
    tapeX = 2.0; tapeZ = 1.0; tapeTouched = false;
    layoutTape();
  }
  const raycaster = new THREE.Raycaster();
  const groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  const ndc = new THREE.Vector2();
  const hitPt = new THREE.Vector3();
  function moveTapeToEvent(e) {
    const rect = renderer.domElement.getBoundingClientRect();
    ndc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    ndc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(ndc, camera);
    if (raycaster.ray.intersectPlane(groundPlane, hitPt)) {
      tapeX = Math.max(-6.4, Math.min(6.4, hitPt.x));
      tapeZ = Math.max(-6.4, Math.min(6.4, hitPt.z));
      tapeTouched = true;
      layoutTape();
    }
  }
  renderer.domElement.addEventListener('pointerdown', e => {
    if (!tapeEnabled) return;
    tapeDragging = true;
    try { renderer.domElement.setPointerCapture(e.pointerId); } catch {}
    moveTapeToEvent(e);
  });
  renderer.domElement.addEventListener('pointermove', e => {
    if (!tapeEnabled || !tapeDragging) return;
    moveTapeToEvent(e);
  });
  const endDrag = () => { tapeDragging = false; };
  renderer.domElement.addEventListener('pointerup', endDrag);
  renderer.domElement.addEventListener('pointercancel', endDrag);

  const camPos = new THREE.Vector3(0, 5.2, 10.2);
  const camGoal = new THREE.Vector3(0, 5.2, 10.2);
  const lookAt = new THREE.Vector3(0, 0.3, 0);
  const lookGoal = new THREE.Vector3(0, 0.3, 0);

  function updateCamGoal(instant = false) {
    const aspect = Math.max(0.8, W / Math.max(1, H));
    if (mode === '1d') {
      const halfSpan = 10.6;
      const vFovRad = (camera.fov * Math.PI) / 180;
      const hTan = Math.tan(vFovRad / 2) * aspect;
      const dist = Math.max(10.8, (halfSpan / hTan) * 1.02);
      camGoal.set(0, Math.min(9.0, dist * 0.52), dist * 0.88);
      lookGoal.set(0, 0.25, 0.0);
    } else {
      const halfSpan = 8.6;
      const vFovRad = (camera.fov * Math.PI) / 180;
      const hTan = Math.tan(vFovRad / 2) * aspect;
      const dist = Math.max(12.6, (halfSpan / hTan) * 1.06);
      camGoal.set(0, dist * 0.88, dist * 0.72);
      lookGoal.set(0, 0.0, 0.0);
    }
    if (instant) {
      camPos.copy(camGoal);
      lookAt.copy(lookGoal);
      camera.position.copy(camPos);
      camera.lookAt(lookAt);
    }
  }

  // Shared unit geometries reused across every trail segment (zero per-frame allocation)
  const unitTrailPlane = makeFlatPlane(1, 1);
  const unitTrailDot = new THREE.CircleGeometry(1, 18);
  unitTrailDot.rotateX(-Math.PI / 2);

  function applyTheme(dark) {
    isDark = !!dark;
    const c = themeColors(isDark);
    scene.background.setHex(c.bg);
    scene.fog.color.setHex(c.fog);
    hemi.color.setHex(c.hemiSky);
    hemi.groundColor.setHex(c.hemiGround);
    sun.intensity = c.sun;
    rim.color.setHex(c.rim);
    if (shadowFloor) shadowFloor.material.opacity = c.shadowOp;
    trailMat.color.set(c.blue);
    finishFillMat.color.set(c.lane);
    dispArrow.mat.color.set(c.orange);
    startReticle.mat.color.set(c.green);
    targetMat.color.set(c.orange);
    cadInkMat.color.set(c.ink);
    cadAccentMat.color.set(c.orange);
    lastPlaqueKey = '';
    if (tapeEnabled) layoutTape();

    const oldP = paperTex, old1 = tex1d, old2 = tex2d;
    paperTex = drawPaperTable(isDark, maxAniso);
    tex1d = draw1DFloor(isDark, maxAniso, Math.min(maxTex, texCap1D));
    tex2d = draw2DFloor(isDark, maxAniso, Math.min(maxTex, texCap2D));
    paperFloor.material.map = paperTex;
    paperFloor.material.needsUpdate = true;
    floor1d.material.map = tex1d;
    floor1d.material.needsUpdate = true;
    floor2d.material.map = tex2d;
    floor2d.material.needsUpdate = true;
    oldP.dispose();
    old1.dispose();
    old2.dispose();
  }

  function renderTrail(segs, progressLen) {
    while (trailGroup.children.length) trailGroup.children.pop();
    let rem = progressLen;
    for (const s of segs) {
      if (rem <= 0.005) break;
      const take = Math.min(s.len, rem);
      const frac = take / s.len;
      const ex = s.x0 + (s.x1 - s.x0) * frac;
      const ez = s.z0 + (s.z1 - s.z0) * frac;
      const segLen = Math.hypot(ex - s.x0, ez - s.z0);
      const ang = Math.atan2(-(ez - s.z0), ex - s.x0);
      if (segLen > 0.01) {
        const mesh = new THREE.Mesh(unitTrailPlane, trailMat);
        mesh.scale.set(segLen, 1, s.isConnector ? 0.08 : 0.125);
        mesh.rotation.y = ang;
        mesh.position.set((s.x0 + ex) / 2, 0.018, (s.z0 + ez) / 2);
        mesh.renderOrder = 2;
        trailGroup.add(mesh);

        // Stamp a crisp flat directional chevron on main legs so direction of travel reads instantly
        if (!s.isConnector && segLen >= 1.2) {
          const ch = new THREE.Mesh(chevGeo, trailMat);
          ch.rotation.y = ang;
          ch.position.set(s.x0 + (ex - s.x0) * 0.55 - Math.cos(ang) * 0.16, 0.02, s.z0 + (ez - s.z0) * 0.55 + Math.sin(ang) * 0.16);
          ch.renderOrder = 2;
          trailGroup.add(ch);
        }
      }
      if (frac > 0.02) {
        const dot = new THREE.Mesh(unitTrailDot, trailMat);
        const r = s.isConnector ? 0.042 : 0.065;
        dot.scale.set(r, 1, r);
        dot.position.set(s.x0, 0.019, s.z0);
        dot.renderOrder = 2;
        trailGroup.add(dot);
      }
      rem -= take;
    }
  }

  // GLTF loading + safe bot swapping (never reuses stale boot progress callback!)
  const loader = new GLTFLoader();
  const botCache = new Map();
  let bot = null;
  let currentBotName = 'maintenance';

  async function loadBot(name, progressCb) {
    const safeName = name || 'maintenance';
    let gltf = botCache.get(safeName);
    if (!gltf) {
      gltf = await loader.loadAsync(`${GLB_BASE}${safeName}.glb`, e => {
        if (typeof progressCb === 'function' && e.total) progressCb(e.loaded / e.total);
      });
      botCache.set(safeName, gltf);
    }
    const prevPos = bot ? bot.root.position.clone() : new THREE.Vector3(0, 0, 0);
    const prevHeading = bot ? bot.root.rotation.y : 0;
    const prevState = bot ? bot.state : 'Stand';
    if (bot) {
      scene.remove(bot.root);
      bot.dispose();
    }
    gltf.scene.traverse(obj => {
      if (obj.isMesh) {
        obj.castShadow = !isLowPower;
        obj.receiveShadow = !isLowPower;
      }
    });
    currentBotName = safeName;
    bot = new HumanoidController(gltf, { defaultState: 'Stand' });
    bot.root.position.copy(prevPos);
    bot.root.rotation.y = prevHeading;
    if (prevState && prevState !== 'Stand' && bot.actions.has(prevState.toLowerCase())) {
      bot.setState(prevState, 0.1);
    }
    scene.add(bot.root);
    return bot;
  }

  await loadBot('maintenance', onBootProgress);
  applyTheme(false);
  bot.setState('Wave', 0.1);
  setTimeout(() => { if (!walkAnim && bot && bot.state === 'Wave') bot.setState('Stand', 0.3); }, 1600);

  let walkAnim = null;
  let lastWaypoints = [{ x: 0, y: 0 }];
  let lastShowDisp = false;

  function placeDispArrow(waypoints, show) {
    if (!show || !waypoints || waypoints.length < 2) {
      dispArrow.hide();
      return;
    }
    const end = waypoints[waypoints.length - 1];
    if (mode === '1d') dispArrow.update({ x: 0, z: -0.64 }, { x: end.x, z: -0.64 });
    else dispArrow.update({ x: 0, z: 0 }, { x: end.x, z: -end.y });
  }

  function startWalk(waypoints, opts = {}, onDone) {
    const segs = buildWalkSegments(waypoints, mode);
    const totalLen = segs.reduce((sum, s) => sum + s.len, 0);
    lastWaypoints = waypoints;
    lastShowDisp = !!opts.showDisp;
    dispArrow.hide();
    finishDot.visible = false;
    if (!segs.length) { if (onDone) onDone(); return; }
    const speedScale = opts.speedScale || (totalLen > 10 ? 2.4 : 1.9);
    const baseWalk = bot ? bot.walkSpeed : 0.9;
    const baseRun = bot ? bot.runSpeed : 1.9;
    const useRun = speedScale >= 2.0 && bot?.actions?.has('run');
    const worldSpeed = useRun ? baseRun * (speedScale / 1.8) : baseWalk * speedScale;
    const animRate = useRun ? speedScale / 1.8 : speedScale;
    walkAnim = { segs, totalLen, traveled: 0, worldSpeed, animRate, useRun, onDone, lastTrailLen: -1 };
    if (bot) {
      bot.root.position.set(segs[0].x0, 0, segs[0].z0);
      bot.root.rotation.y = Math.atan2(segs[0].x1 - segs[0].x0, segs[0].z1 - segs[0].z0);
      bot.setState(useRun ? 'Run' : 'Walk', 0.14);
      bot.setTimeScale(animRate);
    }
    renderTrail(segs, 0);
  }

  function setStatic(waypoints, showDisp = false) {
    walkAnim = null;
    lastWaypoints = waypoints || [{ x: 0, y: 0 }];
    lastShowDisp = !!showDisp;
    const segs = buildWalkSegments(lastWaypoints, mode);
    const totalLen = segs.reduce((sum, s) => sum + s.len, 0);
    renderTrail(segs, totalLen);
    if (segs.length) {
      const last = segs[segs.length - 1];
      if (bot) {
        bot.root.position.set(last.x1, 0, last.z1);
        bot.root.rotation.y = Math.atan2(last.x1 - last.x0, last.z1 - last.z0);
        bot.setState('Stand', 0.2);
      }
      finishDot.position.set(last.x1, 0.021, last.z1);
      finishDot.visible = true;
    } else {
      if (bot) {
        bot.root.position.set(0, 0, 0);
        bot.root.rotation.y = mode === '1d' ? Math.PI / 2 : 0;
        bot.setState('Stand', 0.2);
      }
      finishDot.visible = false;
    }
    placeDispArrow(lastWaypoints, showDisp);
  }

  let pulseT = 0;
  function update(dt) {
    const safeDt = Math.min(Math.max(dt, 0), 0.1);
    pulseT += safeDt;

    if (targetGroup.visible) {
      targetOuter.scale.setScalar(1 + Math.sin(pulseT * 4) * 0.07);
    }
    if (tapeEnabled && !tapeTouched) {
      tapeHandle.scale.setScalar(1 + Math.sin(pulseT * 4.5) * 0.14);
    } else if (tapeEnabled) {
      tapeHandle.scale.setScalar(1);
    }

    if (walkAnim && bot) {
      walkAnim.traveled += walkAnim.worldSpeed * safeDt;
      const done = walkAnim.traveled >= walkAnim.totalLen;
      const d = Math.min(walkAnim.traveled, walkAnim.totalLen);
      let acc = 0, seg = walkAnim.segs[walkAnim.segs.length - 1], local = seg.len;
      for (const s of walkAnim.segs) {
        if (d <= acc + s.len) { seg = s; local = d - acc; break; }
        acc += s.len;
      }
      const f = seg.len > 1e-4 ? local / seg.len : 1;
      const x = seg.x0 + (seg.x1 - seg.x0) * f;
      const z = seg.z0 + (seg.z1 - seg.z0) * f;
      bot.root.position.set(x, 0, z);
      const targetHeading = Math.atan2(seg.x1 - seg.x0, seg.z1 - seg.z0);
      let diff = targetHeading - bot.root.rotation.y;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      bot.root.rotation.y += diff * Math.min(1, safeDt * 14);

      if (Math.abs(d - walkAnim.lastTrailLen) > 0.08 || done) {
        renderTrail(walkAnim.segs, d);
        walkAnim.lastTrailLen = d;
      }
      if (done) {
        const cb = walkAnim.onDone;
        walkAnim = null;
        bot.setState('Stand', 0.22);
        finishDot.position.set(x, 0.021, z);
        finishDot.visible = true;
        placeDispArrow(lastWaypoints, lastShowDisp);
        if (cb) cb();
      }
    }

    if (bot) {
      bot.update(safeDt);
      if (contactShadow) contactShadow.position.set(bot.root.position.x, 0.008, bot.root.position.z);
    }

    camPos.lerp(camGoal, Math.min(1, safeDt * 4.5));
    lookAt.lerp(lookGoal, Math.min(1, safeDt * 4.5));
    camera.position.copy(camPos);
    camera.lookAt(lookAt);

    renderer.render(scene, camera);
  }

  return {
    kind: '3d',
    el: renderer.domElement,
    size(w, h) {
      W = Math.max(100, w);
      H = Math.max(100, h);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, dprCap));
      renderer.setSize(W, H, false);
      camera.aspect = W / H;
      camera.updateProjectionMatrix();
      updateCamGoal(true);
    },
    isActive() {
      return !!walkAnim || tapeDragging || targetGroup.visible ||
        (tapeEnabled && !tapeTouched) ||
        camPos.distanceToSquared(camGoal) > 0.0005 ||
        (!!bot && bot.state && bot.state !== 'Stand');
    },
    setMode(nextMode) {
      mode = nextMode === '2d' ? '2d' : '1d';
      floor1d.visible = mode === '1d';
      floor2d.visible = mode === '2d';
      startReticle.group.position.set(0, 0.014, 0);
      updateCamGoal(false);
    },
    setTheme: applyTheme,
    setBot: (name, cb) => loadBot(name, cb),
    getBot: () => currentBotName,
    setTarget(x) {
      if (x === null || x === undefined) targetGroup.visible = false;
      else { targetGroup.position.set(x, 0.022, -0.64); targetGroup.visible = true; }
    },
    setDispVisible(show) {
      lastShowDisp = !!show;
      placeDispArrow(lastWaypoints, lastShowDisp);
    },
    setTapeEnabled,
    resetTape,
    startWalk,
    setStatic,
    playPose(name) {
      if (!bot || walkAnim) return;
      if (bot.actions.has(String(name).toLowerCase())) {
        bot.setState(name, 0.2);
        bot.setTimeScale(1);
      }
    },
    update
  };
}

/* ---------- 2D HTML5 Canvas fallback (?flat or no WebGL) ---------- */
export async function make2D() {
  const c = document.createElement('canvas');
  const ctx = c.getContext('2d');
  let W = 640, H = 480, mode = '1d', isDark = false, targetX = null;
  let botName = 'maintenance';
  let waypoints = [{ x: 0, y: 0 }];
  let showDisp = false;
  let segs = [], traveled = 0, totalLen = 0, walkAnim = null;
  let robotPos = { x: 0, z: 0, heading: Math.PI / 2 };
  let tapeEnabled = false, tapeDragging = false, tapeX = 2.0, tapeY = -1.0;

  function grid2DMetrics() {
    const size = Math.min(W - 88, H - 96), cell = size / 12;
    return { size, cell, cx: W / 2, cy: H / 2, X: x => W / 2 + x * cell, Y: y => H / 2 - y * cell };
  }
  function moveTape2D(e) {
    const rect = c.getBoundingClientRect();
    const px = (e.clientX - rect.left) * (W / rect.width);
    const py = (e.clientY - rect.top) * (H / rect.height);
    const { cx, cy, cell } = grid2DMetrics();
    tapeX = Math.max(-6.4, Math.min(6.4, (px - cx) / cell));
    tapeY = Math.max(-6.4, Math.min(6.4, (cy - py) / cell));
    draw();
  }
  c.addEventListener('pointerdown', e => {
    if (!tapeEnabled || mode !== '2d') return;
    tapeDragging = true;
    try { c.setPointerCapture(e.pointerId); } catch {}
    moveTape2D(e);
  });
  c.addEventListener('pointermove', e => {
    if (!tapeEnabled || !tapeDragging || mode !== '2d') return;
    moveTape2D(e);
  });
  c.addEventListener('pointerup', () => { tapeDragging = false; });
  c.addEventListener('pointercancel', () => { tapeDragging = false; });

  function drawArrow(x1, y1, x2, y2, col, lw = 7) {
    const dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy);
    if (len < 4) return;
    const ux = dx / len, uy = dy / len;
    const h = Math.min(18, len * 0.45);
    ctx.strokeStyle = col;
    ctx.lineWidth = lw;
    ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2 - ux * h, y2 - uy * h); ctx.stroke();
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.moveTo(x2, y2);
    ctx.lineTo(x2 - ux * h - uy * h * 0.55, y2 - uy * h + ux * h * 0.55);
    ctx.lineTo(x2 - ux * h + uy * h * 0.55, y2 - uy * h - ux * h * 0.55);
    ctx.closePath(); ctx.fill();
  }

  function draw() {
    const col = themeColors(isDark);
    ctx.fillStyle = isDark ? '#181a18' : '#e9e6db';
    ctx.fillRect(0, 0, W, H);
    // Subtle perspective desk fold band in 2D fallback
    ctx.fillStyle = isDark ? 'rgba(255,255,255,0.025)' : 'rgba(255,255,255,0.28)';
    ctx.fillRect(0, H * 0.42, W, H * 0.58);
    ctx.fillStyle = isDark ? 'rgba(0,0,0,0.25)' : 'rgba(31,34,30,0.06)';
    ctx.fillRect(0, H * 0.42, W, 2);

    if (mode === '1d') {
      const pad = 42, sx = (W - pad * 2) / 17, X = m => W / 2 + m * sx, baseY = H * 0.56;
      ctx.fillStyle = col.lane;
      ctx.fillRect(pad - 12, baseY - 56, W - pad * 2 + 24, 112);
      ctx.strokeStyle = col.ink; ctx.lineWidth = 2.5;
      ctx.strokeRect(pad - 12, baseY - 56, W - pad * 2 + 24, 112);

      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      for (let m = -8; m <= 8; m++) {
        const px = X(m);
        ctx.strokeStyle = m === 0 ? col.green : m % 2 === 0 ? col.lineMajor : col.line;
        ctx.lineWidth = m === 0 ? 4 : 1.5;
        ctx.beginPath(); ctx.moveTo(px, baseY - 56); ctx.lineTo(px, baseY + 56); ctx.stroke();
        ctx.fillStyle = m === 0 ? col.green : col.ink;
        ctx.font = `700 ${m === 0 ? 17 : 14}px "JetBrains Mono", monospace`;
        ctx.fillText(m > 0 ? `+${m}` : String(m).replace('-', '−'), px, baseY + 76);
      }

      ctx.fillStyle = col.muted; ctx.font = '700 13px "JetBrains Mono", monospace';
      ctx.textAlign = 'left'; ctx.fillText('← WEST (−)', pad, baseY - 76);
      ctx.textAlign = 'right'; ctx.fillText('EAST (+) →', W - pad, baseY - 76);
      ctx.textAlign = 'center'; ctx.fillStyle = col.green; ctx.fillText('0m START', X(0), baseY - 76);

      if (targetX !== null) {
        ctx.strokeStyle = col.orange; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.arc(X(targetX), baseY - 24, 14, 0, Math.PI * 2); ctx.stroke();
      }

      let rem = traveled;
      for (const s of segs) {
        if (rem <= 0.005) break;
        const f = Math.min(1, rem / s.len);
        const ex = s.x0 + (s.x1 - s.x0) * f, ez = s.z0 + (s.z1 - s.z0) * f;
        ctx.strokeStyle = col.blue; ctx.lineWidth = 7; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(X(s.x0), baseY + s.z0 * 24); ctx.lineTo(X(ex), baseY + ez * 24); ctx.stroke();
        rem -= s.len;
      }

      if (showDisp && waypoints.length >= 2) {
        const endX = waypoints[waypoints.length - 1].x, ay = baseY - 36;
        if (Math.abs(endX) < 0.05) {
          ctx.strokeStyle = col.orange; ctx.lineWidth = 5;
          ctx.beginPath(); ctx.arc(X(0), ay, 12, 0, Math.PI * 2); ctx.stroke();
        } else drawArrow(X(0), ay, X(endX), ay, col.orange, 8);
      }

      const rx = X(robotPos.x), ry = baseY + robotPos.z * 24 - 16, right = Math.sin(robotPos.heading) >= 0;
      ctx.fillStyle = col.ink; ctx.fillRect(rx - 14, ry - 26, 28, 30);
      ctx.fillStyle = col.orange; ctx.fillRect(right ? rx + 2 : rx - 12, ry - 20, 10, 6);
      ctx.fillStyle = col.lane; ctx.strokeStyle = col.ink; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(rx, ry - 35, 11, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = col.ink; ctx.font = '700 11px "JetBrains Mono", monospace'; ctx.textAlign = 'center';
      ctx.fillText(botName[0].toUpperCase(), rx, ry - 35);
    } else {
      const size = Math.min(W - 88, H - 96), cell = size / 12, cx = W / 2, cy = H / 2;
      const X = x => cx + x * cell, Y = y => cy - y * cell;
      ctx.fillStyle = col.lane; ctx.fillRect(cx - size / 2, cy - size / 2, size, size);
      for (let m = -6; m <= 6; m++) {
        ctx.strokeStyle = m === 0 ? col.green : col.line; ctx.lineWidth = m === 0 ? 3 : 1;
        ctx.beginPath(); ctx.moveTo(X(m), Y(-6)); ctx.lineTo(X(m), Y(6)); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(X(-6), Y(m)); ctx.lineTo(X(6), Y(m)); ctx.stroke();
      }
      ctx.strokeStyle = col.ink; ctx.lineWidth = 2.5;
      ctx.strokeRect(cx - size / 2, cy - size / 2, size, size);
      ctx.fillStyle = col.ink; ctx.font = '700 13px "JetBrains Mono", monospace'; ctx.textAlign = 'center';
      ctx.fillText('N (+Y)', cx, cy - size / 2 - 14);
      ctx.fillText('S (−Y)', cx, cy + size / 2 + 20);
      ctx.fillText('W', cx - size / 2 - 18, cy + 4);
      ctx.fillText('E', cx + size / 2 + 18, cy + 4);

      let rem = traveled;
      for (const s of segs) {
        if (rem <= 0.005) break;
        const f = Math.min(1, rem / s.len);
        ctx.strokeStyle = col.blue; ctx.lineWidth = 6;
        ctx.beginPath(); ctx.moveTo(X(s.x0), Y(-s.z0)); ctx.lineTo(X(s.x0 + (s.x1 - s.x0) * f), Y(-(s.z0 + (s.z1 - s.z0) * f))); ctx.stroke();
        rem -= s.len;
      }
      if (showDisp && waypoints.length >= 2) {
        const end = waypoints[waypoints.length - 1];
        if (Math.hypot(end.x, end.y) < 0.05) {
          ctx.strokeStyle = col.orange; ctx.lineWidth = 5;
          ctx.beginPath(); ctx.arc(X(0), Y(0), 14, 0, Math.PI * 2); ctx.stroke();
        } else drawArrow(X(0), Y(0), X(end.x), Y(end.y), col.orange, 7);
      }
      ctx.fillStyle = col.green; ctx.beginPath(); ctx.arc(X(0), Y(0), 7, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = col.ink; ctx.beginPath(); ctx.arc(X(robotPos.x), Y(-robotPos.z), 12, 0, Math.PI * 2); ctx.fill();

      if (tapeEnabled) {
        const bx = tapeX, bz = -tapeY;
        const lenM = Math.max(0.25, Math.min(12, Math.hypot(bx, bz)));
        const ex = X(tapeX), ey = Y(tapeY);
        const { nx, nz } = pickClearNormal(bx, bz, waypoints);
        const offPx = 1.15 * cell, gapPx = 0.2 * cell, overPx = 0.22 * cell;
        const ax1 = cx + nx * offPx, ay1 = cy + nz * offPx;
        const bx1 = ex + nx * offPx, by1 = ey + nz * offPx;
        const ang = Math.atan2(by1 - ay1, bx1 - ax1);
        const ux = Math.cos(ang), uy = Math.sin(ang);

        ctx.strokeStyle = col.ink; ctx.fillStyle = col.ink; ctx.lineWidth = 1.8;
        // Extension lines
        ctx.beginPath();
        ctx.moveTo(cx + nx * gapPx, cy + nz * gapPx);
        ctx.lineTo(cx + nx * (offPx + overPx), cy + nz * (offPx + overPx));
        ctx.moveTo(ex + nx * gapPx, ey + nz * gapPx);
        ctx.lineTo(ex + nx * (offPx + overPx), ey + nz * (offPx + overPx));
        ctx.stroke();
        // Double-headed dimension line
        ctx.beginPath(); ctx.moveTo(ax1, ay1); ctx.lineTo(bx1, by1); ctx.stroke();
        drawArrow(ax1 + ux * 16, ay1 + uy * 16, ax1, ay1, col.ink, 2);
        drawArrow(bx1 - ux * 16, by1 - uy * 16, bx1, by1, col.ink, 2);
        // Centered CAD readout plaque
        const mx = (ax1 + bx1) / 2, my = (ay1 + by1) / 2;
        const pAng = Math.abs(ang) > Math.PI / 2 ? ang + Math.PI : ang;
        ctx.save(); ctx.translate(mx, my); ctx.rotate(pAng);
        ctx.fillStyle = col.lane; ctx.strokeStyle = col.ink; ctx.lineWidth = 1.8;
        ctx.fillRect(-30, -13, 60, 26); ctx.strokeRect(-30, -13, 60, 26);
        ctx.fillStyle = col.ink; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.font = '700 12px "JetBrains Mono", monospace';
        ctx.fillText(`${lenM.toFixed(1)} m`, 0, 1);
        ctx.restore();
        // Draggable orange crosshair handle
        ctx.strokeStyle = col.orange; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(ex, ey, 11, 0, Math.PI * 2); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(ex - 16, ey); ctx.lineTo(ex + 16, ey); ctx.moveTo(ex, ey - 16); ctx.lineTo(ex, ey + 16); ctx.stroke();
      }
    }
  }

  return {
    kind: '2d', el: c,
    size(w, h) {
      const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
      W = Math.max(100, w);
      H = Math.max(100, h);
      c.width = Math.round(W * dpr);
      c.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw();
    },
    isActive: () => !!walkAnim || tapeDragging,
    setMode(m) { mode = m === '2d' ? '2d' : '1d'; draw(); },
    setTheme(d) { isDark = !!d; draw(); },
    async setBot(name) { botName = name || 'maintenance'; draw(); },
    getBot: () => botName,
    setTarget(x) { targetX = x; draw(); },
    setDispVisible(s) { showDisp = !!s; draw(); },
    setTapeEnabled(on) {
      tapeEnabled = !!on;
      c.style.cursor = tapeEnabled ? 'crosshair' : '';
      c.style.touchAction = tapeEnabled ? 'none' : '';
      draw();
    },
    isActive: () => !!walkAnim || tapeDragging,
    resetTape() { tapeX = 2.0; tapeY = -1.0; draw(); },
    startWalk(wps, opts = {}, onDone) {
      waypoints = wps; showDisp = !!opts.showDisp;
      segs = buildWalkSegments(wps, mode);
      totalLen = segs.reduce((a, s) => a + s.len, 0); traveled = 0;
      if (!segs.length) { draw(); if (onDone) onDone(); return; }
      robotPos = { x: segs[0].x0, z: segs[0].z0, heading: Math.atan2(segs[0].x1 - segs[0].x0, segs[0].z1 - segs[0].z0) };
      walkAnim = { speed: Math.max(2.2, totalLen / 1.8), onDone };
    },
    setStatic(wps, sDisp = false) {
      walkAnim = null; waypoints = wps || [{ x: 0, y: 0 }]; showDisp = !!sDisp;
      segs = buildWalkSegments(waypoints, mode);
      totalLen = segs.reduce((a, s) => a + s.len, 0); traveled = totalLen;
      if (segs.length) {
        const l = segs[segs.length - 1];
        robotPos = { x: l.x1, z: l.z1, heading: Math.atan2(l.x1 - l.x0, l.z1 - l.z0) };
      } else robotPos = { x: 0, z: 0, heading: Math.PI / 2 };
      draw();
    },
    isActive: () => !!walkAnim || tapeDragging,
    playPose() {},
    update(dt) {
      if (walkAnim) {
        traveled += walkAnim.speed * Math.min(Math.max(dt, 0), 0.1);
        const done = traveled >= totalLen, d = Math.min(traveled, totalLen);
        let acc = 0, seg = segs[segs.length - 1], local = seg.len;
        for (const s of segs) { if (d <= acc + s.len) { seg = s; local = d - acc; break; } acc += s.len; }
        const f = seg.len > 1e-4 ? local / seg.len : 1;
        robotPos = { x: seg.x0 + (seg.x1 - seg.x0) * f, z: seg.z0 + (seg.z1 - seg.z0) * f, heading: Math.atan2(seg.x1 - seg.x0, seg.z1 - seg.z0) };
        if (done) { const cb = walkAnim.onDone; walkAnim = null; draw(); if (cb) cb(); return; }
      }
      draw();
    }
  };
}
