// Coaster Forge 3D — Parametric 3D roller coaster track compiler, 12 modular pieces, teardrop loops, banked turns, presets & share codes.
(function (root) {
  const MIN_Y = 2.4;
  const MAX_PIECES = 24;

  const PIECE_ORDER = [
    'liftSm', 'lift', 'dropSm',
    'drop', 'hill', 'hillTall',
    'loop', 'turnL', 'turnR',
    'boost', 'trim', 'brake'
  ];

  const PIECES = {
    liftSm:   { id: 'liftSm',   name: 'Short Lift',    icon: '⛓️', badge: '+10 m · $15k', dh: 10,  len: 26, cost: 15, zone: 'lift',  desc: 'Compact motorized chain lifts the train +10 m.' },
    lift:     { id: 'lift',     name: 'Tall Lift',     icon: '⛓️', badge: '+19 m · $25k', dh: 19,  len: 40, cost: 25, zone: 'lift',  desc: 'Full motorized chain lifts the train +19 m.' },
    dropSm:   { id: 'dropSm',   name: 'Mid Drop',      icon: '↘️', badge: '−10 m · $10k', dh: -10, len: 28, cost: 10, zone: 'coast', desc: 'Controlled 10 m drop for moderate speed.' },
    drop:     { id: 'drop',     name: 'Steep Drop',    icon: '⬇️', badge: '−18 m · $15k', dh: -18, len: 42, cost: 15, zone: 'coast', desc: 'Plunges 18 m to turn PEg into high speed.' },
    hill:     { id: 'hill',     name: 'Airtime Hill',  icon: '⛰️', badge: '+8 m · $12k',  amp: 8,  len: 42, cost: 12, zone: 'coast', desc: '8 m crest gives floating weightless airtime!' },
    hillTall: { id: 'hillTall', name: 'Big Camelback', icon: '🏔️', badge: '+14 m · $18k', amp: 14, len: 52, cost: 18, zone: 'coast', desc: 'Tall 14 m hill — tests energy conservation & friction.' },
    loop:     { id: 'loop',     name: 'Vertical Loop', icon: '⭕', badge: '14.8 m · $30k', rAvg: 7.4, rCos: 1.0, offset: 3.2, cost: 30, zone: 'loop', desc: 'Teardrop loop flips riders upside down.' },
    turnL:    { id: 'turnL',    name: 'Banked Left',   icon: '↰',  badge: '90° L · $10k', angle: -Math.PI / 2, radius: 17, bank: -0.68, cost: 10, zone: 'coast', desc: 'Smooth banked 90° left curve.' },
    turnR:    { id: 'turnR',    name: 'Banked Right',  icon: '↱',  badge: '90° R · $10k', angle: Math.PI / 2,  radius: 17, bank: 0.68,  cost: 10, zone: 'coast', desc: 'Smooth banked 90° right curve.' },
    boost:    { id: 'boost',    name: 'LSM Boost',     icon: '⚡', badge: 'Launch · $28k', len: 20, cost: 28, zone: 'boost', desc: 'Electromagnetic coils add kinetic energy.' },
    trim:     { id: 'trim',     name: 'Trim Brake',    icon: '🟧', badge: 'Slows · $12k',  len: 16, cost: 12, zone: 'trim',  desc: 'Magnetic trim fins shave excess speed to lower G-forces.' },
    brake:    { id: 'brake',    name: 'Brake Run',     icon: '🛑', badge: 'Finish · $8k',  len: 20, cost: 8,  zone: 'brake', desc: 'Magnetic fins bring the train to a safe finish.' },
    flat:     { id: 'flat',     name: 'Straight',      icon: '➖', badge: '16 m · $5k',    len: 16, cost: 5,  zone: 'flat',  desc: 'Level transition track section.' }
  };

  const PRESETS = [
    {
      id: 'cyclone',
      name: 'Classic Cyclone',
      tag: 'Pure Gravity Loop & Airtime',
      pieces: ['lift', 'drop', 'loop', 'hill', 'turnR', 'hill', 'turnR', 'brake']
    },
    {
      id: 'hyper',
      name: 'Hyper LSM Launch',
      tag: 'No Lift — Pure Boost',
      pieces: ['boost', 'boost', 'hill', 'turnL', 'loop', 'turnL', 'hill', 'brake']
    },
    {
      id: 'double_loop',
      name: 'Double Loop Mania',
      tag: 'Twin Inversions',
      pieces: ['lift', 'drop', 'loop', 'boost', 'loop', 'turnR', 'hill', 'brake']
    },
    {
      id: 'fix_me',
      name: 'Challenge: Fix This Staller!',
      tag: 'Rolls Back Before the Big Camelback',
      pieces: ['liftSm', 'dropSm', 'hillTall', 'brake']
    }
  ];

  function vNorm(x, y, z) {
    const l = Math.hypot(x, y, z) || 1;
    return [x / l, y / l, z / l];
  }

  function vCross(a, b) {
    return [
      a[1] * b[2] - a[2] * b[1],
      a[2] * b[0] - a[0] * b[2],
      a[0] * b[1] - a[1] * b[0]
    ];
  }

  function appendSegment(pts, rawPts, zone, pieceIndex) {
    for (let i = 0; i < rawPts.length; i++) {
      const p = rawPts[i];
      if (pts.length && Math.hypot(p.x - pts[pts.length - 1].x, p.y - pts[pts.length - 1].y, p.z - pts[pts.length - 1].z) < 0.05) {
        continue;
      }
      pts.push({
        x: p.x, y: p.y, z: p.z,
        tx: p.tx, ty: p.ty, tz: p.tz,
        ux: p.ux, uy: p.uy, uz: p.uz,
        curvUp: p.curvUp || 0,
        zone,
        pieceIndex
      });
    }
  }

  function isLiftKind(kind) { return kind === 'lift' || kind === 'liftSm'; }
  function isDropKind(kind) { return kind === 'drop' || kind === 'dropSm'; }
  function isHillKind(kind) { return kind === 'hill' || kind === 'hillTall'; }

  function buildStraightOrHill(cur, cfg, kind, pieceIndex) {
    const fwdX = Math.cos(cur.yaw), fwdZ = Math.sin(cur.yaw);
    const len = cfg.len;
    const steps = Math.max(18, Math.round(len / 0.75));
    const y0 = cur.y;
    let dh = 0;
    if (isLiftKind(kind)) {
      dh = cfg.dh;
    } else if (isDropKind(kind)) {
      dh = -Math.min(Math.abs(cfg.dh), Math.max(0, y0 - MIN_Y));
    }

    const raw = [];
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const dist = t * len;
      let dy = 0, dydt = 0, d2ydt2 = 0;
      if (isLiftKind(kind) || isDropKind(kind)) {
        dy = dh * 0.5 * (1 - Math.cos(Math.PI * t));
        dydt = dh * 0.5 * Math.PI * Math.sin(Math.PI * t);
        d2ydt2 = dh * 0.5 * Math.PI * Math.PI * Math.cos(Math.PI * t);
      } else if (isHillKind(kind)) {
        const amp = cfg.amp;
        dy = amp * 0.5 * (1 - Math.cos(2 * Math.PI * t));
        dydt = amp * Math.PI * Math.sin(2 * Math.PI * t);
        d2ydt2 = amp * 2 * Math.PI * Math.PI * Math.cos(2 * Math.PI * t);
      }
      const dydx = dydt / len;
      const d2ydx2 = d2ydt2 / (len * len);
      const [tx, ty, tz] = vNorm(fwdX, dydx, fwdZ);
      const speedH = Math.sqrt(1 + dydx * dydx);
      const curvUp = d2ydx2 / (speedH * speedH * speedH);
      const [rx, ry, rz] = vCross([tx, ty, tz], [0, 1, 0]);
      const [ux, uy, uz] = vNorm(...vCross(vNorm(rx, ry, rz), [tx, ty, tz]));
      raw.push({
        x: cur.x + fwdX * dist,
        y: Math.max(MIN_Y, y0 + dy),
        z: cur.z + fwdZ * dist,
        tx, ty, tz, ux, uy, uz, curvUp
      });
    }

    const last = raw[raw.length - 1];
    cur.x = last.x; cur.y = last.y; cur.z = last.z;
    return { raw };
  }

  function buildTurn(cur, cfg, pieceIndex) {
    const dir = cfg.angle > 0 ? 1 : -1;
    const totalAng = Math.abs(cfg.angle);
    const R = cfg.radius;
    const arcLen = R * totalAng;
    const steps = Math.max(24, Math.round(arcLen / 0.75));
    const maxBank = cfg.bank;

    // Right vector at entry: (-sin(yaw), 0, cos(yaw))
    const r0x = -Math.sin(cur.yaw), r0z = Math.cos(cur.yaw);
    const cx = cur.x + dir * R * r0x;
    const cz = cur.z + dir * R * r0z;
    const startAng = Math.atan2(cur.z - cz, cur.x - cx);

    const raw = [];
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const ang = startAng + dir * totalAng * t;
      const yaw = cur.yaw + dir * totalAng * t;
      const px = cx + R * Math.cos(ang);
      const pz = cz + R * Math.sin(ang);
      const tx = Math.cos(yaw), ty = 0, tz = Math.sin(yaw);
      const rHoriz = [-Math.sin(yaw), 0, Math.cos(yaw)];
      const bank = maxBank * Math.sin(Math.PI * t);
      const [ux, uy, uz] = vNorm(
        Math.sin(bank) * rHoriz[0],
        Math.cos(bank),
        Math.sin(bank) * rHoriz[2]
      );
      const curvUp = Math.sin(Math.abs(bank)) / R;
      raw.push({ x: px, y: cur.y, z: pz, tx, ty, tz, ux, uy, uz, curvUp });
    }

    const last = raw[raw.length - 1];
    cur.x = last.x; cur.y = last.y; cur.z = last.z;
    cur.yaw = cur.yaw + cfg.angle;
    return { raw };
  }

  function buildLoop(cur, cfg, pieceIndex) {
    const fwdX = Math.cos(cur.yaw), fwdZ = Math.sin(cur.yaw);
    const latX = -Math.sin(cur.yaw), latZ = Math.cos(cur.yaw);
    const rAvg = cfg.rAvg, rCos = cfg.rCos, latOffset = cfg.offset;
    const steps = 64;
    const raw = [];
    let lx = 0, ly = 0;
    const dTh = (Math.PI * 2) / steps;

    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const th = i * dTh;
      const Rloc = rAvg + rCos * Math.cos(th);
      if (i > 0) {
        const thMid = (i - 0.5) * dTh;
        const rMid = rAvg + rCos * Math.cos(thMid);
        lx += rMid * Math.cos(thMid) * dTh;
        ly += rMid * Math.sin(thMid) * dTh;
      }
      const lat = latOffset * 0.5 * (1 - Math.cos(Math.PI * t));
      const dLatDth = (latOffset * 0.5 * Math.PI * Math.sin(Math.PI * t)) / (Math.PI * 2);

      // Analytic loop tangent & inward up vector
      const vx = Rloc * Math.cos(th), vy = Rloc * Math.sin(th), vl = dLatDth;
      const rawTx = fwdX * vx + latX * vl;
      const rawTy = vy;
      const rawTz = fwdZ * vx + latZ * vl;
      const [tx, ty, tz] = vNorm(rawTx, rawTy, rawTz);

      // Inward normal in (fwd, up) plane = -sin(th)*fwd + cos(th)*up, orthogonalized to T
      const inX = -Math.sin(th) * fwdX;
      const inY = Math.cos(th);
      const inZ = -Math.sin(th) * fwdZ;
      const proj = inX * tx + inY * ty + inZ * tz;
      const [ux, uy, uz] = vNorm(inX - proj * tx, inY - proj * ty, inZ - proj * tz);
      const curvUp = 1 / Rloc;

      raw.push({
        x: cur.x + fwdX * lx + latX * lat,
        y: Math.max(MIN_Y, cur.y + ly),
        z: cur.z + fwdZ * lx + latZ * lat,
        tx, ty, tz, ux, uy, uz, curvUp
      });
    }

    const last = raw[raw.length - 1];
    cur.x = last.x; cur.y = last.y; cur.z = last.z;
    return { raw };
  }

  function cursorAfter(pieceList) {
    const cur = { x: 0, y: 3.2, z: 0, yaw: 0 };
    // Station length = 10 m along +X
    cur.x = 10;
    (pieceList || []).forEach(type => {
      const cfg = PIECES[type];
      if (!cfg) return;
      if (isDropKind(type)) {
        const dropAmt = Math.min(Math.abs(cfg.dh), Math.max(0, cur.y - MIN_Y));
        cur.y = Math.max(MIN_Y, cur.y - dropAmt);
        cur.x += Math.cos(cur.yaw) * cfg.len;
        cur.z += Math.sin(cur.yaw) * cfg.len;
      } else if (isLiftKind(type)) {
        cur.y += cfg.dh;
        cur.x += Math.cos(cur.yaw) * cfg.len;
        cur.z += Math.sin(cur.yaw) * cfg.len;
      } else if (isHillKind(type) || type === 'boost' || type === 'trim' || type === 'brake' || type === 'flat') {
        cur.x += Math.cos(cur.yaw) * cfg.len;
        cur.z += Math.sin(cur.yaw) * cfg.len;
      } else if (type === 'loop') {
        const adv = Math.PI * cfg.rCos;
        cur.x += Math.cos(cur.yaw) * adv - Math.sin(cur.yaw) * cfg.offset;
        cur.z += Math.sin(cur.yaw) * adv + Math.cos(cur.yaw) * cfg.offset;
      } else if (type === 'turnL' || type === 'turnR') {
        const dir = cfg.angle > 0 ? 1 : -1;
        const r0x = -Math.sin(cur.yaw), r0z = Math.cos(cur.yaw);
        const cx = cur.x + dir * cfg.radius * r0x;
        const cz = cur.z + dir * cfg.radius * r0z;
        const startAng = Math.atan2(cur.z - cz, cur.x - cx);
        const endAng = startAng + cfg.angle;
        cur.x = cx + cfg.radius * Math.cos(endAng);
        cur.z = cz + cfg.radius * Math.sin(endAng);
        cur.yaw += cfg.angle;
      }
    });
    return cur;
  }

  function calcCost(pieceList) {
    return (pieceList || []).reduce((acc, t) => acc + ((PIECES[t] && PIECES[t].cost) || 0), 0);
  }

  function canAddPiece(pieceList, type, opts = {}) {
    if (!PIECES[type]) return { ok: false, msg: 'Unknown track piece.' };
    if (opts.banned && opts.banned.includes(type)) {
      return { ok: false, msg: `${PIECES[type].name} is locked out for this contract!` };
    }
    if ((pieceList || []).length >= MAX_PIECES) {
      return { ok: false, msg: `Max ${MAX_PIECES} pieces reached — remove one or press Clear.` };
    }
    if (isDropKind(type)) {
      const cur = cursorAfter(pieceList);
      if (cur.y <= MIN_Y + 1.5) {
        return { ok: false, msg: 'Track is already near ground level — add a Short or Tall Lift before a Drop!' };
      }
    }
    return { ok: true };
  }

  function compileTrack(pieceList) {
    const list = (pieceList && pieceList.length ? pieceList : ['flat']).slice(0, MAX_PIECES);
    const pts = [];
    const cur = { x: 0, y: 3.2, z: 0, yaw: 0 };

    // Built-in 10 m station launch platform
    const stationRaw = [];
    for (let i = 0; i <= 14; i++) {
      stationRaw.push({
        x: (i / 14) * 10, y: cur.y, z: 0,
        tx: 1, ty: 0, tz: 0,
        ux: 0, uy: 1, uz: 0,
        curvUp: 0
      });
    }
    cur.x = 10;
    appendSegment(pts, stationRaw, 'station', -1);

    list.forEach((type, idx) => {
      const cfg = PIECES[type] || PIECES.flat;
      let seg;
      if (type === 'turnL' || type === 'turnR') seg = buildTurn(cur, cfg, idx);
      else if (type === 'loop') seg = buildLoop(cur, cfg, idx);
      else seg = buildStraightOrHill(cur, cfg, type, idx);
      appendSegment(pts, seg.raw, cfg.zone, idx);
    });

    // Compute cumulative arc length, right vector, and bounding box
    let sAcc = 0;
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity, minZ = Infinity, maxZ = -Infinity;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i];
      if (i > 0) {
        const prev = pts[i - 1];
        sAcc += Math.hypot(p.x - prev.x, p.y - prev.y, p.z - prev.z);
      }
      p.s = sAcc;
      const [rx, ry, rz] = vNorm(...vCross([p.tx, p.ty, p.tz], [p.ux, p.uy, p.uz]));
      p.rx = rx; p.ry = ry; p.rz = rz;
      if (p.x < minX) minX = p.x;
      if (p.x > maxX) maxX = p.x;
      if (p.y < minY) minY = p.y;
      if (p.y > maxY) maxY = p.y;
      if (p.z < minZ) minZ = p.z;
      if (p.z > maxZ) maxZ = p.z;
    }

    const totalLength = sAcc;

    function sampleAt(sQuery) {
      if (sQuery <= 0) return Object.assign({}, pts[0]);
      if (sQuery >= totalLength) return Object.assign({}, pts[pts.length - 1]);
      let lo = 0, hi = pts.length - 1;
      while (lo + 1 < hi) {
        const mid = (lo + hi) >> 1;
        if (pts[mid].s <= sQuery) lo = mid; else hi = mid;
      }
      const a = pts[lo], b = pts[hi];
      const span = b.s - a.s || 1;
      const t = Math.max(0, Math.min(1, (sQuery - a.s) / span));
      const lerp = (u, v) => u + (v - u) * t;
      const [tx, ty, tz] = vNorm(lerp(a.tx, b.tx), lerp(a.ty, b.ty), lerp(a.tz, b.tz));
      const rawUx = lerp(a.ux, b.ux), rawUy = lerp(a.uy, b.uy), rawUz = lerp(a.uz, b.uz);
      const proj = rawUx * tx + rawUy * ty + rawUz * tz;
      const [ux, uy, uz] = vNorm(rawUx - proj * tx, rawUy - proj * ty, rawUz - proj * tz);
      const [rx, ry, rz] = vNorm(...vCross([tx, ty, tz], [ux, uy, uz]));
      return {
        s: sQuery,
        x: lerp(a.x, b.x), y: lerp(a.y, b.y), z: lerp(a.z, b.z),
        tx, ty, tz, ux, uy, uz, rx, ry, rz,
        curvUp: lerp(a.curvUp, b.curvUp),
        zone: t < 0.5 ? a.zone : b.zone,
        pieceIndex: t < 0.5 ? a.pieceIndex : b.pieceIndex
      };
    }

    const counts = {};
    list.forEach(t => { counts[t] = (counts[t] || 0) + 1; });
    const totalCost = calcCost(list);

    return {
      pieces: list,
      pts,
      totalLength,
      totalCost,
      sampleAt,
      counts,
      bounds: {
        minX, maxX, minY, maxY, minZ, maxZ,
        cx: (minX + maxX) * 0.5,
        cy: (minY + maxY) * 0.5,
        cz: (minZ + maxZ) * 0.5,
        span: Math.max(30, maxX - minX, maxZ - minZ, maxY * 1.4)
      }
    };
  }

  function encodeTrack(pieceList) {
    const clean = (pieceList || []).filter(p => PIECES[p]).slice(0, MAX_PIECES);
    const json = JSON.stringify(clean);
    if (typeof btoa === 'function') return 'CF1_' + btoa(json);
    return 'CF1_' + Buffer.from(json, 'utf8').toString('base64');
  }

  function decodeTrack(code) {
    if (!code || typeof code !== 'string') return null;
    const trimmed = code.trim().replace(/^#?track=/, '');
    if (!trimmed.startsWith('CF1_')) return null;
    try {
      const b64 = trimmed.slice(4);
      const json = typeof atob === 'function' ? atob(b64) : Buffer.from(b64, 'base64').toString('utf8');
      const arr = JSON.parse(json);
      if (!Array.isArray(arr) || !arr.length) return null;
      const valid = arr.filter(p => !!PIECES[p]).slice(0, MAX_PIECES);
      return valid.length ? valid : null;
    } catch (e) {
      return null;
    }
  }

  const Track = {
    MIN_Y, MAX_PIECES, PIECE_ORDER, PIECES, PRESETS,
    cursorAfter, calcCost, canAddPiece, compileTrack, encodeTrack, decodeTrack
  };

  root.CoasterTrack = Track;
  if (typeof module !== 'undefined' && module.exports) module.exports = Track;
})(typeof window !== 'undefined' ? window : globalThis);
