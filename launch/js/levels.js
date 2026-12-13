// Launch Party levels, flight physics and drawing. Shared by the projector (simulates and draws every
// shot) and the phone (draws a small map of the level). No numbers are shown to students: physics is felt.
(function () {
  'use strict';
  const VMAX = 32;                 // launch speed at 100% power, m/s
  const Y0 = 1.5;                  // launcher height, m
  const rnd = (a, b) => a + Math.random() * (b - a);
  const r1 = (v) => Math.round(v * 10) / 10;

  // Each level: make() returns the public level object that is stored in the room document.
  const LEVELS = {
    bullseye: () => ({ id: 'bullseye', title: 'Hit the bullseye!', goal: 'Land on the target.', g: 10, wind: 0, worldW: 70,
      target: { kind: 'bullseye', x: r1(rnd(28, 52)), w: 5 },
      tip: 'Same power, different angle = different distance. Find your combo!' }),
    pool: () => ({ id: 'pool', title: 'Splash into the pool!', goal: 'Land in the water.', g: 10, wind: 0, worldW: 75,
      target: { kind: 'pool', x: r1(rnd(40, 60)), w: 8 },
      tip: 'On flat ground, the farthest throws are launched near 45°.' }),
    wall: () => ({ id: 'wall', title: 'Over the wall!', goal: 'Clear the wall and hit the target.', g: 10, wind: 0, worldW: 70,
      wall: { x: r1(rnd(16, 22)), w: 3, h: r1(rnd(11, 15)) }, target: { kind: 'bullseye', x: r1(rnd(36, 50)), w: 6 },
      tip: 'A steeper launch clears tall walls, but it needs more power to go the same distance.' }),
    roof: () => { const x = r1(rnd(30, 42)); return { id: 'roof', title: 'Land on the roof!', goal: 'Stick the landing on top of the house.', g: 10, wind: 0, worldW: 70,
      house: { x, w: 10, h: r1(rnd(8, 12)) }, target: { kind: 'roof', x: x + 5, w: 10 },
      tip: 'To land up high, the shot has to reach the roof before it falls too far.' }; },
    wind: () => { const wind = r1((Math.random() < 0.5 ? -1 : 1) * rnd(2, 3.5)); return { id: 'wind', title: 'Windy day!', goal: 'Hit the target. Watch the wind!', g: 10, wind, worldW: 70,
      target: { kind: 'bullseye', x: r1(rnd(30, 48)), w: 6 },
      tip: wind > 0 ? 'The wind pushed every shot farther. Shots that stayed up longer got pushed more.' : 'The wind pushed every shot back. Shots that stayed up longer got pushed more.' }; },
    moving: () => ({ id: 'moving', title: 'Hit the moving cart!', goal: 'The cart keeps rolling. Aim where it will be!', g: 10, wind: 0, worldW: 75,
      target: { kind: 'cart', x: r1(rnd(14, 22)), w: 6, vx: r1(rnd(3, 5)) },
      tip: 'Aim where the cart WILL be when your shot lands, not where it is now.' }),
    moon: () => ({ id: 'moon', title: 'Moon shot!', goal: 'Gravity is weak here. Land on the crater target.', g: 1.6, wind: 0, worldW: 320, moon: true,
      target: { kind: 'bullseye', x: Math.round(rnd(150, 260)), w: 16 },
      tip: 'Weak gravity pulls down slowly, so the same launch flies much farther and longer.' }),
    ring: () => ({ id: 'ring', title: 'Ring of fire!', goal: 'Fly through the ring, then hit the target for a bonus.', g: 10, wind: 0, worldW: 70,
      ring: { x: r1(rnd(16, 26)), y: r1(rnd(8, 14)), r: 2.6 }, target: { kind: 'bullseye', x: r1(rnd(40, 55)), w: 6 },
      tip: 'Your path is a curve. Picture the curve that threads the ring and comes down on the target.' }),
  };

  // Round order: a warm-up first, the moon near the end, everything else shuffled. Longer games repeat with new numbers.
  function plan(n) {
    const mid = ['pool', 'wall', 'roof', 'wind', 'moving', 'ring'].sort(() => Math.random() - 0.5);
    const base = ['bullseye', ...mid.slice(0, 3), 'moon', ...mid.slice(3)];
    const out = [];
    while (out.length < n) out.push(...(out.length ? [...base].sort(() => Math.random() - 0.5) : base));
    return out.slice(0, n).map((id) => LEVELS[id]());
  }

  // ---------- physics ----------
  // shot = { a: degrees, p: 0..1 }. Returns flight samples (every 1/60 s) and how it ended.
  function simulate(L, shot) {
    const rad = shot.a * Math.PI / 180, v = Math.max(0.05, shot.p) * VMAX;
    let x = 0, y = Y0, vx = v * Math.cos(rad), vy = v * Math.sin(rad), t = 0, ring = false;
    const dt = 1 / 240, path = [[x, y]];
    let end = 'out', i = 0;
    while (t < 60) {
      const px = x, py = y;
      vx += L.wind * dt; vy -= L.g * dt; x += vx * dt; y += vy * dt; t += dt; i++;
      if (L.ring && (px - L.ring.x) * (x - L.ring.x) <= 0 && Math.abs(y - L.ring.y) <= L.ring.r) ring = true;
      if (L.wall && x >= L.wall.x && px < L.wall.x && y < L.wall.h) { x = L.wall.x; end = 'wall'; break; }
      if (L.wall && x > L.wall.x && x < L.wall.x + L.wall.w && y < L.wall.h) { end = 'wall'; break; }
      if (L.house) {
        const hx1 = L.house.x, hx2 = L.house.x + L.house.w, H = L.house.h;
        if (x >= hx1 && x <= hx2 && py >= H && y < H) { y = H; end = 'roof'; break; }
        if (x >= hx1 && x <= hx2 && y < H) { end = 'wall'; break; }
      }
      if (y <= 0) { y = 0; end = 'ground'; break; }
      if (x < -5 || x > L.worldW * 1.25) { end = 'out'; break; }
      if (i % 4 === 0) path.push([x, y]);
    }
    path.push([x, y]);
    return { path, t, x, y, end, ring };
  }

  // Where the target's centre is at time t (only the cart moves).
  const targetX = (L, t) => L.target.x + (L.target.vx || 0) * t;

  function score(L, res) {
    const tx = targetX(L, res.t), miss = res.x - tx;
    let pts = 0, hit = false;
    if (res.end === 'ground' || res.end === 'roof') {
      const onRoofTarget = L.target.kind === 'roof' ? res.end === 'roof' : res.end === 'ground';
      hit = onRoofTarget && Math.abs(miss) <= L.target.w / 2;
      pts = hit ? 1000 : onRoofTarget ? Math.round(700 * Math.max(0, 1 - Math.abs(miss) / (L.moon ? 60 : 15))) : 0;
    }
    if (L.ring && res.ring) pts += 300;
    return { pts, hit, miss: Math.round(miss * 10) / 10, end: res.end, ring: !!res.ring, x: r1(res.x), y: r1(res.y) };
  }

  // Plain-words feedback for the phone after each shot.
  function feedback(L, r) {
    if (!r) return 'You didn\'t launch this round.';
    if (r.end === 'wall') return L.house ? 'Bonk! You hit the side of the house. Aim higher.' : 'Bonk! You hit the wall. Aim higher.';
    if (r.end === 'out') return 'Whoa, way off the map!';
    if (r.hit) return L.target.kind === 'pool' ? 'SPLASH! Right in the pool!' : 'Direct hit!';
    if (L.target.kind === 'roof' && r.end === 'ground') return r.miss < 0 ? 'You landed in front of the house.' : 'You flew over the house.';
    const d = Math.abs(r.miss), m = d < 1.5 ? 'just' : d < 6 ? 'a little' : d < 15 ? 'a lot' : 'WAY';
    return r.miss < 0 ? `${m} short.` : `${m} too far.`;
  }

  // ---------- drawing ----------
  const INK = '#1b1b1b';
  function view(L, W, H, ground = 0.9) {
    const ppm = (W * 0.94) / L.worldW, gy = H * ground, ox = W * 0.04;
    return { ppm, gy, X: (x) => ox + x * ppm, Y: (y) => gy - y * ppm };
  }
  function box(ctx, x, y, w, h, fill, lw = 3) { ctx.fillStyle = fill; ctx.fillRect(x, y, w, h); ctx.lineWidth = lw; ctx.strokeStyle = INK; ctx.strokeRect(x, y, w, h); }
  function emoji(ctx, e, x, y, size) { ctx.font = `${size}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(e, x, y); }

  // Draw the level background, obstacles and target. t = seconds into the flight (moves the cart).
  function drawLevel(ctx, L, W, H, t = 0, small = false) {
    const v = view(L, W, H), lw = small ? 2 : 3;
    ctx.fillStyle = L.moon ? '#1d2133' : '#cfe6ee'; ctx.fillRect(0, 0, W, H);
    if (L.moon) { ctx.fillStyle = '#fff'; for (let i = 0; i < 70; i++) ctx.fillRect((i * 197) % W, (i * 83) % (H * 0.8), small ? 1 : 2, small ? 1 : 2); }
    else if (!small) { ctx.fillStyle = '#fff'; for (const [cx, cy, s] of [[0.2, 0.18, 1], [0.55, 0.12, 1.3], [0.82, 0.24, 0.9]]) { ctx.beginPath(); ctx.ellipse(cx * W, cy * H, 50 * s, 18 * s, 0, 0, 7); ctx.fill(); } }
    ctx.fillStyle = L.moon ? '#b8b8b8' : '#a8d07a'; ctx.fillRect(0, v.gy, W, H - v.gy);
    ctx.lineWidth = lw; ctx.strokeStyle = INK; ctx.beginPath(); ctx.moveTo(0, v.gy); ctx.lineTo(W, v.gy); ctx.stroke();

    // target
    const T = L.target, tx = targetX(L, t);
    if (T.kind === 'pool') {
      box(ctx, v.X(T.x - T.w / 2), v.gy - 2, T.w * v.ppm, small ? 8 : 18, '#57b7e6', lw);
      if (!small) emoji(ctx, '🏊', v.X(T.x), v.gy - 22, 30);
    } else if (T.kind === 'cart') {
      const cx = v.X(tx), w = T.w * v.ppm, h = small ? 10 : 26;
      box(ctx, cx - w / 2, v.gy - h - (small ? 3 : 8), w, h, '#f2c230', lw);
      if (!small) { for (const wx of [-w / 3, w / 3]) { ctx.beginPath(); ctx.arc(cx + wx, v.gy - 6, 7, 0, 7); ctx.fillStyle = '#3a3a44'; ctx.fill(); ctx.stroke(); } emoji(ctx, '🎯', cx, v.gy - h - 22, 26); }
      ctx.fillStyle = INK; ctx.font = `800 ${small ? 10 : 18}px system-ui`; ctx.textAlign = 'center';
      ctx.fillText('→', cx, v.gy - h / 2 - (small ? 3 : 8));
    } else if (T.kind === 'bullseye') {
      const cx = v.X(tx), w = T.w * v.ppm;
      for (const [f, c] of [[1, '#d4472c'], [0.66, '#fff'], [0.33, '#d4472c']]) { ctx.fillStyle = c; ctx.fillRect(cx - (w * f) / 2, v.gy - (small ? 3 : 6), w * f, small ? 3 : 6); }
      ctx.strokeRect(cx - w / 2, v.gy - (small ? 3 : 6), w, small ? 3 : 6);
      const fh = small ? 26 : 60, fw = small ? 14 : 26;   // flag marks the target, big enough to spot on a phone
      ctx.beginPath(); ctx.moveTo(cx, v.gy - 4); ctx.lineTo(cx, v.gy - fh); ctx.stroke(); ctx.fillStyle = '#d4472c'; ctx.beginPath(); ctx.moveTo(cx, v.gy - fh); ctx.lineTo(cx + fw, v.gy - fh + fw * 0.3); ctx.lineTo(cx, v.gy - fh + fw * 0.6); ctx.closePath(); ctx.fill(); ctx.stroke();
    }
    if (L.house) {
      const hx = v.X(L.house.x), hw = L.house.w * v.ppm, hh = L.house.h * v.ppm;
      box(ctx, hx, v.gy - hh, hw, hh, '#f1e4c3', lw);
      box(ctx, hx - 3, v.gy - hh - (small ? 4 : 10), hw + 6, small ? 4 : 10, '#d4472c', lw);
      if (!small) box(ctx, hx + hw * 0.4, v.gy - hh * 0.45, hw * 0.2, hh * 0.45, '#2f6db3', 2);
      emoji(ctx, '🎯', hx + hw / 2, v.gy - hh - (small ? 14 : 30), small ? 14 : 26);
    }
    if (L.wall) box(ctx, v.X(L.wall.x), v.Y(L.wall.h), L.wall.w * v.ppm, L.wall.h * v.ppm, '#b9a27a', lw);
    if (L.ring) {
      ctx.save(); ctx.lineWidth = small ? 3 : 8; ctx.strokeStyle = '#e2702a';
      ctx.beginPath(); ctx.ellipse(v.X(L.ring.x), v.Y(L.ring.y), (small ? 3 : 9), L.ring.r * v.ppm, 0, 0, 7); ctx.stroke();
      ctx.lineWidth = small ? 1 : 3; ctx.strokeStyle = INK; ctx.stroke(); ctx.restore();
      if (!small) emoji(ctx, '🔥', v.X(L.ring.x), v.Y(L.ring.y + L.ring.r) - 18, 26);
    }
    if (L.wind) {
      const dir = Math.sign(L.wind), n = Math.round(Math.abs(L.wind));
      ctx.fillStyle = L.moon ? '#fff' : INK; ctx.font = `900 ${small ? 12 : 26}px system-ui`; ctx.textAlign = 'center';
      ctx.fillText(`WIND ${(dir > 0 ? '→' : '←').repeat(n)}`, W / 2, small ? 14 : 34);
    }
    // launcher (catapult)
    const lx = v.X(0), ly = v.gy;
    box(ctx, lx - (small ? 6 : 14), ly - (small ? 8 : 20), small ? 12 : 28, small ? 8 : 20, '#8a5a35', lw);
    return v;
  }

  const make = (id) => Object.assign(LEVELS[id](), { game: 'launch' });
  window.LaunchLevels = { plan, make, ids: Object.keys(LEVELS), simulate, score, feedback, drawLevel, view, emoji, targetX, VMAX, Y0 };
})();
