// Launch Party mini-games. Each game type gives the projector and the phones the same interface:
//   drawBoard(ctx, L, W, H, t, small) -> view       the level itself
//   run(L, entries) -> play                           simulates everyone's shots together (projector only)
//     play = { tMax, results:{uid:{pts,hit,...}}, marks:[...], trail:[...], events:[{t,type}], frame(ctx,t,v), labelAt(uid) }
//   drawMarks(ctx, L, v, marks)                       faded leftovers of earlier shots at this level
//   pad: { rows, hint, input(L,x,y,W,H,aim), draw(c,L,W,H,o) }   the phone's aiming map
//   feedback(L, r)                                    one plain-words line for the phone after a shot
// A shot is always { a: 0..90, p: 0..1 } (that's all the database accepts); each game decides what a and p mean.
(function () {
  'use strict';
  const LV = window.LaunchLevels, emoji = LV.emoji, INK = '#1b1b1b';
  const rnd = (a, b) => a + Math.random() * (b - a);
  const r1 = (v) => Math.round(v * 10) / 10;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const shuffle = (arr) => { const a = [...arr]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  function disc(c, x, y, r, fill, lw = 2) { c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fillStyle = fill; c.fill(); if (lw) { c.lineWidth = lw; c.strokeStyle = INK; c.stroke(); } }
  function tag(c, n, x, y, fill) {
    disc(c, x, y, 8, fill, 2);
    c.fillStyle = '#fff'; c.font = '800 11px system-ui'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(n, x, y + 0.5);
  }
  function arrow(c, x0, y0, x1, y1, color, width, head = 12) {
    const ang = Math.atan2(y1 - y0, x1 - x0);
    c.save(); c.strokeStyle = color; c.fillStyle = color; c.lineWidth = width; c.lineCap = 'round';
    c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke();
    c.beginPath(); c.moveTo(x1, y1);
    c.lineTo(x1 - Math.cos(ang - 0.5) * head, y1 - Math.sin(ang - 0.5) * head); c.lineTo(x1 - Math.cos(ang + 0.5) * head, y1 - Math.sin(ang + 0.5) * head);
    c.closePath(); c.fill(); c.restore();
  }
  function label(c, text, x, y) {
    c.font = '800 18px system-ui'; const w = c.measureText(text).width + 16;
    x = clamp(x, w / 2 + 4, 956 - w / 2); y = clamp(y, 18, 462);
    c.fillStyle = '#fff8e7'; c.fillRect(x - w / 2, y - 14, w, 28); c.lineWidth = 2; c.strokeStyle = INK; c.strokeRect(x - w / 2, y - 14, w, 28);
    c.fillStyle = INK; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(text, x, y);
  }
  // Closest-to-the-goal bonus, shared by the aiming games.
  function closestBonus(results) {
    const landed = Object.values(results).filter((r) => r.landed);
    if (!landed.length) return;
    const best = landed.reduce((a, b) => (Math.abs(b.miss) < Math.abs(a.miss) ? b : a));
    best.closest = true; best.pts += 200;
  }
  const base = (o) => Object.assign({ pts: 0, hit: false, landed: false, closest: false, ring: false, miss: 0, end: 'none', by: null, x: 0, y: 0 }, o);

  // =====================================================================================
  // 🚀 LAUNCH (projectile motion) — wraps levels.js
  // =====================================================================================
  const launch = {
    name: 'Launch', icon: '🚀', defaultAim: () => ({ a: 45, p: 0.6 }),
    drawBoard: (c, L, W, H, t, small) => LV.drawLevel(c, L, W, H, t, small),
    run(L, entries) {
      const shots = entries.map((e) => { const res = LV.simulate(L, e.shot); const s = LV.score(L, res); return { e, res, s }; });
      const results = {};
      for (const sh of shots) {
        const onGoal = L.target.kind === 'roof' ? sh.res.end === 'roof' : sh.res.end === 'ground';
        results[sh.e.uid] = base({ ...sh.s, landed: onGoal });
      }
      closestBonus(results);
      const tMax = Math.max(0.5, ...shots.map((s) => s.res.t));
      const v = LV.view(L, 960, 480);
      const events = [{ t: 0, type: 'launch' }, ...shots.map((sh) => {
        const r = results[sh.e.uid];
        return { t: sh.res.t, type: r.end === 'wall' ? 'bonk' : r.hit ? (L.target.kind === 'pool' ? 'splash' : 'hit') : 'thud' };
      })];
      return {
        tMax, results, events, trail: [],
        marks: shots.map((sh) => ({ avatar: sh.e.avatar, x: sh.res.x, y: sh.res.y })),
        frame(c, simT, v) {
          for (const sh of shots) {
            const { path, t } = sh.res, r = results[sh.e.uid];
            const k = Math.max(0, Math.min(path.length - 1, Math.floor((Math.min(simT, t) / Math.max(t, 1e-6)) * (path.length - 1)) || 0));
            c.save(); c.strokeStyle = 'rgba(27,27,27,.28)'; c.lineWidth = 2; c.setLineDash([4, 6]); c.beginPath();
            for (let i = 0; i <= k; i++) c.lineTo(v.X(path[i][0]), v.Y(path[i][1]));
            c.stroke(); c.restore();
            const [x, y] = path[k], px = v.X(x), py = v.Y(y), down = simT >= t;
            if (py < 0) { emoji(c, sh.e.avatar, px, 16, 22); emoji(c, '↑', px + 16, 16, 16); }
            else emoji(c, sh.e.avatar, px, py - (down ? 14 : 0), down ? 26 : 30);
            if (down) {
              const e = r.end === 'wall' ? '💥' : r.hit ? (L.target.kind === 'pool' ? '💦' : '⭐') : r.end === 'out' ? '' : '💨';
              if (e) emoji(c, e, px + 14, py - 30, 20);
            }
          }
        },
        labelAt: (uid) => { const sh = shots.find((s) => s.e.uid === uid); return [v.X(sh.res.x), v.Y(sh.res.y) - 64]; },
      };
    },
    drawMarks(c, L, v, marks) {
      c.save(); c.globalAlpha = 0.35;
      for (const m of marks) emoji(c, m.avatar, v.X(m.x), v.Y(m.y) - 12, 22);
      c.restore();
    },
    pad: {
      rows: [{ key: 'a', label: 'Angle', min: 5, max: 85, step: 1, fmt: (v) => `${Math.round(v)}°` },
             { key: 'p', label: 'Power', min: 0.1, max: 1, step: 0.01, fmt: (v) => `${Math.round(v * 100)}%` }],
      hint: 'Drag on the picture to aim. Longer arrow = more power.',
      input(L, x, y, W, H, aim) {
        const v = LV.view(L, W, H), dx = x - v.X(0), dy = v.gy - y;
        aim.a = Math.round(clamp(Math.atan2(dy, Math.max(dx, 0.01)) * 180 / Math.PI, 5, 85));
        aim.p = Math.round(clamp(Math.hypot(dx, dy) / (W * 0.8), 0.1, 1) * 100) / 100;
      },
      draw(c, L, W, H, o) {
        const v = LV.drawLevel(c, L, W, H, 0, true);
        const tip = (s) => { const len = s.p * W * 0.8, rad = s.a * Math.PI / 180, x0 = v.X(0), y0 = v.gy - 6; return [x0, y0, x0 + Math.cos(rad) * len, y0 - Math.sin(rad) * len]; };
        for (const h of o.history) {
          const [x0, y0, x1, y1] = tip(h); arrow(c, x0, y0, x1, y1, 'rgba(27,27,27,.22)', 3);
          tag(c, h.n, x1, y1, '#8a8478');
          tag(c, h.n, clamp(v.X(h.x), 8, W - 8), Math.max(8, v.Y(h.y) - 9), h.hit ? '#2e9b4f' : '#d4472c');
        }
        if (o.guide) {   // only the first part of the path: enough to see the curve start, not where it lands
          const path = LV.simulate(L, o.aim).path, n = Math.max(6, Math.floor(path.length * 0.4)), step = Math.max(2, Math.floor(n / 9));
          c.save(); c.fillStyle = '#fff'; c.strokeStyle = INK; c.lineWidth = 1.5;
          for (let i = step; i < n; i += step) { c.beginPath(); c.arc(v.X(path[i][0]), v.Y(path[i][1]), 3.2, 0, 7); c.fill(); c.stroke(); }
          c.restore();
        }
        const [x0, y0, x1, y1] = tip(o.aim); arrow(c, x0, y0, x1, y1, '#d4472c', 5);
        emoji(c, o.avatar, v.X(0), v.gy - 16, 20);
      },
    },
    feedback: (L, r) => LV.feedback(L, r),
  };

  // =====================================================================================
  // 🥌 SHUFFLEBOARD (friction) — top-down court. a = lane (0 top … 90 bottom), p = push strength.
  // Pucks are released one after another, so later pucks can knock earlier ones away.
  // =====================================================================================
  const SH = { CL: 12, CW: 3, R: 0.22, VMAX: 7.9, X0: 0.6, Z: [[9, 300], [10, 600], [11, 1000]] };
  const shLaneY = (a) => SH.R + 0.05 + (a / 90) * (SH.CW - 2 * (SH.R + 0.05));
  function shView(W, H) {
    const ppm = (W * 0.92) / SH.CL, ox = W * 0.04, oy = H / 2 - (SH.CW * ppm) / 2;
    return { ppm, X: (x) => ox + x * ppm, Y: (y) => oy + y * ppm };
  }
  const SURF = { wood: ['#e8c68f', '#d9b57c'], ice: ['#e3f5fc', '#c9e8f5'], sand: ['#dcc79a', '#c9b07b'] };
  const shuffle_ = {
    name: 'Shuffleboard', icon: '🥌', defaultAim: () => ({ a: 45, p: 0.5 }),
    drawBoard(c, L, W, H, t, small) {
      const v = shView(W, H), [f1, f2] = SURF[L.surface];
      c.fillStyle = '#5b6b7a'; c.fillRect(0, 0, W, H);
      const x0 = v.X(0), y0 = v.Y(0), cw = SH.CL * v.ppm, ch = SH.CW * v.ppm;
      c.fillStyle = f1; c.fillRect(x0, y0, cw, ch);
      c.fillStyle = f2;
      if (L.surface === 'wood') for (let i = 1; i < 6; i++) c.fillRect(x0, y0 + (ch * i) / 6, cw, 1);
      if (L.surface === 'sand') for (let i = 0; i < (small ? 60 : 260); i++) c.fillRect(x0 + ((i * 97) % cw), y0 + ((i * 53) % ch), 2, 2);
      if (L.surface === 'ice') { c.strokeStyle = '#fff'; c.lineWidth = 2; for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(x0 + cw * (0.1 + i * 0.15), y0 + ch * 0.2); c.lineTo(x0 + cw * (0.16 + i * 0.15), y0 + ch * 0.45); c.stroke(); } }
      const zc = ['#f6d98a', '#f2b45a', '#e2702a'];
      SH.Z.forEach(([zx, pts], i) => {
        const zx2 = i < 2 ? SH.Z[i + 1][0] : SH.CL;
        c.fillStyle = zc[i]; c.globalAlpha = 0.8; c.fillRect(v.X(zx), y0, (zx2 - zx) * v.ppm, ch); c.globalAlpha = 1;
        c.strokeStyle = INK; c.lineWidth = small ? 1 : 2; c.beginPath(); c.moveTo(v.X(zx), y0); c.lineTo(v.X(zx), y0 + ch); c.stroke();
        c.fillStyle = INK; c.font = `900 ${small ? 9 : 22}px system-ui`; c.textAlign = 'center'; c.textBaseline = 'middle';
        c.fillText(small ? pts : `${pts}`, v.X((zx + zx2) / 2), y0 + ch / 2);
      });
      c.lineWidth = small ? 2 : 4; c.strokeStyle = INK; c.strokeRect(x0, y0, cw, ch);
      c.save(); c.setLineDash([6, 6]); c.lineWidth = small ? 1 : 2; c.beginPath(); c.moveTo(v.X(SH.X0), y0); c.lineTo(v.X(SH.X0), y0 + ch); c.stroke(); c.restore();
      if (!small) {
        c.fillStyle = '#fff'; c.font = '800 18px system-ui'; c.textAlign = 'center';
        c.fillText('START', v.X(SH.X0), y0 - 14); c.fillText('↓ fall off the end = 0', v.X(SH.CL) - 80, y0 + ch + 22);
        c.fillText({ wood: 'Wood floor', ice: 'ICE: almost no friction', sand: 'SANDPAPER: lots of friction' }[L.surface], v.X(3.5), y0 + ch + 22);
      }
      return v;
    },
    run(L, entries) {
      const mu = L.mu * 10, n = entries.length, gap = Math.min(0.45, 4 / Math.max(1, n));
      const order = shuffle(entries.map((_, i) => i));
      const P = entries.map((e, i) => ({ e, x: SH.X0, y: shLaneY(e.shot.a), vx: 0, vy: 0, v0: e.shot.p * SH.VMAX, rel: order.indexOf(i) * gap, on: false, out: null, by: null }));
      const dt = 1 / 240, frames = [], events = [];
      let t = 0, step = 0, lastBonk = -1;
      while (t < 30) {
        for (const p of P) if (!p.on && t >= p.rel) { p.on = true; p.vx = p.v0; events.push({ t, type: 'slide' }); }
        for (const p of P) {
          if (!p.on || p.out) continue;
          const s = Math.hypot(p.vx, p.vy);
          if (s > 0) { const ns = Math.max(0, s - mu * dt); p.vx *= ns / s; p.vy *= ns / s; }
          p.x += p.vx * dt; p.y += p.vy * dt;
        }
        for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) {
          const a = P[i], b = P[j];
          if (!a.on || !b.on || a.out || b.out) continue;
          const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy);
          if (d >= 2 * SH.R || d === 0) continue;
          const nx = dx / d, ny = dy / d, rel = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny;
          if (rel > 0) {
            const J = rel * 0.95;   // equal masses, restitution 0.9
            const sa = Math.hypot(a.vx, a.vy), sb = Math.hypot(b.vx, b.vy);
            a.vx -= J * nx; a.vy -= J * ny; b.vx += J * nx; b.vy += J * ny;
            if (sa > sb) b.by = a.e; else a.by = b.e;
            if (t - lastBonk > 0.08) { events.push({ t, type: 'bonk' }); lastBonk = t; }
          }
          const o = (2 * SH.R - d) / 2; a.x -= nx * o; a.y -= ny * o; b.x += nx * o; b.y += ny * o;
        }
        for (const p of P) {
          if (!p.on || p.out) continue;
          if (p.x - SH.R > SH.CL) { p.out = 'off'; events.push({ t, type: 'thud' }); }
          else if (p.y - SH.R < 0 || p.y + SH.R > SH.CW) { p.out = 'gutter'; p.y = clamp(p.y, -SH.R, SH.CW + SH.R); events.push({ t, type: 'thud' }); }
        }
        if (step++ % 4 === 0) frames.push(P.map((p) => [p.x, p.y, p.on ? 1 : 0, p.out ? 1 : 0]));
        t += dt;
        if (P.every((p) => p.on && (p.out || Math.hypot(p.vx, p.vy) < 1e-3))) break;
      }
      frames.push(P.map((p) => [p.x, p.y, 1, p.out ? 1 : 0]));
      const results = {};
      for (const p of P) {
        const by = p.by ? `${p.by.avatar} ${p.by.name}` : null;
        if (p.out) { results[p.e.uid] = base({ end: p.out, by, miss: p.out === 'off' ? 5 : 0, x: r1(p.x), y: r1(p.y) }); continue; }
        let pts = 0; for (const [zx, zp] of SH.Z) if (p.x >= zx) pts = zp;
        results[p.e.uid] = base({ pts, hit: pts === 1000, landed: true, end: 'stop', by, miss: r1(p.x - 11.5), x: r1(p.x), y: r1(p.y) });
      }
      closestBonus(results);
      const v = shView(960, 480), tMax = frames.length / 60;
      return {
        tMax, results, events, trail: [],
        marks: P.filter((p) => !p.out).map((p) => ({ avatar: p.e.avatar, x: p.x, y: p.y })),
        frame(c, simT, v) {
          const f = frames[Math.min(frames.length - 1, Math.floor(simT * 60))];
          P.forEach((p, i) => {
            const [x, y, on, out] = f[i]; if (!on) return;
            c.save(); if (out) c.globalAlpha = 0.3;
            disc(c, v.X(x), v.Y(y), SH.R * v.ppm, '#fff', 2);
            emoji(c, p.e.avatar, v.X(x), v.Y(y) + 1, SH.R * v.ppm * 1.4);
            c.restore();
          });
        },
        labelAt: (uid) => { const p = P.find((q) => q.e.uid === uid); return [v.X(p.x), v.Y(p.y) - 36]; },
      };
    },
    drawMarks(c, L, v, marks) {
      c.save(); c.globalAlpha = 0.3;
      for (const m of marks) { disc(c, v.X(m.x), v.Y(m.y), SH.R * v.ppm, '#fff', 1); emoji(c, m.avatar, v.X(m.x), v.Y(m.y) + 1, SH.R * v.ppm * 1.2); }
      c.restore();
    },
    pad: {
      rows: [{ key: 'a', label: 'Lane', min: 0, max: 90, step: 9, fmt: (v) => `${Math.round(v / 9) + 1} of 11` },
             { key: 'p', label: 'Push', min: 0.05, max: 1, step: 0.01, fmt: (v) => `${Math.round(v * 100)}%` }],
      hint: 'Touch the court to pick your lane. Drag right for a harder push.',
      input(L, x, y, W, H, aim) {
        const v = shView(W, H), top = v.Y(shLaneY(0)), bot = v.Y(shLaneY(90));
        aim.a = Math.round(clamp((y - top) / (bot - top), 0, 1) * 10) * 9;
        aim.p = Math.round(clamp((x - v.X(SH.X0)) / (v.X(SH.CL) - v.X(SH.X0)), 0.05, 1) * 100) / 100;
      },
      draw(c, L, W, H, o) {
        const v = shuffle_.drawBoard(c, L, W, H, 0, true), len = v.X(SH.CL) - v.X(SH.X0);
        for (const h of o.history) {
          const y = v.Y(shLaneY(h.a)); arrow(c, v.X(SH.X0), y, v.X(SH.X0) + h.p * len, y, 'rgba(27,27,27,.25)', 3, 9);
          tag(c, h.n, clamp(v.X(h.x), 8, W - 8), clamp(v.Y(h.y), 8, H - 8), h.hit ? '#2e9b4f' : '#d4472c');
        }
        const y = v.Y(shLaneY(o.aim.a));
        arrow(c, v.X(SH.X0), y, v.X(SH.X0) + Math.max(10, o.aim.p * len), y, '#d4472c', 4, 10);
        disc(c, v.X(SH.X0), y, SH.R * v.ppm + 1, '#fff', 1.5); emoji(c, o.avatar, v.X(SH.X0), y + 1, SH.R * v.ppm * 1.5);
      },
    },
    feedback(L, r) {
      if (!r) return "You didn't push this round.";
      if (r.end === 'off') return r.by ? `Knocked off the end by ${r.by}!` : 'Too hard! You slid off the end. Use less push.';
      if (r.end === 'gutter') return r.by ? `Knocked into the gutter by ${r.by}!` : 'Into the gutter!';
      if (r.hit) return 'In the 1000 zone!';
      if (r.pts) return `In the ${r.pts} zone. Try a little ${r.miss < 0 ? 'more' : 'less'} push.`;
      return -r.miss > 4 ? 'Way short. Push a lot harder!' : 'Short. Push a little harder!';
    },
  };

  // =====================================================================================
  // 🏗️ WRECKING BALL (collisions & momentum) — top-down board. a = across (0 … 90), p = down (0 … 1).
  // Players place a piece, then the ball sweeps through on a random line. Survivors score by ring.
  // =====================================================================================
  const WB = { B: 8, r: 0.3, mu: 6, speed: 9, rings: [[1.3, 1000], [2.6, 600]] };
  function wbView(W, H) {
    const side = H * 0.92, ppm = side / WB.B, ox = (W - side) / 2, oy = (H - side) / 2;
    return { ppm, side, X: (x) => ox + x * ppm, Y: (y) => oy + y * ppm };
  }
  const wbPlace = (s) => [WB.r + (s.a / 90) * (WB.B - 2 * WB.r), WB.r + s.p * (WB.B - 2 * WB.r)];
  const wbZone = (x, y) => { const d = Math.hypot(x - WB.B / 2, y - WB.B / 2); for (const [rr, pts] of WB.rings) if (d < rr) return pts; return 300; };
  function wbBall(c, x, y, R, chainTo) {
    if (chainTo) { c.save(); c.strokeStyle = '#555'; c.lineWidth = 3; c.setLineDash([3, 3]); c.beginPath(); c.moveTo(x, y); c.lineTo(chainTo[0], chainTo[1]); c.stroke(); c.restore(); }
    disc(c, x, y, R, '#3a3a44', 3);
    c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.arc(x - R * 0.3, y - R * 0.3, R * 0.3, 0, 7); c.fill();
  }
  const wreck = {
    name: 'Wrecking Ball', icon: '🏗️', defaultAim: () => ({ a: 45, p: 0.5 }),
    drawBoard(c, L, W, H, t, small) {
      const v = wbView(W, H), C = WB.B / 2;
      c.fillStyle = '#7d5a3c'; c.fillRect(0, 0, W, H);
      c.fillStyle = '#f4ead2'; c.fillRect(v.X(0), v.Y(0), v.side, v.side);
      disc(c, v.X(C), v.Y(C), WB.rings[1][0] * v.ppm, '#bfe3c6', small ? 1 : 2);
      disc(c, v.X(C), v.Y(C), WB.rings[0][0] * v.ppm, '#f2c230', small ? 1 : 2);
      c.lineWidth = small ? 2 : 4; c.strokeStyle = INK; c.strokeRect(v.X(0), v.Y(0), v.side, v.side);
      c.fillStyle = INK; c.font = `900 ${small ? 9 : 20}px system-ui`; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText('1000', v.X(C), v.Y(C)); c.fillText('600', v.X(C), v.Y(C - 1.95)); c.fillText('300', v.X(C), v.Y(0.45));
      if (!small) {
        c.fillStyle = '#fff'; c.font = '800 18px system-ui';
        c.fillText(L.balls > 1 ? 'TWO balls!' : L.R > 1.2 ? 'GIANT ball!' : 'One ball', v.X(0) / 2, H / 2 - 12);
        c.fillText('Survive to score', v.X(0) / 2, H / 2 + 14);
      }
      return v;
    },
    run(L, entries) {
      const P = entries.map((e) => { const [x, y] = wbPlace(e.shot); return { e, x, y, x0: x, y0: y, vx: 0, vy: 0, out: false, by: null }; });
      for (let it = 0; it < 40; it++) for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) {   // spread stacked pieces
        const a = P[i], b = P[j]; let dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy);
        if (d >= 2 * WB.r) continue; if (d < 1e-6) { dx = Math.random() - 0.5; dy = Math.random() - 0.5; d = Math.hypot(dx, dy); }
        const o = (2 * WB.r - d) / 2 + 0.001; a.x -= (dx / d) * o; a.y -= (dy / d) * o; b.x += (dx / d) * o; b.y += (dy / d) * o;
      }
      P.forEach((p) => { p.x = clamp(p.x, WB.r, WB.B - WB.r); p.y = clamp(p.y, WB.r, WB.B - WB.r); p.x0 = p.x; p.y0 = p.y; });
      const C = WB.B / 2, balls = [];
      for (let k = 0; k < L.balls; k++) {
        const th = Math.random() * Math.PI * 2, off = rnd(-2.6, 2.6), dx = Math.cos(th), dy = Math.sin(th);
        const back = 4 + L.R + 2.5, len = 2 * back;
        const sx = C - dy * off - dx * back, sy = C + dx * off - dy * back;
        balls.push({ sx, sy, dx, dy, len, t0: 1 + k * 1.6, x: sx, y: sy, on: false });
      }
      const dt = 1 / 240, frames = [], events = [];
      let t = 0, step = 0, lastBonk = -1;
      while (t < 20) {
        for (const b of balls) {
          const s = (t - b.t0) * WB.speed;
          b.on = s >= 0 && s <= b.len; b.x = b.sx + b.dx * clamp(s, 0, b.len); b.y = b.sy + b.dy * clamp(s, 0, b.len);
          if (b.on && !b.whoosh) { b.whoosh = true; events.push({ t, type: 'launch' }); }
          if (!b.on) continue;
          for (const p of P) {
            if (p.out) continue;
            const dx = p.x - b.x, dy = p.y - b.y, d = Math.hypot(dx, dy);
            if (d >= L.R + WB.r || d === 0) continue;
            const nx = dx / d, ny = dy / d, rel = (p.vx - b.dx * WB.speed) * nx + (p.vy - b.dy * WB.speed) * ny;
            if (rel < 0) { p.vx -= 1.5 * rel * nx; p.vy -= 1.5 * rel * ny; p.by = 'ball'; if (t - lastBonk > 0.06) { events.push({ t, type: 'bonk' }); lastBonk = t; } }
            p.x = b.x + nx * (L.R + WB.r); p.y = b.y + ny * (L.R + WB.r);
          }
        }
        for (const p of P) {
          if (p.out) continue;
          const s = Math.hypot(p.vx, p.vy);
          if (s > 0) { const ns = Math.max(0, s - WB.mu * dt); p.vx *= ns / s; p.vy *= ns / s; }
          p.x += p.vx * dt; p.y += p.vy * dt;
          if (p.x < 0 || p.y < 0 || p.x > WB.B || p.y > WB.B) { p.out = true; events.push({ t, type: 'thud' }); }
        }
        for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) {
          const a = P[i], b = P[j]; if (a.out || b.out) continue;
          const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy);
          if (d >= 2 * WB.r || d === 0) continue;
          const nx = dx / d, ny = dy / d, rel = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny;
          if (rel > 0) {
            const sa = Math.hypot(a.vx, a.vy), sb = Math.hypot(b.vx, b.vy), J = rel * 0.95;
            a.vx -= J * nx; a.vy -= J * ny; b.vx += J * nx; b.vy += J * ny;
            if (sa > sb) b.by = a.e; else a.by = b.e;
          }
          const o = (2 * WB.r - d) / 2; a.x -= nx * o; a.y -= ny * o; b.x += nx * o; b.y += ny * o;
        }
        if (step++ % 4 === 0) frames.push([P.map((p) => [p.x, p.y, p.out ? 1 : 0]), balls.map((b) => [b.x, b.y, b.on ? 1 : 0])]);
        t += dt;
        if (t > balls[balls.length - 1].t0 + balls[balls.length - 1].len / WB.speed && P.every((p) => p.out || Math.hypot(p.vx, p.vy) < 1e-3)) break;
      }
      frames.push([P.map((p) => [p.x, p.y, p.out ? 1 : 0]), balls.map((b) => [b.x, b.y, 0])]);
      const results = {};
      for (const p of P) {
        const by = p.by === 'ball' ? 'the wrecking ball' : p.by ? `${p.by.avatar} ${p.by.name}` : null;
        const bumped = Math.hypot(p.x - p.x0, p.y - p.y0) > 0.15;
        if (p.out) results[p.e.uid] = base({ end: 'out', by, x: r1(p.x), y: r1(p.y) });
        else { const pts = wbZone(p.x, p.y); results[p.e.uid] = base({ pts, hit: pts === 1000, landed: true, end: bumped ? 'bumped' : 'safe', by, x: r1(p.x), y: r1(p.y) }); }
      }
      const v = wbView(960, 480), tMax = frames.length / 60;
      const trail = balls.map((b) => ({ x1: r1(b.sx), y1: r1(b.sy), x2: r1(b.sx + b.dx * b.len), y2: r1(b.sy + b.dy * b.len), R: L.R }));
      return {
        tMax, results, events, trail, marks: trail,
        frame(c, simT, v) {
          const [ps, bs] = frames[Math.min(frames.length - 1, Math.floor(simT * 60))];
          // Warning arrows show where each ball comes in, just before it arrives.
          balls.forEach((b, i) => {
            if (simT > b.t0 - 0.9 && simT < b.t0 + 0.25) {
              const ex = clamp(b.sx + b.dx * (b.len / 2 - 4.4), -0.2, WB.B + 0.2), ey = clamp(b.sy + b.dy * (b.len / 2 - 4.4), -0.2, WB.B + 0.2);
              if (Math.floor(simT * 6) % 2 === 0) arrow(c, v.X(ex - b.dx * 1.4), v.Y(ey - b.dy * 1.4), v.X(ex), v.Y(ey), '#d4472c', 8, 22);
            }
          });
          P.forEach((p, i) => {
            const [x, y, out] = ps[i];
            c.save(); if (out) c.globalAlpha = 0.3;
            disc(c, v.X(x), v.Y(y), WB.r * v.ppm, '#fff', 2); emoji(c, p.e.avatar, v.X(x), v.Y(y) + 1, WB.r * v.ppm * 1.5);
            c.restore();
          });
          bs.forEach(([x, y, on]) => { if (on) wbBall(c, v.X(x), v.Y(y), L.R * v.ppm); });
        },
        labelAt: (uid) => { const p = P.find((q) => q.e.uid === uid); return [v.X(p.x), v.Y(p.y) - 34]; },
      };
    },
    drawMarks(c, L, v, marks) {
      c.save(); c.beginPath(); c.rect(v.X(0), v.Y(0), v.side, v.side); c.clip(); c.lineCap = 'round';
      for (const m of marks) {
        c.strokeStyle = 'rgba(58,58,68,.12)'; c.lineWidth = m.R * 2 * v.ppm;
        c.beginPath(); c.moveTo(v.X(m.x1), v.Y(m.y1)); c.lineTo(v.X(m.x2), v.Y(m.y2)); c.stroke();
      }
      c.restore();
    },
    pad: {
      rows: [],
      hint: 'Tap the board to place your piece. The middle scores most, but the ball hits it most!',
      input(L, x, y, W, H, aim) {
        const v = wbView(W, H), bx = (x - v.X(0)) / v.ppm, by = (y - v.Y(0)) / v.ppm;
        aim.a = Math.round(clamp((bx - WB.r) / (WB.B - 2 * WB.r), 0, 1) * 900) / 10;
        aim.p = Math.round(clamp((by - WB.r) / (WB.B - 2 * WB.r), 0, 1) * 100) / 100;
      },
      draw(c, L, W, H, o) {
        const v = wreck.drawBoard(c, L, W, H, 0, true);
        wreck.drawMarks(c, L, v, o.trails || []);
        for (const h of o.history) { const [x, y] = wbPlace(h); tag(c, h.n, v.X(x), v.Y(y), h.landed ? '#2e9b4f' : '#d4472c'); }
        const [x, y] = wbPlace(o.aim);
        disc(c, v.X(x), v.Y(y), WB.r * v.ppm + 3, '#fff', 2); emoji(c, o.avatar, v.X(x), v.Y(y) + 1, 16);
      },
    },
    feedback(L, r) {
      if (!r) return "You didn't place a piece this round.";
      if (r.end === 'out') return r.by === 'the wrecking ball' ? 'SMASH! The wrecking ball knocked you off the board.' : r.by ? `Knocked off by ${r.by}!` : 'You fell off the board!';
      const bump = r.end === 'bumped' ? ' You got bumped, but you stayed on!' : '';
      if (r.pts === 1000) return `You survived in the middle! Big points!${bump}`;
      if (r.pts === 600) return `You survived in the green ring.${bump}`;
      return `Safe on the outside: safer, but fewer points.${bump}`;
    },
  };

  // =====================================================================================
  // 🎱 SINK IT! (collisions) — top-down table. Slide your puck into the target puck and knock the
  // target into the hole. a = aim direction (0 = straight up … 45 = right … 90 = straight down), p = power.
  // Every player gets their own copy of the table, so shots don't interfere.
  // =====================================================================================
  const PT = { TL: 10, TW: 5, r: 0.25, hole: 0.5, VMAX: 6.2, S0: [1.2, 2.5], e: 0.95, cushion: 0.8 };
  const ptDir = (a) => ((a / 90) * 180 - 90) * Math.PI / 180;     // radians, y down
  const ptAim = (dx, dy) => clamp(Math.round((Math.atan2(dy, dx) * 180 / Math.PI + 90) / 2 * 10) / 10, 0, 90);
  function ptView(W, H) {
    const ppm = Math.min((W * 0.92) / PT.TL, (H * 0.9) / PT.TW), ox = (W - PT.TL * ppm) / 2, oy = (H - PT.TW * ppm) / 2;
    return { ppm, X: (x) => ox + x * ppm, Y: (y) => oy + y * ppm };
  }
  // Bounce a puck off the level's bumpers (round, bouncy) and blocks (wood). Returns true on a hit.
  function ptObstacles(L, p) {
    let hit = false;
    for (const o of L.posts || []) {
      const dx = p.x - o.x, dy = p.y - o.y, d = Math.hypot(dx, dy);
      if (d >= o.r + PT.r || d === 0) continue;
      const nx = dx / d, ny = dy / d, vn = p.vx * nx + p.vy * ny;
      if (vn < 0) { p.vx -= 1.9 * vn * nx; p.vy -= 1.9 * vn * ny; hit = true; }
      p.x = o.x + nx * (o.r + PT.r); p.y = o.y + ny * (o.r + PT.r);
    }
    for (const b of L.blocks || []) {
      const cx = clamp(p.x, b.x, b.x + b.w), cy = clamp(p.y, b.y, b.y + b.h);
      let dx = p.x - cx, dy = p.y - cy, d = Math.hypot(dx, dy);
      if (d >= PT.r) continue;
      if (d === 0) {   // centre got inside: push out the shortest way
        const opts = [[p.x - b.x, -1, 0], [b.x + b.w - p.x, 1, 0], [p.y - b.y, 0, -1], [b.y + b.h - p.y, 0, 1]].sort((u, v) => u[0] - v[0]);
        dx = opts[0][1]; dy = opts[0][2]; d = 1;
        p.x = opts[0][1] ? (opts[0][1] < 0 ? b.x : b.x + b.w) : p.x; p.y = opts[0][2] ? (opts[0][2] < 0 ? b.y : b.y + b.h) : p.y;
      }
      const nx = dx / d, ny = dy / d, vn = p.vx * nx + p.vy * ny;
      if (vn < 0) { p.vx -= 1.7 * vn * nx; p.vy -= 1.7 * vn * ny; hit = true; }
      const qx = clamp(p.x, b.x, b.x + b.w), qy = clamp(p.y, b.y, b.y + b.h);
      p.x = qx + nx * PT.r; p.y = qy + ny * PT.r;
    }
    return hit;
  }
  function ptSim(L, shot) {
    const th = ptDir(shot.a), v0 = shot.p * PT.VMAX, mu = L.mu * 10, dt = 1 / 240;
    const S = { x: PT.S0[0], y: PT.S0[1], vx: Math.cos(th) * v0, vy: Math.sin(th) * v0, in: false };
    const T = { x: L.target.x, y: L.target.y, vx: 0, vy: 0, in: false };
    const frames = [], ev = [];
    let t = 0, step = 0, touched = false, best = Infinity, bestY = T.y, moved = false;
    while (t < 20) {
      for (const p of [S, T]) {
        if (p.in) continue;
        const s = Math.hypot(p.vx, p.vy);
        if (s > 0) { const ns = Math.max(0, s - mu * dt); p.vx *= ns / s; p.vy *= ns / s; }
        p.x += p.vx * dt; p.y += p.vy * dt;
        let bonk = false;
        if (p.x < PT.r) { p.x = PT.r; p.vx = Math.abs(p.vx) * PT.cushion; bonk = true; }
        if (p.x > PT.TL - PT.r) { p.x = PT.TL - PT.r; p.vx = -Math.abs(p.vx) * PT.cushion; bonk = true; }
        if (p.y < PT.r) { p.y = PT.r; p.vy = Math.abs(p.vy) * PT.cushion; bonk = true; }
        if (p.y > PT.TW - PT.r) { p.y = PT.TW - PT.r; p.vy = -Math.abs(p.vy) * PT.cushion; bonk = true; }
        if (bonk && s > 0.6) ev.push({ t, type: 'thud' });
        if (ptObstacles(L, p) && s > 0.3) ev.push({ t, type: 'bonk' });
        if (Math.hypot(p.x - L.hole.x, p.y - L.hole.y) < PT.hole) { p.in = true; p.vx = p.vy = 0; p.x = L.hole.x; p.y = L.hole.y; ev.push({ t, type: p === T ? 'hit' : 'bonk' }); }
      }
      if (!S.in && !T.in) {
        const dx = T.x - S.x, dy = T.y - S.y, d = Math.hypot(dx, dy);
        if (d < 2 * PT.r && d > 0) {
          const nx = dx / d, ny = dy / d, rel = (S.vx - T.vx) * nx + (S.vy - T.vy) * ny;
          if (rel > 0) { const J = rel * (1 + PT.e) / 2; S.vx -= J * nx; S.vy -= J * ny; T.vx += J * nx; T.vy += J * ny; if (!touched) ev.push({ t, type: 'bonk' }); touched = true; }
          const o = (2 * PT.r - d) / 2; S.x -= nx * o; S.y -= ny * o; T.x += nx * o; T.y += ny * o;
        }
      }
      if (touched && !T.in) { const d = Math.hypot(T.x - L.hole.x, T.y - L.hole.y); if (d < best) { best = d; bestY = T.y; } moved = true; }
      if (step++ % 4 === 0) frames.push([S.x, S.y, S.in ? 1 : 0, T.x, T.y, T.in ? 1 : 0]);
      t += dt;
      if ((S.in || Math.hypot(S.vx, S.vy) < 1e-3) && (T.in || Math.hypot(T.vx, T.vy) < 1e-3)) break;
    }
    frames.push([S.x, S.y, S.in ? 1 : 0, T.x, T.y, T.in ? 1 : 0]);
    return { S, T, frames, ev, touched, best: T.in ? 0 : best, bestY, t };
  }
  const ptHole = (c, v, L, small) => {
    disc(c, v.X(L.hole.x), v.Y(L.hole.y), PT.hole * v.ppm, '#111', small ? 1 : 3);
    if (!small) { c.save(); c.strokeStyle = '#f2c230'; c.lineWidth = 3; c.setLineDash([6, 6]); c.beginPath(); c.arc(v.X(L.hole.x), v.Y(L.hole.y), PT.hole * v.ppm + 10, 0, 7); c.stroke(); c.restore(); }
  };
  const pool = {
    name: 'Sink It!', icon: '🎱',
    defaultAim: () => ({ a: 45, p: 0.5 }),
    drawBoard(c, L, W, H, t, small) {
      const v = ptView(W, H), w = PT.TL * v.ppm, h = PT.TW * v.ppm, rail = small ? 6 : 16;
      c.fillStyle = '#3a2a22'; c.fillRect(0, 0, W, H);
      c.fillStyle = '#8a5a35'; c.fillRect(v.X(0) - rail, v.Y(0) - rail, w + 2 * rail, h + 2 * rail);
      c.fillStyle = L.mu < 0.07 ? '#bfe3f2' : '#2f8f6a'; c.fillRect(v.X(0), v.Y(0), w, h);
      c.lineWidth = small ? 1.5 : 3; c.strokeStyle = INK; c.strokeRect(v.X(0), v.Y(0), w, h); c.strokeRect(v.X(0) - rail, v.Y(0) - rail, w + 2 * rail, h + 2 * rail);
      ptHole(c, v, L, small);
      for (const b of L.blocks || []) {
        c.fillStyle = '#b07a48'; c.fillRect(v.X(b.x), v.Y(b.y), b.w * v.ppm, b.h * v.ppm);
        c.lineWidth = small ? 1.5 : 3; c.strokeStyle = INK; c.strokeRect(v.X(b.x), v.Y(b.y), b.w * v.ppm, b.h * v.ppm);
      }
      for (const o of L.posts || []) {
        disc(c, v.X(o.x), v.Y(o.y), o.r * v.ppm, '#d4472c', small ? 1.5 : 3);
        disc(c, v.X(o.x), v.Y(o.y), o.r * v.ppm * 0.55, '#fff', small ? 1 : 2);
        if (!small) disc(c, v.X(o.x), v.Y(o.y), o.r * v.ppm * 0.25, '#f2c230', 0);
      }
      c.save(); c.setLineDash([4, 5]); c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = small ? 1 : 2;
      c.beginPath(); c.arc(v.X(PT.S0[0]), v.Y(PT.S0[1]), PT.r * v.ppm + 4, 0, 7); c.stroke(); c.restore();
      if (!small) { c.fillStyle = '#fff'; c.font = '800 16px system-ui'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(L.mu < 0.07 ? 'AIR HOCKEY: slippery!' : L.blocks ? 'Wall in the way: go around or bank off the edge' : L.posts ? 'Red bumpers are bouncy!' : 'Knock the gray puck into the hole', W / 2, H - 12); }
      return v;
    },
    drawTarget(c, v, x, y, small) { disc(c, v.X(x), v.Y(y), PT.r * v.ppm, '#c9c4b8', small ? 1.5 : 2); disc(c, v.X(x), v.Y(y), PT.r * v.ppm * 0.45, '#8a8478', 0); },
    run(L, entries) {
      const sims = entries.map((e) => ({ e, s: ptSim(L, e.shot) }));
      const results = {};
      for (const { e, s } of sims) {
        if (s.T.in) results[e.uid] = base({ pts: 1000, hit: true, landed: true, end: s.S.in ? 'both' : 'sunk', miss: 0, x: L.hole.x, y: L.hole.y });
        else {
          const d = Math.hypot(s.T.x - L.hole.x, s.T.y - L.hole.y);
          const pts = s.touched ? Math.round(500 * Math.max(0, 1 - d / 3)) : 0;
          const side = !s.touched ? 'none' : s.best > 0.9 && s.T.x < L.hole.x - 0.6 && d > 0.9 && Math.hypot(s.T.vx, s.T.vy) < 1e-3 && s.bestY === s.T.y ? 'short' : s.bestY < L.hole.y ? 'above' : 'below';
          results[e.uid] = base({ pts, landed: s.touched, end: s.S.in ? 'scratch' : side, miss: r1(d), x: r1(s.T.x), y: r1(s.T.y) });
        }
      }
      closestBonus(results);
      const v = ptView(960, 480), tMax = Math.max(0.5, ...sims.map((x) => x.s.frames.length / 60));
      const events = [{ t: 0, type: 'slide' }, ...sims.flatMap((x) => x.s.ev)];
      return {
        tMax, results, events, trail: [],
        marks: sims.map(({ e, s }) => ({ avatar: e.avatar, x: s.T.x, y: s.T.y, in: s.T.in })),
        frame(c, simT, v) {
          const k = Math.floor(simT * 60);
          // Targets first (each player's own copy), then the shooters on top.
          for (const { e, s } of sims) {
            const f = s.frames[Math.min(s.frames.length - 1, k)];
            if (!f[5]) { pool.drawTarget(c, v, f[3], f[4], false); if (Math.hypot(f[3] - L.target.x, f[4] - L.target.y) > 0.05) emoji(c, e.avatar, v.X(f[3]), v.Y(f[4]) + 1, 13); }
          }
          for (const { e, s } of sims) {
            const f = s.frames[Math.min(s.frames.length - 1, k)];
            if (!f[2]) { disc(c, v.X(f[0]), v.Y(f[1]), PT.r * v.ppm, '#fff', 2); emoji(c, e.avatar, v.X(f[0]), v.Y(f[1]) + 1, PT.r * v.ppm * 1.4); }
            if (f[5] && s.frames.length - 1 <= k) emoji(c, '⭐', v.X(L.hole.x) + 20, v.Y(L.hole.y) - 24, 22);
          }
        },
        labelAt: (uid) => { const x = sims.find((q) => q.e.uid === uid); return [v.X(x.s.T.x), v.Y(x.s.T.y) - 34]; },
      };
    },
    drawMarks(c, L, v, marks) {
      c.save(); c.globalAlpha = 0.3;
      for (const m of marks) if (!m.in) { pool.drawTarget(c, v, m.x, m.y, false); emoji(c, m.avatar, v.X(m.x), v.Y(m.y) + 1, 12); }
      c.restore();
      // the target's starting spot stays solid
      pool.drawTarget(c, v, L.target.x, L.target.y, false);
    },
    pad: {
      rows: [{ key: 'a', label: 'Aim', min: 0, max: 90, step: 0.5, fmt: (v) => `${Math.round(v * 2 - 90)}°` },
             { key: 'p', label: 'Power', min: 0.05, max: 1, step: 0.01, fmt: (v) => `${Math.round(v * 100)}%` }],
      hint: 'Drag from your puck to aim. Longer arrow = harder hit. Knock the gray puck into the hole!',
      input(L, x, y, W, H, aim) {
        const v = ptView(W, H), dx = x - v.X(PT.S0[0]), dy = y - v.Y(PT.S0[1]);
        aim.a = ptAim(dx, dy);
        aim.p = Math.round(clamp(Math.hypot(dx, dy) / (W * 0.6), 0.05, 1) * 100) / 100;
      },
      draw(c, L, W, H, o) {
        const v = pool.drawBoard(c, L, W, H, 0, true), x0 = v.X(PT.S0[0]), y0 = v.Y(PT.S0[1]);
        const tip = (s) => { const th = ptDir(s.a), len = s.p * W * 0.6; return [x0 + Math.cos(th) * len, y0 + Math.sin(th) * len]; };
        for (const h of o.history) {
          const [x1, y1] = tip(h); arrow(c, x0, y0, x1, y1, 'rgba(255,255,255,.35)', 3, 9);
          if (!h.hit) tag(c, h.n, clamp(v.X(h.x), 8, W - 8), clamp(v.Y(h.y), 8, H - 8), '#d4472c');   // where that shot's target stopped
        }
        pool.drawTarget(c, v, L.target.x, L.target.y, true);
        if (o.guide) {   // straight aim line, about as far as the target, so the cut angle is up to you
          const th = ptDir(o.aim.a), reach = Math.hypot(L.target.x - PT.S0[0], L.target.y - PT.S0[1]) * v.ppm;
          c.save(); c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 1.5; c.setLineDash([3, 4]);
          c.beginPath(); c.moveTo(x0, y0); c.lineTo(x0 + Math.cos(th) * reach, y0 + Math.sin(th) * reach); c.stroke(); c.restore();
        }
        const [x1, y1] = tip(o.aim); arrow(c, x0, y0, x1, y1, '#f2c230', 4, 10);
        disc(c, x0, y0, PT.r * v.ppm + 1, '#fff', 1.5); emoji(c, o.avatar, x0, y0 + 1, PT.r * v.ppm * 1.5);
      },
    },
    feedback(L, r) {
      if (!r) return "You didn't shoot this round.";
      if (r.hit) return r.end === 'both' ? 'Sunk it! (Your puck fell in too, but it still counts.)' : 'SUNK IT! 🕳️';
      if (r.end === 'scratch') return 'Scratch! Your puck fell in the hole instead of the target.';
      if (r.end === 'none') return L.blocks ? 'You missed the gray puck. Go around the wall, or bounce off the edge.'
        : L.posts ? 'You missed the gray puck. Watch out for the bumpers!' : 'You missed the gray puck. Aim right at it first.';
      if (r.end === 'short') return 'Good aim! The target stopped short. Hit it harder.';
      if (r.end === 'above') return 'The target went above the hole. To send it lower, hit it on its upper side: aim a little higher.';
      return 'The target went below the hole. To send it higher, hit it on its lower side: aim a little lower.';
    },
  };
  // Obstacle layouts: random, but each is checked with a quick search so there is always a way to sink it.
  const far = (x, y, pts, d) => pts.every(([px, py]) => Math.hypot(x - px, y - py) > d);
  function ptSinkable(L) {
    for (let p = 0.35; p <= 1.001; p += 0.1) for (let a = 0; a <= 90; a += 1) if (ptSim(L, { a, p }).T.in) return true;
    return false;
  }
  function ptLevel(make) {
    for (let i = 0; i < 25; i++) { const L = make(); if (ptSinkable(L)) return L; }
    const L = make(); delete L.posts; delete L.blocks; return L;   // fallback: same table, no obstacles
  }
  function addPosts(L, n, r, region) {
    L.posts = [];
    const keep = [PT.S0, [L.target.x, L.target.y], [L.hole.x, L.hole.y]];
    for (let k = 0; k < 60 && L.posts.length < n; k++) {
      const x = r1(rnd(region[0], region[1])), y = r1(rnd(0.7, PT.TW - 0.7));
      if (far(x, y, keep, r + 0.85) && far(x, y, L.posts.map((o) => [o.x, o.y]), 2 * r + 0.7)) L.posts.push({ x, y, r });
    }
    return L;
  }
  // The hole is always to the right of the target, so "above / below" advice makes sense.
  const POOL_LEVELS = {
    pocket: () => ptLevel(() => { const L = { game: 'pool', id: 'pocket', title: 'Sink it!', goal: 'Slide your puck into the gray puck. Knock it into the hole!', mu: 0.1,
      target: { x: r1(rnd(4.5, 5.8)), y: r1(rnd(1.8, 3.2)) }, hole: { x: r1(rnd(8.6, 9.3)), y: r1(rnd(1.2, 3.8)) },
      tip: 'The target puck moves along the line from where you hit it through its center.' };
      return Math.random() < 0.6 ? addPosts(L, 1, 0.4, [6.4, 8.2]) : L; }),
    cut: () => ptLevel(() => { const top = Math.random() < 0.5; return { game: 'pool', id: 'cut', title: 'Cut shot!', goal: 'The hole is on the edge. Hit the gray puck on its side!', mu: 0.1,
      target: { x: r1(rnd(4.6, 5.6)), y: r1(rnd(2.1, 2.9)) }, hole: { x: r1(rnd(7.4, 8.4)), y: top ? 0.5 : 4.5 },
      tip: 'To send the target off to the side, hit it on the opposite side. Hitting it dead center sends it straight ahead.' }; }),
    air: () => ptLevel(() => addPosts({ game: 'pool', id: 'air', title: 'Air hockey pinball!', goal: 'Super slippery, with bouncy bumpers. Sink the gray puck!', mu: 0.04,
      target: { x: r1(rnd(5.5, 6.8)), y: r1(rnd(1.6, 3.4)) }, hole: { x: r1(rnd(8.8, 9.4)), y: r1(rnd(1.0, 4.0)) },
      tip: 'With almost no friction, pucks keep sliding and bounce off bumpers and walls. Use a gentle hit.' }, 2, 0.4, [2.6, 8.6])),
    bumpers: () => ptLevel(() => addPosts({ game: 'pool', id: 'bumpers', title: 'Bumper alley!', goal: 'Bumpers everywhere. Find a path to sink the gray puck!', mu: 0.1,
      target: { x: r1(rnd(5, 6)), y: r1(rnd(1.6, 3.4)) }, hole: { x: r1(rnd(8.8, 9.4)), y: r1(rnd(0.8, 4.2)) },
      tip: 'A bumper bounces a puck away at the same angle it came in, like a mirror.' }, 4, 0.4, [2.4, 8.4])),
    blocked: () => ptLevel(() => {
      const ty = r1(rnd(1.6, 3.4)), L = { game: 'pool', id: 'blocked', title: 'Blocked!', goal: 'A wall is in the way. Go around it, or bank off the edge!', mu: 0.1,
        target: { x: r1(rnd(5.2, 6.2)), y: ty }, hole: { x: r1(rnd(8.7, 9.4)), y: r1(rnd(1.0, 4.0)) },
        tip: 'A puck bounces off a cushion at the same angle it hits it. That is a bank shot!' };
      const h = r1(rnd(1.6, 2.4)), my = (PT.S0[1] + ty) / 2;
      L.blocks = [{ x: r1(rnd(2.7, 3.4)), y: r1(clamp(my - h / 2, 0.6, PT.TW - 0.6 - h)), w: 0.3, h }];
      return L; }),
  };

  // =====================================================================================
  // 🌀 SPIN BATTLE (circular motion, collisions, mass) — top-down bowl arena.
  // Each player builds a top from three parts (shot.k = ring*9 + weight*3 + tip) and launches it from the
  // rim: a = launch angle (45 = straight at the middle), p = launch speed. Later knockouts score more.
  // =====================================================================================
  const SP = { r: 0.35, VMAX: 7.5, limit: 45 };
  const PARTS = [
    { key: 'ring', label: 'Ring', opts: [
      { icon: '⚔️', name: 'Spiky', desc: 'Hits hard, but each hit costs it spin.', atk: 2.5, def: 1.0 },
      { icon: '⚖️', name: 'Balanced', desc: 'A bit of both.', atk: 1.1, def: 1.1 },
      { icon: '🛡️', name: 'Round', desc: 'Hits soft, but shrugs off hits.', atk: 0.75, def: 1.15 }] },
    { key: 'weight', label: 'Weight', opts: [
      { icon: '🪶', name: 'Light', desc: 'Spins a long time, but easy to push around.', m: 0.82 },
      { icon: '⚖️', name: 'Medium', desc: 'In between.', m: 1.0 },
      { icon: '🪨', name: 'Heavy', desc: 'Hard to knock away, but its spin runs down faster.', m: 1.3 }] },
    { key: 'tip', label: 'Tip', opts: [
      { icon: '📍', name: 'Sharp', desc: 'Spins the longest and settles in the middle.', fr: 1.1, decay: 0.028, run: 0 },
      { icon: '⚪', name: 'Ball', desc: 'In between.', fr: 0.55, decay: 0.03, run: 0.8 },
      { icon: '🛞', name: 'Flat', desc: 'Races around the arena, but tires out fast.', fr: 0.25, decay: 0.03, run: 2.2 }] },
  ];
  const kit = (k) => { k = clamp(Math.round(k || 0), 0, 26); return [PARTS[0].opts[Math.floor(k / 9)], PARTS[1].opts[Math.floor(k / 3) % 3], PARTS[2].opts[k % 3]]; };
  function spView(W, H, L) {
    const ppm = (H * 0.44) / L.R, cx = W / 2, cy = H / 2;
    return { ppm, X: (x) => cx + x * ppm, Y: (y) => cy + y * ppm };
  }
  const ordinal = (n) => n + (n % 100 >= 11 && n % 100 <= 13 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th');
  function drawTop(c, v, x, y, ang, kt, avatar, alpha = 1, small = false) {
    const [ring, wt] = kt, R = SP.r * v.ppm * (0.85 + wt.m * 0.15) * (small ? 1.1 : 1);
    c.save(); c.globalAlpha = alpha; c.translate(v.X(x), v.Y(y)); c.rotate(ang);
    const col = ring.name === 'Spiky' ? '#d4472c' : ring.name === 'Round' ? '#2f6db3' : '#7a4fb0';
    if (ring.name === 'Spiky') { c.beginPath(); for (let i = 0; i < 12; i++) { const rr = i % 2 ? R * 1.25 : R * 0.9, aa = (i / 12) * Math.PI * 2; c.lineTo(Math.cos(aa) * rr, Math.sin(aa) * rr); } c.closePath(); c.fillStyle = col; c.fill(); c.lineWidth = 2; c.strokeStyle = INK; c.stroke(); }
    else disc(c, 0, 0, R * (ring.name === 'Round' ? 1.15 : 1.05), col, 2);
    disc(c, 0, 0, R * 0.72, wt.m > 1.2 ? '#6b6b73' : wt.m < 0.9 ? '#e9e4d6' : '#b9b3a4', 1.5);
    c.strokeStyle = INK; c.lineWidth = 2; c.beginPath(); c.moveTo(-R * 0.7, 0); c.lineTo(R * 0.7, 0); c.stroke();
    c.restore();
    c.save(); c.globalAlpha = alpha; emoji(c, avatar, v.X(x), v.Y(y) + 1, R * 1.05); c.restore();
  }
  function spSide(c, L, H) {
    c.fillStyle = '#fff'; c.font = '800 18px system-ui'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText(L.bowl > 2 ? 'Deep bowl' : 'Shallow dish', 110, H / 2 - 12); c.fillText('Last top spinning wins', 110, H / 2 + 14);
    c.font = '600 15px system-ui'; c.fillText('Slow tops wobble and fall', 110, H / 2 + 42);
  }
  const spin = {
    name: 'Spin Battle', icon: '🌀',
    defaultAim: () => ({ a: 45, p: 0.6, k: 13 }),
    drawBoard(c, L, W, H, t, small) {
      const v = spView(W, H, L);
      if (!small && window.Spin3D) {   // projector: the 3D arena (spin3d.js), with no tops in it yet
        window.Spin3D.arena(L); window.Spin3D.showTops(false);
        c.drawImage(window.Spin3D.render(), 0, 0, W, H); spSide(c, L, H);
        return v;
      }
      c.fillStyle = '#23263a'; c.fillRect(0, 0, W, H);
      const g = c.createRadialGradient(v.X(0), v.Y(0), 0, v.X(0), v.Y(0), L.R * v.ppm);
      g.addColorStop(0, '#f4ead2'); g.addColorStop(1, L.bowl > 2 ? '#c9b98f' : '#e6dbbd');
      c.fillStyle = g; c.beginPath(); c.arc(v.X(0), v.Y(0), L.R * v.ppm, 0, 7); c.fill();
      c.lineWidth = small ? 1 : 2; c.strokeStyle = 'rgba(27,27,27,.25)';
      for (const f of [0.33, 0.66]) { c.beginPath(); c.arc(v.X(0), v.Y(0), L.R * v.ppm * f, 0, 7); c.stroke(); }
      c.lineWidth = small ? 3 : 6; c.strokeStyle = '#d4472c'; c.beginPath(); c.arc(v.X(0), v.Y(0), L.R * v.ppm, 0, 7); c.stroke();
      c.lineWidth = small ? 1 : 2; c.strokeStyle = INK; c.stroke();
      if (!small) spSide(c, L, H);
      return v;
    },
    run(L, entries) {
      const N = entries.length, T = entries.map((e, i) => {
        const kt = kit(e.shot.k), phi = (i / Math.max(1, N)) * Math.PI * 2 + Math.PI / 2, rr = L.R - 0.45;
        const inward = phi + Math.PI, th = inward + ((e.shot.a - 45) * Math.PI) / 180, v0 = e.shot.p * SP.VMAX;
        return { e, kt, m: kt[1].m, x: Math.cos(phi) * rr, y: Math.sin(phi) * rr, vx: Math.cos(th) * v0, vy: Math.sin(th) * v0,
          spin: 1, ang: 0, out: null, at: 0, by: null, byT: -9 };
      });
      const dt = 1 / 120, frames = [], events = [{ t: 0, type: 'launch' }], outs = [];
      T.forEach((p) => { p.tilt = 0.04; p.prec = Math.random() * 6.28; });
      let t = 0, step = 0, lastBonk = -1;
      const alive = () => T.filter((p) => !p.out);
      // Wobble: a fast top stays upright (gyroscope). As spin drops it leans more and precesses faster.
      // A hit makes a top wobble more, and a heavy, fast-spinning top shrugs it off.
      const wobble = (p, amount) => { p.tilt += amount / (p.m * Math.max(p.spin, 0.15)); };
      while (t < SP.limit && alive().length > (N > 1 ? 1 : 0)) {
        for (const p of alive()) {
          const tip = p.kt[2], rr = Math.hypot(p.x, p.y);
          p.vx += (-L.bowl * p.x / L.R) * dt; p.vy += (-L.bowl * p.y / L.R) * dt;   // the bowl pulls toward the middle
          let s = Math.hypot(p.vx, p.vy);
          if (s > 0) { const ns = Math.max(0, s - tip.fr * dt); p.vx *= ns / s; p.vy *= ns / s; s = ns; }
          if (tip.run && s < tip.run * p.spin) {   // flat and ball tips keep racing around while they have spin
            const dx = s > 0.05 ? p.vx / s : -p.y / Math.max(rr, 0.01), dy = s > 0.05 ? p.vy / s : p.x / Math.max(rr, 0.01);
            p.vx += dx * 2.5 * dt; p.vy += dy * 2.5 * dt;
          }
          // A leaning top rolls a little in the direction it leans, so wobbly tops wander.
          p.vx += Math.cos(p.prec) * p.tilt * 1.2 * dt; p.vy += Math.sin(p.prec) * p.tilt * 1.2 * dt;
          p.x += p.vx * dt; p.y += p.vy * dt;
          p.spin -= tip.decay * Math.pow(p.m, 2.6) * dt;   // heavier tops press harder on the tip: more friction, spin runs down sooner
          p.ang += (4 + 34 * Math.max(0, p.spin)) * dt;
          if (p.spin > 0.3) p.tilt += -1.6 * p.spin * (p.tilt - 0.04) * dt;     // spin pulls it back upright
          else p.tilt += (0.3 - p.spin) * (0.35 + 1.4 * p.tilt) * dt;           // too slow: the wobble grows
          p.prec += Math.min(25, 1.1 / Math.max(p.spin, 0.05)) * dt;
        }
        const A = alive();
        for (let i = 0; i < A.length; i++) for (let j = i + 1; j < A.length; j++) {
          const a = A[i], b = A[j], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy);
          if (d >= 2 * SP.r || d === 0) continue;
          const nx = dx / d, ny = dy / d, rel = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny;
          if (rel > -0.05) {
            const J = ((1 + 0.9) * Math.max(rel, 0)) / (1 / a.m + 1 / b.m);
            // Spinning tops clash: each gets an extra shove from the other's ring and spin.
            const kickA = 1.4 * b.kt[0].atk * Math.max(0.2, b.spin) / a.kt[0].def, kickB = 1.4 * a.kt[0].atk * Math.max(0.2, a.spin) / b.kt[0].def;
            // (the clash shove depends less on weight than the bounce does, so light tops still have a chance)
            a.vx -= (J / a.m + kickA / Math.sqrt(a.m)) * nx; a.vy -= (J / a.m + kickA / Math.sqrt(a.m)) * ny;
            b.vx += (J / b.m + kickB / Math.sqrt(b.m)) * nx; b.vy += (J / b.m + kickB / Math.sqrt(b.m)) * ny;
            a.spin -= 0.05 * kickA / a.m + (a.kt[0].name === 'Spiky' ? 0.005 : 0);
            b.spin -= 0.05 * kickB / b.m + (b.kt[0].name === 'Spiky' ? 0.005 : 0);
            wobble(a, 0.016 * kickA); wobble(b, 0.016 * kickB);
            a.prec = Math.atan2(-ny, -nx); b.prec = Math.atan2(ny, nx);   // knocked tops lean away from the hit
            a.by = b.e; a.byT = t; b.by = a.e; b.byT = t;
            if (t - lastBonk > 0.08) { events.push({ t, type: 'bonk' }); lastBonk = t; }
          }
          const o = (2 * SP.r - d) / 2 + 0.001; a.x -= nx * o; a.y -= ny * o; b.x += nx * o; b.y += ny * o;
        }
        for (const p of alive()) {
          // The wall keeps every top in. Slamming into it costs spin and adds wobble.
          const rr = Math.hypot(p.x, p.y);
          if (rr > L.R - SP.r) {
            const nx = p.x / rr, ny = p.y / rr, vr = p.vx * nx + p.vy * ny;
            if (vr > 0) {
              p.vx -= 1.7 * vr * nx; p.vy -= 1.7 * vr * ny;
              p.spin -= 0.008 * vr; wobble(p, 0.012 * vr);
              if (vr > 1.5 && t - lastBonk > 0.08) { events.push({ t, type: 'thud' }); lastBonk = t; }
            }
            p.x = nx * (L.R - SP.r); p.y = ny * (L.R - SP.r);
          }
          const why = p.spin <= 0 ? 'spun' : p.tilt > 1.0 ? 'knocked' : null;
          if (why) {
            p.out = why; p.at = t; outs.push(p); events.push({ t, type: 'thud' });
            if (why === 'spun' || t - p.byT > 1.5) p.by = null;
          }
        }
        if (step++ % 2 === 0) frames.push(T.map((p) => [p.x, p.y, p.ang, p.out ? 1 : 0, Math.min(p.tilt, 1), p.prec, p.out ? p.at : -1]));
        t += dt;
      }
      frames.push(T.map((p) => [p.x, p.y, p.ang, p.out ? 1 : 0, Math.min(p.tilt, 1), p.prec, p.out ? p.at : -1]));
      // Finish order: knocked out first = last place. Tops still spinning at the end rank by spin left.
      const standing = alive().sort((a, b) => b.spin - a.spin);
      const order = [...standing, ...outs.slice().reverse()];   // order[0] = winner
      const results = {};
      order.forEach((p, i) => {
        const place = i + 1;
        let pts = N > 1 ? Math.round((1000 * (N - place)) / (N - 1)) : (p.out ? Math.round((1000 * p.at) / SP.limit) : 1000);
        if (place === 1) pts += N > 1 ? 200 : 0;
        results[p.e.uid] = base({ pts, hit: place === 1, place, of: N, end: place === 1 ? 'champ' : p.out || 'standing',
          by: p.by ? `${p.by.avatar} ${p.by.name}` : null, x: r1(p.x), y: r1(p.y) });
      });
      const v = spView(960, 480, L), tMax = frames.length / 60;
      return {
        tMax, watch: 12, results, events, trail: [], marks: [],
        frame(c, simT, v) {
          const f = frames[Math.min(frames.length - 1, Math.floor(simT * 60))];
          let left = 0;
          const end = simT >= tMax - 0.05, champ = order[0];
          const S = window.Spin3D;
          if (S) {
            if (S.owner !== T) { S.owner = T; S.arena(L); S.setTops(T.map((p) => ({ kt: p.kt, avatar: p.e.avatar }))); }
            S.showTops(true);
            T.forEach((p, i) => {
              const [x, y, ang, out, tilt, prec, at] = f[i];
              const fall = out && !(end && p === champ) ? clamp((simT - at) / 0.5, 0, 1) : 0;
              if (!out) left++;
              S.pose(i, x, y, ang, out && p === champ && end ? 0 : tilt, prec, fall);
            });
            c.drawImage(S.render(), 0, 0, 960, 480); spSide(c, L, 480);
            T.forEach((p, i) => { const [x, y, , out, , , at] = f[i]; if (out && !(end && p === champ) && simT - at < 1.2) { const [X, Y] = S.project(x, y, 0.7); emoji(c, '💥', X + 14, Y, 22); } });
            if (end && champ) { const [x, y] = f[T.indexOf(champ)], [X, Y] = S.project(x, y, 1.25); emoji(c, '👑', X, Y, 30); }
            c.fillStyle = '#fff'; c.font = '900 26px system-ui'; c.textAlign = 'center'; c.textBaseline = 'middle';
            c.fillText(`${left} spinning`, 850, 240);
            return;
          }
          T.forEach((p, i) => { const [x, y, ang, out] = f[i]; if (out && !(end && p === champ)) { drawTop(c, v, x, y, ang, p.kt, p.e.avatar, 0.22); emoji(c, '💥', v.X(x) + 14, v.Y(y) - 16, 16); } });
          T.forEach((p, i) => { const [x, y, ang, out] = f[i]; if (!out || (end && p === champ)) { if (!out) left++; drawTop(c, v, x, y, ang, p.kt, p.e.avatar); } });
          if (end && champ) { const [x, y] = f[T.indexOf(champ)]; emoji(c, '👑', v.X(x), v.Y(y) - 30, 26); }
          c.fillStyle = '#fff'; c.font = '900 26px system-ui'; c.textAlign = 'center'; c.textBaseline = 'middle';
          c.fillText(`${left} spinning`, 850, 240);
        },
        labelAt: (uid) => { const p = T.find((q) => q.e.uid === uid); if (window.Spin3D) { const [X, Y] = window.Spin3D.project(p.x, p.y, 1.3); return [X, Y - 14]; } return [v.X(clamp(p.x, -L.R, L.R)), v.Y(clamp(p.y, -L.R, L.R)) - 34]; },
      };
    },
    drawMarks() {},
    pad: {
      rows: [{ key: 'a', label: 'Angle', min: 0, max: 90, step: 1, fmt: (v) => (Math.round(v) === 45 ? 'straight in' : `${Math.abs(Math.round(v - 45))}° ${v < 45 ? 'left' : 'right'}`) },
             { key: 'p', label: 'Speed', min: 0.05, max: 1, step: 0.01, fmt: (v) => `${Math.round(v * 100)}%` }],
      picks: PARTS.map((part, pi) => ({ label: part.label, opts: part.opts,
        get: (aim) => [Math.floor(aim.k / 9), Math.floor(aim.k / 3) % 3, aim.k % 3][pi],
        set: (aim, i) => { const cur = [Math.floor(aim.k / 9), Math.floor(aim.k / 3) % 3, aim.k % 3]; cur[pi] = i; aim.k = cur[0] * 9 + cur[1] * 3 + cur[2]; } })),
      hint: 'Pick your 3 parts, then drag from your launcher to aim. Longer arrow = faster launch.',
      input(L, x, y, W, H, aim) {
        const v = spView(W, H, L), x0 = v.X(0), y0 = v.Y(L.R - 0.45), dx = x - x0, dy = y - y0;
        aim.a = Math.round(clamp(45 + (Math.atan2(dx, -dy) * 180) / Math.PI, 0, 90));
        aim.p = Math.round(clamp(Math.hypot(dx, dy) / (H * 0.8), 0.05, 1) * 100) / 100;
      },
      draw(c, L, W, H, o) {
        const v = spin.drawBoard(c, L, W, H, 0, true), x0 = v.X(0), y0 = v.Y(L.R - 0.45);
        const tip = (s) => { const th = -Math.PI / 2 + ((s.a - 45) * Math.PI) / 180, len = s.p * H * 0.8; return [x0 + Math.cos(th) * len, y0 + Math.sin(th) * len]; };
        for (const h of o.history) { const [x1, y1] = tip(h); arrow(c, x0, y0, x1, y1, 'rgba(27,27,27,.25)', 3, 9); tag(c, h.n, x1, y1, '#8a8478'); }
        const [x1, y1] = tip(o.aim); arrow(c, x0, y0, x1, y1, '#d4472c', 4, 10);
        drawTop(c, v, 0, L.R - 0.45, 0, kit(o.aim.k), o.avatar, 1, true);
        c.fillStyle = '#fff'; c.font = '700 11px system-ui'; c.textAlign = 'left'; c.textBaseline = 'top';
        c.fillText('Your launcher is at the bottom.', 6, 6); c.fillText('Everyone launches from around the rim.', 6, 20);
      },
    },
    feedback(L, r) {
      if (!r) return "You didn't launch this round.";
      if (r.end === 'champ') return `🏆 CHAMPION! Your top was the last one spinning!`;
      const place = `You finished ${ordinal(r.place)} of ${r.of}.`;
      if (r.end === 'knocked') return `${place} ${r.by ? `${r.by} knocked your wobbly top over!` : 'Your top wobbled too much and fell over.'} A heavier weight or a round ring wobbles less when it gets hit.`;
      if (r.end === 'spun') return `${place} Your top ran out of spin and toppled. A sharp tip or a lighter weight spins longer.`;
      return `${place} Still spinning at the end!`;
    },
  };
  const SPIN_LEVELS = {
    arena: () => ({ game: 'spin', id: 'arena', title: 'Spin battle!', goal: 'Build your top and launch it. Be the last one spinning!', R: 5, bowl: 3,
      tip: 'The bowl pulls every top toward the middle. Launch at an angle and you circle around instead of crashing straight in.' }),
    dish: () => ({ game: 'spin', id: 'dish', title: 'Shallow dish!', goal: 'Barely any slope. Tops spread out, so spin lasts longer!', R: 5, bowl: 1.2,
      tip: 'With a shallow dish there are fewer crashes, so the top that keeps its spin longest usually wins.' }),
    tiny: () => ({ game: 'spin', id: 'tiny', title: 'Tiny arena!', goal: 'Everyone crammed in a small bowl. Survive the chaos!', R: 3.6, bowl: 3.5,
      tip: 'More crashes means more wobble. A slow top wobbles a lot, and a hard hit can knock it over.' }),
  };

  const tanks = {
    name: 'Tank Royale',
    icon: '🛡️',
    live: true,
    defaultAim: () => ({ a: 0, p: 0 }),
    pad: { hint: 'Drive with the stick and tap FIRE!', rows: [], draw() {}, input() {} },
    drawBoard(ctx, L) {
      ctx.fillStyle = (L && L.bg) || '#2b3326';
      ctx.fillRect(0, 0, 960, 480);
      return {};
    },
    drawMarks() {},
    run() { return { tMax: 1, events: [], marks: [], results: {}, frame() {}, labelAt: () => [480, 240] }; },
    feedback(L, r) {
      if (!r) return 'Battle finished!';
      const kTxt = r.kills ? ` · ${r.kills} blast${r.kills > 1 ? 's' : ''}!` : '';
      if (r.place === 1) return `🏆 Champion Tank!${kTxt}`;
      const ord = r.place === 2 ? '2nd' : r.place === 3 ? '3rd' : `${r.place}th`;
      return `${ord} place${kTxt}`;
    }
  };

  const TYPES = { launch, shuffle: shuffle_, wreck, pool, spin, tanks };

  const SHUFFLE_LEVELS = {
    wood: () => ({ game: 'shuffle', id: 'wood', title: 'Shuffleboard!', goal: 'Slide into the 1000 zone. Too hard and you fall off the end!', surface: 'wood', mu: 0.1,
      tip: 'Twice the push slides about four times as far, so small changes matter.' }),
    ice: () => ({ game: 'shuffle', id: 'ice', title: 'Ice rink shuffle!', goal: 'Almost no friction. Slide into the 1000 zone!', surface: 'ice', mu: 0.05,
      tip: 'Less friction means the puck keeps sliding. A gentle push goes a long way.' }),
    sand: () => ({ game: 'shuffle', id: 'sand', title: 'Sandpaper shuffle!', goal: 'Lots of friction. Slide into the 1000 zone!', surface: 'sand', mu: 0.2,
      tip: 'More friction stops the puck sooner, so you need a harder push.' }),
  };
  const WRECK_LEVELS = {
    wreck: () => ({ game: 'wreck', id: 'wreck', title: 'Wrecking ball!', goal: 'Place your piece. Survive the ball to score!', balls: 1, R: 1.0,
      tip: 'The ball is heavy and fast, so light pieces go flying when it hits them.' }),
    giant: () => ({ game: 'wreck', id: 'giant', title: 'GIANT wrecking ball!', goal: 'A bigger ball. Where is safe?', balls: 1, R: 1.6,
      tip: 'A wider ball sweeps a wider path. The middle gets hit the most.' }),
    double: () => ({ game: 'wreck', id: 'double', title: 'Double trouble!', goal: 'TWO balls this time. Survive both!', balls: 2, R: 1.0,
      tip: 'A knocked piece can knock others too. That is a chain reaction!' }),
  };
  const POOLS = {
    launch: () => LV.ids.map((id) => () => LV.make(id)),
    shuffle: () => Object.values(SHUFFLE_LEVELS),
    pool: () => Object.values(POOL_LEVELS),
    spin: () => Object.values(SPIN_LEVELS),
    wreck: () => Object.values(WRECK_LEVELS),
    tanks: () => Object.values((window.LaunchTanks && window.LaunchTanks.ARENAS) || {}),
  };

  // Random game order: every block of five rounds has one of each game, never the same game twice in a row.
  // only: one game type for every round (practice), otherwise the surprise mix.
  function plan(n, only) {
    const bags = {}, out = [];
    if (only && POOLS[only]) { const take1 = () => { if (!bags[only] || !bags[only].length) bags[only] = shuffle(POOLS[only]()); return bags[only].pop()(); }; while (out.length < n) out.push(take1()); return out; }
    const take = (g) => { if (!bags[g] || !bags[g].length) bags[g] = shuffle(POOLS[g]()); return bags[g].pop()(); };
    let last = null;
    while (out.length < n) {
      const block = shuffle(Object.keys(TYPES));
      if (block[0] === last) [block[0], block[1]] = [block[1], block[0]];
      for (const g of block) if (out.length < n) { out.push(take(g)); last = g; }
    }
    return out;
  }

  // A practice bot's shot: random, but in a sensible range for each game.
  function botShot(L) {
    const g = (L && L.game) || 'launch';
    if (g === 'launch') return { a: Math.round(rnd(25, 65)), p: r1(rnd(0.45, 1)) };
    if (g === 'shuffle') return { a: Math.round(rnd(0, 10)) * 9, p: Math.round(rnd(0.3, 0.8) * 100) / 100 };
    if (g === 'pool') return { a: r1(rnd(38, 52)), p: Math.round(rnd(0.5, 1) * 100) / 100 };
    if (g === 'spin') return { a: Math.round(rnd(15, 75)), p: Math.round(rnd(0.35, 1) * 100) / 100, k: Math.floor(Math.random() * 27) };
    return { a: r1(rnd(0, 90)), p: Math.round(Math.random() * 100) / 100 };
  }

  window.LaunchGames = { TYPES, type: (L) => TYPES[(L && L.game) || 'launch'], plan, label, botShot };
})();
