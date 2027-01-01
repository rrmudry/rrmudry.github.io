// Castle Crash Lab — the force graph students plot on, and the crash sensor (force against time).
(function () {
  const CC = window.CC, f = v => CC.fmt(v), big = v => f(v).replace(/\B(?=(\d{3})+$)/g, ',');
  const B = { w: 860, h: 500, l: 96, r: 22, t: 24, b: 66 };
  const sx = (g, x) => B.l + x / g.xMax * (B.w - B.l - B.r), sy = (g, y) => B.h - B.b - y / g.yMax * (B.h - B.t - B.b);
  const inv = (g, X, Y) => ({ x: (X - B.l) / (B.w - B.l - B.r) * g.xMax, y: (B.h - B.b - Y) / (B.h - B.t - B.b) * g.yMax });

  // o: { points: [{x, y}], plotted, pts, line, curve (the impulse), narrow }
  function force(g, o) {
    B.w = o.narrow ? 560 : 860;                            // narrow: beside the calculator
    let s = `<svg viewBox="0 0 ${B.w} ${B.h}" id="graph" tabindex="0" role="application" aria-label="Graph of force against ${g.xName}. Click to place a point, or use the arrow keys and Enter."><g class="grid">`;
    for (let i = 0; i <= Math.round(g.xMax / g.xStep) * 2; i++) { const X = sx(g, i * g.xStep / 2); s += `<line class="${i % 2 ? 'minor' : ''}" x1="${X}" x2="${X}" y1="${B.t}" y2="${B.h - B.b}"/>`; }
    for (let i = 0; i <= Math.round(g.yMax / g.yStep) * 2; i++) { const Y = sy(g, i * g.yStep / 2); s += `<line class="${i % 2 ? 'minor' : ''}" x1="${B.l}" x2="${B.w - B.r}" y1="${Y}" y2="${Y}"/>`; }
    s += '</g>';
    for (let i = 0; i <= Math.round(g.xMax / g.xStep); i++) s += `<text class="num" x="${sx(g, i * g.xStep)}" y="${B.h - B.b + 24}" text-anchor="middle">${f(i * g.xStep)}</text>`;
    for (let y = 0; y <= g.yMax; y += g.yStep) s += `<text class="num" x="${B.l - 10}" y="${sy(g, y) + 6}" text-anchor="end">${big(y)}</text>`;
    s += `<line class="axis" x1="${B.l}" x2="${B.w - B.r}" y1="${sy(g, 0)}" y2="${sy(g, 0)}"/><line class="axis" x1="${B.l}" x2="${B.l}" y1="${B.t}" y2="${B.h - B.b}"/>
      <text class="ax" x="${(B.l + B.w) / 2}" y="${B.h - 12}" text-anchor="middle">${g.xName}</text><text class="ax" transform="translate(20 ${(B.h - B.b + B.t) / 2}) rotate(-90)" text-anchor="middle">force, F (N)</text>`;
    if (o.curve) { const p = []; for (let x = Math.max(o.curve / g.yMax, .02); x <= g.xMax + 1e-9; x += .005) p.push(`${sx(g, x).toFixed(1)},${sy(g, o.curve / x).toFixed(1)}`); s += `<polyline class="fit" fill="none" points="${p.join(' ')}"/>`; }
    if (o.line) {
      const [a, b] = o.line, k = (b.y - a.y) / (b.x - a.x), x1 = Math.min(g.xMax, g.yMax / k);
      s += `<line class="fit" x1="${sx(g, 0)}" y1="${sy(g, Math.max(0, a.y - k * a.x))}" x2="${sx(g, x1)}" y2="${sy(g, a.y + k * (x1 - a.x))}"/>`;
      if (o.pts) {
        const ax = sx(g, a.x), ay = sy(g, a.y), bx = sx(g, b.x), by = sy(g, b.y);
        s += `<line class="rr-line" x1="${ax}" y1="${ay}" x2="${bx}" y2="${ay}"/><line class="rr-line" x1="${bx}" y1="${ay}" x2="${bx}" y2="${by}"/>`;
        s += `<text class="rr-lbl" x="${(ax + bx) / 2}" y="${ay + (by < ay ? 20 : -10)}" text-anchor="middle">run</text>`;
        s += `<text class="rr-lbl" x="${bx + (bx > ax ? 10 : -10)}" y="${(ay + by) / 2 + 5}" text-anchor="${bx > ax ? 'start' : 'end'}">rise</text>`;
      }
    }
    s += '<line id="hx" class="hair" hidden/><line id="hy" class="hair" hidden/>';
    o.points.forEach((r, i) => { if (i >= o.plotted) return; const on = o.pts && o.pts.includes(i + 1), X = sx(g, r.x), Y = sy(g, r.y);
      s += `<circle class="pt ${on ? 'on' : ''}" data-pt="${i + 1}" cx="${X}" cy="${Y}" r="${on ? 11 : 8}"/><text class="ptn" x="${X + 13}" y="${Y - 9}">${i + 1}</text>`; });
    if (o.proof) {
      const px = sx(g, o.proof.x), py = sy(g, o.proof.y), y0 = sy(g, 0);
      const rightSide = px > B.l + (B.w - B.l - B.r) * 0.62;
      const lx = rightSide ? px - 22 : px + 22;
      const ly = Math.max(B.t + 26, Math.min(B.h - B.b - 18, py - 18));
      const anchor = rightSide ? 'end' : 'start';
      const txt = o.proof.label || `Predicted (${f(o.proof.x)}, ${big(o.proof.y)} N)`;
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
    const hair = () => { [[hx, X, X, B.t, B.h - B.b], [hy, B.l, B.w - B.r, Y, Y]].forEach(([h, a, b, c, d]) => { h.removeAttribute('hidden'); h.setAttribute('x1', a); h.setAttribute('x2', b); h.setAttribute('y1', c); h.setAttribute('y2', d); }); };
    const keep = () => { X = Math.min(B.w - B.r, Math.max(B.l, X)); Y = Math.min(B.h - B.b, Math.max(B.t, Y)); hair(); };
    const at = e => { const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse()); X = p.x; Y = p.y; keep(); };
    svg.addEventListener('pointermove', at); svg.addEventListener('click', e => { at(e); onPick(inv(g, X, Y)); });
    svg.addEventListener('keydown', e => { const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key], k = e.shiftKey ? 20 : 3;
      if (d) { e.preventDefault(); X += d[0] * k; Y += d[1] * k; keep(); } else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onPick(inv(g, X, Y)); } });
  }

  const nice = v => { const e = 10 ** Math.floor(Math.log10(v || 1)); return [1, 2, 3, 4, 5, 6, 8, 10].map(k => k * e).find(k => k >= v * .999); };
  // The crash sensor. runs: [{ run, t (how much to draw), cls, name }]. The shaded area is the impulse.
  function sensor(runs, o = {}) {
    const W = 380, H = o.h || 200, l = 62, b = 38, top = o.names ? 26 : 12, xM = o.xMax || .7, yM = o.yMax || nice(Math.max(...runs.map(r => r.run.peak))), X = x => l + x / xM * (W - l - 12), Y = y => H - b - y / yM * (H - b - top), xs = xM > 2 ? .5 : xM > 1.05 ? .2 : .1, ny = o.fine ? yM / (yM >= 4000 ? 1000 : 500) : { 1: 5, 2: 4, 3: 3, 4: 4, 5: 5, 6: 3, 8: 4 }[String(yM)[0]] || 4;
    let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Crash sensor graph of force in newtons against time in seconds"><g class="grid">`;
    for (let i = 0; i <= Math.round(xM / xs); i++) s += `<line x1="${X(i * xs)}" x2="${X(i * xs)}" y1="${top}" y2="${H - b}"/>`; for (let i = 0; i <= ny; i++) s += `<line x1="${l}" x2="${W - 12}" y1="${Y(yM * i / ny)}" y2="${Y(yM * i / ny)}"/>`; s += '</g>';
    if (o.limit) s += `<line class="limit" x1="${l}" x2="${W - 12}" y1="${Y(o.limit)}" y2="${Y(o.limit)}"/><text class="tag f" x="${W - 14}" y="${Y(o.limit) - 6}" text-anchor="end">limit</text>`;
    runs.forEach(({ run, t, cls = 'f', name }) => {
      if (t <= 0) return;                                    // nothing measured yet
      const end = Math.max(0, Math.min(t, run.T)), pts = [[0, 0]]; for (const [a, F] of run.pulse) { if (a <= end) pts.push([a, F]); } if (end < run.T) pts.push([end, run.at(end).F]); pts.push([end, 0]);
      const line = pts.map(p => `${X(p[0]).toFixed(1)},${Y(Math.min(p[1], yM * 1.02)).toFixed(1)}`).join(' '); s += `<polygon class="area ${cls}" points="${line}"/><polyline class="ln ${cls}" points="${line}${t > run.T ? ` ${X(Math.min(t, xM))},${Y(0)}` : ''}"/>`;
      if (name) s += `<text class="tag ${cls}" x="${X(Math.min(run.T / 2, xM)) + (run.T < .15 ? 14 : 0)}" y="${Y(run.peak) + (run.T < .15 ? 14 : -7)}" text-anchor="${run.T < .15 ? 'start' : 'middle'}">${name}</text>`;
    });
    for (let i = 0; i <= Math.round(xM / xs); i++) s += `<text class="num" x="${X(i * xs)}" y="${H - b + 15}" text-anchor="middle">${f(i * xs)}</text>`; for (let i = 0; i <= ny; i++) s += `<text class="num" x="${l - 6}" y="${Y(yM * i / ny) + 5}" text-anchor="end">${big(yM * i / ny)}</text>`;
    return `${s}<line class="axis" x1="${l}" x2="${W - 12}" y1="${Y(0)}" y2="${Y(0)}"/><line class="axis" x1="${l}" x2="${l}" y1="${top}" y2="${H - b}"/><text class="ax" x="${(W + l) / 2}" y="${H - 4}" text-anchor="middle">time (s)</text><text class="ax" transform="translate(13 ${(H - b) / 2 + 6}) rotate(-90)" text-anchor="middle">force (N)</text></svg>`;
  }
  window.Graph = { force, bind, sensor, nice };
})();
