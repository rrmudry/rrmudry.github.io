/* Rocket Cart Lab — a flat picture of the same rail, for a Chromebook where 3D will not start. Same inputs as scene.js. */
window.createRail2d = function (canvas, hooks) {
  const c = canvas.getContext('2d'), S = { actors: [], title: false, visible: true, inset: { l: 0, r: 0, t: 0, b: 0 } };
  if (!c) return null;
  let night = false, W = 1, H = 1, last = performance.now();
  const resize = () => { const d = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight; canvas.width = W * d; canvas.height = H * d; c.setTransform(d, 0, 0, d, 0, 0); };
  addEventListener('resize', resize); resize();
  const tag = (s, x, y, bg, fg) => { c.font = '700 14px system-ui'; const w = c.measureText(s).width + 12; c.fillStyle = bg; c.fillRect(x - w / 2, y - 11, w, 22); c.fillStyle = fg; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(s, x, y + 1); };
  const arrow = (x, y, len, col, s) => { if (Math.abs(len) < 2) return; const d = Math.sign(len); c.strokeStyle = c.fillStyle = col; c.lineWidth = 7; c.beginPath(); c.moveTo(x, y); c.lineTo(x + len - d * 10, y); c.stroke(); c.beginPath(); c.moveTo(x + len, y); c.lineTo(x + len - d * 14, y - 10); c.lineTo(x + len - d * 14, y + 10); c.fill(); tag(s, x - d * 48, y, col, '#fff'); };
  function lane(a, x0, y0, w, h) {
    const now = a.run ? a.run.at(a.t) : { x: a.x || 0, v: 0, F: 0 }, m = Math.min(w / 16, h / 8), cx = x0 + w / 2, y = y0 + h * .68, X = q => cx + (q - now.x) * m;
    c.fillStyle = '#8a5a50'; c.fillRect(0, y, W, 8); const lo = Math.floor(now.x - W / m), hi = Math.ceil(now.x + W / m);
    for (let i = lo; i <= hi; i++) { c.fillStyle = i % 10 ? '#5b3b36' : '#d0142c'; c.fillRect(X(i) - 2, y + 8, 4, i % 10 ? 7 : 14); if (i % 10 === 0 && !S.title) tag(`${i} m`, X(i), y + 36, '#fff8e8', '#1b1330'); }
    if (a.run && !a.idle) for (let k = Math.max(0, Math.floor(a.t) - 12); k <= a.t; k++) tag(`${k} s`, X(a.run.at(k).x), y - 12, '#ffc23d', '#1b1330');
    if (a.gate) { const g = X(a.gate.x); c.fillStyle = a.gate.state === 'open' ? '#ffc23d' : '#d0142c'; c.fillRect(g - 5, y - 4 * m, 10, 4 * m); tag(a.gate.label, g, y - 4.4 * m, '#1b1330', '#fff8e8'); }
    c.fillStyle = '#d0142c'; c.fillRect(cx - 1.1 * m, y - .75 * m, 2.2 * m, .45 * m); c.fillStyle = '#1b1330'; for (const q of [-.7, .7]) { const wx = cx + q * m, wy = y - .28 * m, R = .25 * m; c.lineWidth = .07 * m; c.strokeStyle = '#8a4f26'; c.beginPath(); c.arc(wx, wy, R, 0, 7); c.stroke();
      c.lineWidth = .04 * m; for (let k = 0; k < 8; k++) { const t = now.x / .285 + k * Math.PI / 4; c.beginPath(); c.moveTo(wx, wy); c.lineTo(wx + Math.cos(t) * R, wy + Math.sin(t) * R); c.stroke(); } c.beginPath(); c.arc(wx, wy, .07 * m, 0, 7); c.fill(); }
    for (let i = 0; i < a.m - 1; i++) { c.fillStyle = (i + Math.floor(i / 3)) % 2 ? '#5468ee' : '#2c3192'; c.strokeStyle = '#1b1330'; c.lineWidth = 1; const bx = cx + (-.45 + (i % 3) * .52) * m, by = y - (1.05 + Math.floor(i / 3) * .32) * m; c.fillRect(bx, by, .48 * m, .29 * m); c.strokeRect(bx, by, .48 * m, .29 * m); }
    for (let i = 0; i < a.engines; i++) { const ey = y - (.5 + i * .3) * m; if (!a.covered) { c.fillStyle = '#fff'; c.strokeStyle = '#1b1330'; c.fillRect(cx - 1.45 * m, ey, .75 * m, .22 * m); c.strokeRect(cx - 1.45 * m, ey, .75 * m, .22 * m); } if (now.F > .05 && !a.idle) { c.fillStyle = '#ff8a2a'; const L = now.F / a.engines / 5 * m * 1.1; c.beginPath(); c.moveTo(cx - 1.45 * m, ey); c.lineTo(cx - 1.45 * m - L, ey + .11 * m); c.lineTo(cx - 1.45 * m, ey + .22 * m); c.fill(); } }
    if (S.title) return; tag(`${a.m} kg`, cx, y - .5 * m, '#1b1330', '#fff8e8');
    arrow(cx, y - 2.8 * m, a.idle ? 0 : now.F * .13 * m, '#d0142c', 'net force'); arrow(cx, y - 3.5 * m, Math.max(-7, Math.min(7, now.v * .11)) * m, '#067f77', 'velocity'); if (a.name) tag(a.name, cx, y - 4.3 * m, '#1b1330', '#fff8e8');
  }
  function draw() { const g = c.createLinearGradient(0, 0, 0, H); (night ? ['#0b1038', '#7f7fd0'] : ['#6fcdf0', '#fff0c4']).forEach((k, i) => g.addColorStop(i, k)); c.fillStyle = g; c.fillRect(0, 0, W, H);
    const { l, r, t, b } = S.inset, n = S.actors.length, h = (H - t - b) / n; S.actors.forEach((a, i) => lane(a, l, t + i * h, W - l - r, h)); }
  function step(dt) { hooks.frame(dt); if (S.visible && S.actors.length) draw(); }
  function frame(t) { requestAnimationFrame(frame); step(Math.min(.1, (t - last) / 1000)); last = t; }
  requestAnimationFrame(frame);
  return { S, theme: n => { night = n === 'night'; }, cheer() {}, calm() {}, stop() {}, step, flat: true, info: () => ({}) };
};
