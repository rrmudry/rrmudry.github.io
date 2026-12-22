/* Castle Crash Lab — a flat picture of the same crash, for a Chromebook where 3D will not start. Same inputs as scene.js. */
window.createYard2d = function (canvas, hooks) {
  const c = canvas.getContext('2d'), S = { actors: [], title: false, visible: true, inset: { l: 0, r: 0, t: 0, b: 0 } }, WALL = 4, NOSE = 1.75, WAIT = -5.3;
  if (!c) return null;
  let night = false, W = 1, H = 1, last = performance.now();
  const COL = { planks: '#a8662f', barrels: '#8a4f26', wool: '#efe6e4', straw: '#f0c04e', feathers: '#ffc9d6' }, fullOf = a => (a.kind ? a.depth / (a.kind === 'planks' ? .7 : .8) : 0), touchOf = a => WALL - fullOf(a) - NOSE, startOf = a => Math.min(-.6, (WAIT - touchOf(a)) / a.run.v0);
  const resize = () => { const d = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight; canvas.width = W * d; canvas.height = H * d; c.setTransform(d, 0, 0, d, 0, 0); };
  addEventListener('resize', resize); resize();
  const tag = (s, x, y, bg, fg) => { c.font = '700 14px system-ui'; const w = c.measureText(s).width + 12; c.fillStyle = bg; c.fillRect(x - w / 2, y - 11, w, 22); c.fillStyle = fg; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(s, x, y + 1); };
  const arrow = (x, y, len, col, s) => { if (Math.abs(len) < 2) return; const d = Math.sign(len); c.strokeStyle = c.fillStyle = col; c.lineWidth = 7; c.beginPath(); c.moveTo(x, y); c.lineTo(x + len - d * 10, y); c.stroke(); c.beginPath(); c.moveTo(x + len, y); c.lineTo(x + len - d * 14, y - 10); c.lineTo(x + len - d * 14, y + 10); c.fill(); tag(s, x - d * 58, y, col, '#fff'); };
  function lane(a, x0, y0, w, h) {
    const depth = a.kind ? a.depth : 0, t = a.idle ? startOf(a) : a.t, now = a.run.at(t), most = now.v < 0 || t > a.run.T ? a.run.deep : Math.max(0, now.x), crush = Math.min(most, depth), broke = Math.min(.42, Math.max(0, most - depth));
    const m = Math.min(w / 13.6, h / 6.6), X = q => x0 + w / 2 + (q + .35) * m, y = y0 + h * .8, x = touchOf(a) + now.x, front = WALL - fullOf(a) + crush, r = (px, py, pw, ph, col) => { c.fillStyle = col; c.fillRect(X(px), y - (py + ph) * m, pw * m, ph * m); };
    c.fillStyle = '#7cc054'; c.fillRect(X(0), y + 8, W, 12); c.fillStyle = '#8a5a50'; c.fillRect(0, y, X(WALL), 8); for (let i = -12; i < WALL; i++) { c.fillStyle = '#5b3b36'; c.fillRect(X(i) - 2, y + 8, 4, 7); }
    r(WALL, -.2, 30, 4.2, '#cfc3bd'); for (let i = 0; i < 20; i++) r(WALL + i * .9, 4, .5, .5, '#cfc3bd'); if (a.kind) { const F = fullOf(a), plank = a.kind === 'planks', n = Math.max(1, Math.min(7, Math.round(F / (plank ? .23 : .7)))), lw = F / n, x1 = WALL - F;
      // Barrels and planks stand until the ram reaches them. Then the barrels lie in pieces and the planks lie flat. The rest squash.
      if (plank || a.kind === 'barrels') for (let i = 0; i < n; i++) { const up = !(crush > i * lw * (plank ? .7 : .8) + .01), q = x1 + i * lw; if (plank) up ? r(q, 0, .08, 1.75, COL.planks) : r(q, -.06 + i * .03, lw + .3, .06, COL.planks); else if (up) { for (const h of [0, .86]) { r(q, h, lw - .03, .82, COL.barrels); r(q, h + .15, lw - .03, .06, '#3a3346'); r(q, h + .6, lw - .03, .06, '#3a3346'); } } else for (let k = 0; k < 6; k++) r(q + ((k * 37) % 50) / 100 - .1, k * .06, .6, .05, k % 3 ? COL.barrels : '#3a3346'); }
      else { r(front, 0, WALL - front, 1.7, COL[a.kind]); c.strokeStyle = '#1b1330'; c.lineWidth = 2; c.strokeRect(X(front), y - 1.7 * m, (WALL - front) * m, 1.7 * m); } }
    r(x - 1.15, .35, 2.3, .3, '#a8662f'); r(x + 1.15, .5, NOSE - 1.15 - broke, .25, '#8a4f26'); for (let i = 0; i < Math.round((a.m - 60) / 20); i++) { r(x - 1.05 + (i >= 3 ? .55 : 0), .7 + (i % 3) * .32, .5, .29, i % 2 ? '#5468ee' : '#2c3192'); }
    const D = window.Ragdoll, p = D.of(a, fullOf(a)).pose(t), P = n => { const q = D.joint(p, n); return [X(touchOf(a) + q[0]), y - q[1] * m]; }, limb = (w, col, ...n) => { c.strokeStyle = col; c.lineWidth = w * m; c.lineCap = c.lineJoin = 'round'; c.beginPath(); n.forEach((q, i) => c[i ? 'lineTo' : 'moveTo'](...P(q))); c.stroke(); };
    r(x - .31, .68, .5, .22, '#ee3346'); r(x - .36, .68, .08, .5, '#8a4f26'); limb(.1, '#b51f38', 'neck', 'cape1', 'cape3', 'cape5'); limb(.15, '#77839f', 'shL', 'elbL', 'handL'); limb(.18, '#77839f', 'hipL', 'kneeL', 'footL'); limb(.42, '#c3cde2', 'hipR', 'neck'); limb(.2, '#8d99b8', 'hipR', 'kneeR', 'footR'); limb(.17, '#8d99b8', 'shR', 'elbR', 'handR');
    const dot = (n, q, col) => { c.fillStyle = col; c.beginPath(); c.arc(...P(n), q * m, 0, 7); c.fill(); }; dot('head', .19, '#e9d3a1'); dot('helm', .24, '#c3cde2'); { const [hx, hy] = P('helm'); c.fillStyle = '#ee3346'; c.fillRect(hx - .07 * m, hy - .42 * m, .14 * m, .22 * m); c.fillStyle = '#1b1330'; c.fillRect(hx + .06 * m, hy - .06 * m, .17 * m, .06 * m); }
    for (const q of [-.75, .75]) { c.fillStyle = '#6d3f20'; c.beginPath(); c.arc(X(x + q), y - .3 * m, .3 * m, 0, 7); c.fill(); }
    if (S.title) return; if (!a.hideMass) tag(`${a.m} kg`, X(x), y - .5 * m, '#1b1330', '#fff8e8'); arrow(X(x), y - 2.8 * m, a.idle ? 0 : -now.F * .00035 * m, '#d0142c', 'force on cart'); arrow(X(x), y - 3.4 * m, (a.idle ? 0 : now.v) * .4 * m, '#067f77', 'velocity');
  }
  function draw() { const g = c.createLinearGradient(0, 0, 0, H); (night ? ['#0b1038', '#7f7fd0'] : ['#6fcdf0', '#fff0c4']).forEach((k, i) => g.addColorStop(i, k)); c.fillStyle = g; c.fillRect(0, 0, W, H);
    const { l, r, t, b } = S.inset, n = S.actors.length, h = (H - t - b) / n; S.actors.forEach((a, i) => lane(a, l, t + i * h, W - l - r, h)); }
  function step(dt) { hooks.frame(dt); if (S.visible && S.actors.length) draw(); }
  function frame(t) { requestAnimationFrame(frame); step(Math.min(.1, (t - last) / 1000)); last = t; }
  requestAnimationFrame(frame);
  return { S, theme: n => { night = n === 'night'; }, cheer() {}, calm() {}, stop() {}, step, startOf, flat: true, info: () => ({}) };
};
