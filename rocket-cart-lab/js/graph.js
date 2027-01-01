// Rocket Cart Lab — the momentum graph students plot on, and the small live charts in the free lab.
(function () {
  const RC = window.RC, f = v => RC.fmt(v);
  const B = { w: 860, h: 500, l: 84, r: 22, t: 34, b: 66 };
  const sx = (g, x) => B.l + x / g.xMax * (B.w - B.l - B.r), sy = (g, y) => B.h - B.b - (y - g.yMin) / (g.yMax - g.yMin) * (B.h - B.t - B.b);
  const inv = (g, X, Y) => ({ x: (X - B.l) / (B.w - B.l - B.r) * g.xMax, y: g.yMin + (B.h - B.b - Y) / (B.h - B.t - B.b) * (g.yMax - g.yMin) });

  // o: { rows, plotted, now, pts, line, proof, aim }
  function momentum(g, o) {
    B.w = o.narrow ? 560 : 860;                            // narrow: beside the calculator
    let s = `<svg viewBox="0 0 ${B.w} ${B.h}" id="graph" tabindex="0" role="application" aria-label="Graph of momentum against burn time. Click to place a point, or use the arrow keys and Enter."><g class="grid">`;
    for (let x = 0; x <= g.xMax; x += .5) s += `<line class="${x % 1 ? 'minor' : ''}" x1="${sx(g, x)}" x2="${sx(g, x)}" y1="${B.t}" y2="${B.h - B.b}"/>`;
    for (let y = g.yMin, k = 0; y <= g.yMax + 1e-6; y += g.yStep / 2, k++) s += `<line class="${k % 2 ? 'minor' : ''}" x1="${B.l}" x2="${B.w - B.r}" y1="${sy(g, y)}" y2="${sy(g, y)}"/>`;
    s += '</g>';
    for (let x = 0; x <= g.xMax; x++) s += `<text class="num" x="${sx(g, x)}" y="${B.h - B.b + 24}" text-anchor="middle">${x}</text>`;
    for (let y = g.yMin; y <= g.yMax + 1e-6; y += g.yStep) s += `<text class="num" x="${B.l - 10}" y="${sy(g, y) + 6}" text-anchor="end">${f(y)}</text>`;
    s += `<line class="axis" x1="${B.l}" x2="${B.w - B.r}" y1="${sy(g, 0)}" y2="${sy(g, 0)}"/><line class="axis" x1="${B.l}" x2="${B.l}" y1="${B.t}" y2="${B.h - B.b}"/>
      <text class="ax" x="${(B.l + B.w) / 2}" y="${B.h - 12}" text-anchor="middle">burn time, t (s)</text><text class="ax" transform="translate(22 ${(B.h - B.b + B.t) / 2}) rotate(-90)" text-anchor="middle">momentum, p (kg·m/s)</text>`;
    if (o.line) {
      const [a, b] = o.line, k = (b.p - a.p) / (b.t - a.t), y0 = a.p - k * a.t;
      let x1 = g.xMax; if (y0 + k * x1 > g.yMax) x1 = (g.yMax - y0) / k;
      s += `<line class="fit" x1="${sx(g, 0)}" y1="${sy(g, y0)}" x2="${sx(g, x1)}" y2="${sy(g, y0 + k * x1)}"/>`;
      if (o.pts) {
        const ax = sx(g, a.t), ay = sy(g, a.p), bx = sx(g, b.t), by = sy(g, b.p);
        s += `<line class="rr-line" x1="${ax}" y1="${ay}" x2="${bx}" y2="${ay}"/><line class="rr-line" x1="${bx}" y1="${ay}" x2="${bx}" y2="${by}"/>`;
        s += `<text class="rr-lbl" x="${(ax + bx) / 2}" y="${ay + (by < ay ? 20 : -10)}" text-anchor="middle">run</text>`;
        s += `<text class="rr-lbl" x="${bx + (bx > ax ? 10 : -10)}" y="${(ay + by) / 2 + 5}" text-anchor="${bx > ax ? 'start' : 'end'}">rise</text>`;
      }
    }
    s += '<line id="hx" class="hair" hidden/><line id="hy" class="hair" hidden/>';
    o.rows.forEach((r, i) => { if (i >= o.plotted) return; const on = o.pts && o.pts.includes(i + 1), X = sx(g, r.t), Y = sy(g, r.p);
      s += `<circle class="pt ${on ? 'on' : ''}" data-pt="${i + 1}" cx="${X}" cy="${Y}" r="${on ? 11 : 8}"/><text class="ptn" x="${X - 13}" y="${Y - 10}" text-anchor="end">${i + 1}</text>`; });
    if (o.proof) {
      const px = sx(g, o.proof.t), py = sy(g, o.proof.p), y0 = sy(g, 0);
      const rightSide = px > B.l + (B.w - B.l - B.r) * 0.62;
      const lx = rightSide ? px - 22 : px + 22;
      const ly = Math.max(B.t + 26, Math.min(B.h - B.b - 18, py - 18));
      const anchor = rightSide ? 'end' : 'start';
      const txt = o.proof.label || `Predicted (${f(o.proof.t)} s, ${f(o.proof.p)})`;
      s += `<line class="pred-guide" x1="${px}" y1="${py}" x2="${px}" y2="${y0}"/>`
        + `<line class="pred-guide" x1="${B.l}" y1="${py}" x2="${px}" y2="${py}"/>`
        + `<circle class="pred-ring" cx="${px}" cy="${py}" r="22"/>`
        + `<path class="star" d="M0-17 5-5 17-4 7 4 10 16 0 9-10 16-7 4-17-4-5-5Z" transform="translate(${px} ${py})"/>`
        + `<text class="pred-lbl" x="${lx}" y="${ly}" text-anchor="${anchor}">${txt}</text>`;
    }
    return s + '</svg>';
  }
  function bind(g, onPick) {
    const svg = document.getElementById('graph'), hx = svg.querySelector('#hx'), hy = svg.querySelector('#hy'); let X = (B.l + B.w) / 2, Y = B.h / 2;
    const hair = () => { hx.removeAttribute('hidden'); hy.removeAttribute('hidden'); hx.setAttribute('x1', X); hx.setAttribute('x2', X); hx.setAttribute('y1', B.t); hx.setAttribute('y2', B.h - B.b); hy.setAttribute('x1', B.l); hy.setAttribute('x2', B.w - B.r); hy.setAttribute('y1', Y); hy.setAttribute('y2', Y); };
    const at = e => { const m = svg.getScreenCTM(), p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse()); X = Math.min(B.w - B.r, Math.max(B.l, p.x)); Y = Math.min(B.h - B.b, Math.max(B.t, p.y)); hair(); };
    svg.addEventListener('pointermove', at);
    svg.addEventListener('click', e => { at(e); onPick(inv(g, X, Y)); });
    svg.addEventListener('keydown', e => { const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key], k = e.shiftKey ? 20 : 4;
      if (d) { e.preventDefault(); X = Math.min(B.w - B.r, Math.max(B.l, X + d[0] * k)); Y = Math.min(B.h - B.b, Math.max(B.t, Y + d[1] * k)); hair(); } else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onPick(inv(g, X, Y)); } });
  }

  // Thrust against time for an engine that does not push steadily
  function thrust(curve) {
    const W = 380, H = 210, l = 46, b = 42, t = 12, tm = curve[curve.length - 1][0], xM = tm + 1, yM = 25, X = x => l + x / xM * (W - l - 12), Y = y => H - b - y / yM * (H - b - t);
    let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Graph of thrust in newtons against time in seconds"><g class="grid">`;
    for (let x = 0; x <= xM; x++) s += `<line x1="${X(x)}" x2="${X(x)}" y1="${t}" y2="${H - b}"/>`; for (let y = 0; y <= yM; y += 5) s += `<line x1="${l}" x2="${W - 12}" y1="${Y(y)}" y2="${Y(y)}"/>`;
    s += `</g><polygon class="area" points="${curve.map(p => `${X(p[0])},${Y(p[1])}`).join(' ')}"/><polyline class="ln f" points="${curve.map(p => `${X(p[0])},${Y(p[1])}`).join(' ')}"/>`;
    for (let x = 0; x <= xM; x++) s += `<text class="num" x="${X(x)}" y="${H - b + 17}" text-anchor="middle">${x}</text>`; for (let y = 0; y <= yM; y += 5) s += `<text class="num" x="${l - 7}" y="${Y(y) + 5}" text-anchor="end">${y}</text>`;
    return `${s}<line class="axis" x1="${l}" x2="${W - 12}" y1="${Y(0)}" y2="${Y(0)}"/><line class="axis" x1="${l}" x2="${l}" y1="${t}" y2="${H - b}"/><text class="ax" x="${(W + l) / 2}" y="${H - 5}" text-anchor="middle">time (s)</text><text class="ax" transform="translate(14 ${(H - b) / 2}) rotate(-90)" text-anchor="middle">thrust (N)</text></svg>`;
  }

  // Live chart of one quantity from t = 0 to now
  const nice = v => { const e = 10 ** Math.floor(Math.log10(v || 1)); return [1, 2, 2.5, 5, 10].map(k => k * e).find(k => k >= v * .999); };
  function live(run, t, key, label, cls) {
    const W = 380, H = 160, l = 54, b = 34, top = 10, xM = Math.max(5, Math.ceil(t)), n = 60, pts = [];
    for (let i = 0; i <= n; i++) pts.push([t * i / n, run.at(Math.max(0, t * i / n - (key === 'F' && i ? 1e-6 : 0)))[key]]);
    if (key === 'F' && t > run.tb) { const F = run.at(0).F; pts.length = 0; pts.push([0, F], [run.tb, F], [run.tb, 0], [t, 0]); }
    const hi = Math.max(0, ...pts.map(p => p[1])), lo = Math.min(0, ...pts.map(p => p[1])), M = nice(Math.max(hi, 1)), m = lo < 0 ? -nice(-lo) : 0, X = x => l + x / xM * (W - l - 10), Y = y => H - b - (y - m) / (M - m) * (H - b - top);
    const line = pts.map(p => `${X(p[0])},${Y(p[1])}`).join(' '), xs = xM > 12 ? 5 : 1;
    let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${label} against time"><g class="grid">`; for (let x = 0; x <= xM; x += xs) s += `<line x1="${X(x)}" x2="${X(x)}" y1="${top}" y2="${H - b}"/>`; for (const y of [m, m / 2, M / 2, M]) s += `<line x1="${l}" x2="${W - 10}" y1="${Y(y)}" y2="${Y(y)}"/>`; s += '</g>';
    if (key === 'F') s += `<polygon class="area" points="${X(0)},${Y(0)} ${line} ${X(t)},${Y(0)}"/>`; s += `<polyline class="ln ${cls}" points="${line}"/>`;
    for (let x = 0; x <= xM; x += xs) s += `<text class="num" x="${X(x)}" y="${H - b + 15}" text-anchor="middle">${x}</text>`; for (const y of new Set([m, 0, M / 2, M])) s += `<text class="num" x="${l - 6}" y="${Y(y) + 5}" text-anchor="end">${f(y)}</text>`;
    return `${s}<line class="axis" x1="${l}" x2="${W - 10}" y1="${Y(0)}" y2="${Y(0)}"/><text class="ax" x="${(W + l) / 2}" y="${H - 3}" text-anchor="middle">time (s)</text><text class="ax" transform="translate(13 ${(H - b) / 2 + 4}) rotate(-90)" text-anchor="middle">${label}</text></svg>`;
  }
  window.Graph = { momentum, bind, thrust, live };
})();
