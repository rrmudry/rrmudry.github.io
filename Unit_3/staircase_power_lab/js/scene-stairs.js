// Staircase Power Lab — the virtual staircase and climber (public site only).
(function () {
  const W = 600, H = 330, FLOOR = 290, LEFT = 60, RUN = 0.28;   // each step is 0.28 m deep
  const T = (x, y, t, cls = 'viz-text', anchor = 'middle', size = 15) => `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="${anchor}" font-size="${size}" class="${cls}">${t}</text>`;

  // The figure stands with its feet at (x, y). s is pixels per meter, and phase swings the arms and legs.
  function climber(x, y, s, phase) {
    const h = 1.65 * s, hip = y - h * 0.5, neck = y - h * 0.82, a = Math.sin(phase) * h * 0.13, w = Math.max(3, h * 0.075);
    const limb = (x1, y1, x2, y2) => `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke-width="${w.toFixed(1)}"/>`;
    return `<g class="stair-climber">${limb(x, hip, x - a, y - w / 2)}${limb(x, hip, x + a, y - w / 2 - Math.abs(a) * 0.5)}${limb(x, hip, x, neck)}${limb(x, neck + h * 0.06, x + a, neck + h * 0.3)}${limb(x, neck + h * 0.06, x - a, neck + h * 0.3)}<circle cx="${x.toFixed(1)}" cy="${(neck - h * 0.09).toFixed(1)}" r="${(h * 0.09).toFixed(1)}"/></g>`;
  }

  // One step beside a ruler, so its height can be read in cm
  function ruler(riser) {
    const x = 2, y = 2, w = 170, h = 130, px = 4.6, base = y + h - 12;
    let s = `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" class="stair-inset"/><path d="M${x + 90} ${base}V${base - riser * px}H${x + w - 8}V${base}Z" class="stair-steps"/><rect x="${x + 56}" y="${base - 24 * px}" width="26" height="${24 * px}" class="stair-ruler"/>`;
    for (let c = 0; c <= 24; c++) {
      const big = c % 5 === 0, ty = base - c * px;
      s += `<line x1="${x + 82 - (big ? 14 : 7)}" y1="${ty}" x2="${x + 82}" y2="${ty}" stroke="#0f172a" stroke-width="${big ? 1.8 : 1}"/>`;
      if (big) s += T(x + 50, ty + 5, c, 'viz-text', 'end', 13);
    }
    s += `<line x1="${x + 60}" y1="${base - riser * px}" x2="${x + 92}" y2="${base - riser * px}" stroke="#be123c" stroke-width="2.5"/>` + T(x + 128, y + 18, `1 step`, 'viz-dim', 'middle', 13) + T(x + 28, y + 18, 'cm', 'viz-dim', 'middle', 13);
    return `<svg viewBox="0 0 174 134" class="viz-svg" role="img" aria-label="One step beside a ruler marked in centimeters">${s}</svg>`;
  }

  // o: m, N, riser (m), up (0 to 1), clock (s), measure (number the steps instead of labeling the height), note
  function draw(o) {
    const rise = o.N * o.riser, s = Math.min(275 / (rise + 1.75), 370 / (o.N * RUN), 78);   // leaves room for the climber at the top
    const x0 = LEFT, dx = RUN * s, dy = o.riser * s;
    let path = `M${x0} ${FLOOR}`, nums = '';
    for (let i = 1; i <= o.N; i++) {
      path += `V${(FLOOR - i * dy).toFixed(1)}H${(x0 + i * dx).toFixed(1)}`;
      if (o.measure && i % 5 === 0) nums += `<line x1="${(x0 + (i - 0.5) * dx).toFixed(1)}" y1="${(FLOOR - i * dy).toFixed(1)}" x2="${(x0 + (i - 0.5) * dx).toFixed(1)}" y2="${(FLOOR - i * dy + 10).toFixed(1)}" stroke="#0f172a" stroke-width="2"/>` + T(x0 + (i - 0.5) * dx + 3, FLOOR - i * dy + 26, i, 'stair-num', 'middle', 17);
    }
    const end = x0 + o.N * dx + 50, step = Math.min(o.N, o.up * o.N), on = Math.ceil(step - 1e-9);
    const cx = step === 0 ? x0 - 0.35 * s : x0 + (step - 0.5) * dx + (step >= o.N ? 0.3 * s : 0);
    const hx = end + 14;
    let out = `<rect width="${W}" height="${H}" rx="10" class="viz-bg"/><line x1="20" y1="${FLOOR}" x2="${W - 20}" y2="${FLOOR}" class="viz-axis"/><path d="${path}H${end.toFixed(1)}V${FLOOR}Z" class="stair-steps"/>${nums}`;
    if (!o.measure) out += `<line x1="${hx}" y1="${FLOOR}" x2="${hx}" y2="${(FLOOR - rise * s).toFixed(1)}" class="stair-height"/>` + T(hx + 8, FLOOR - rise * s / 2, `h = ${window.StairAudit.fmt(rise, 1)} m`, 'viz-text', 'start', 18);
    out += climber(cx, FLOOR - on * dy, s, step * Math.PI);
    out += `<rect x="24" y="22" width="150" height="54" rx="10" class="stair-clock"/><text x="99" y="60" text-anchor="middle" font-size="30" class="stair-time">${o.clock.toFixed(1)} s</text>`;
    out += T(24, FLOOR + 26, `Climber: ${o.m} kg`, 'viz-text', 'start', 18) + T(W - 24, FLOOR + 26, o.note || '', 'viz-dim', 'end', 16);
    return `<svg viewBox="0 0 ${W} ${H}" class="viz-svg" role="img" aria-label="A ${o.m} kilogram climber on a staircase with ${o.N} steps. Stopwatch: ${o.clock.toFixed(1)} seconds.">${out}</svg>`;
  }

  // Plays one climb. Long climbs run faster than real life, and the stopwatch keeps the climber's time.
  let run = 0;
  function play(host, o, time, done) {
    const mine = ++run, still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const show = still ? 0 : Math.min(time, 4) * 1000, t0 = performance.now();
    const note = time > 4 ? `Shown ${window.StairAudit.fmt(time / 4, 1)} times faster than real life` : '';
    const frame = now => {
      if (mine !== run) return;
      const u = show ? Math.min(1, Math.max(0, (now - t0) / show)) : 1;
      host.innerHTML = draw(Object.assign({}, o, { up: u, clock: u * time, note }));
      if (u < 1) requestAnimationFrame(frame); else if (done) done();
    };
    frame(t0);
  }
  const stop = () => { run++; };

  window.Stairs = { draw, ruler, play, stop };
})();
