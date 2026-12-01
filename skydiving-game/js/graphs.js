// Terminal Velocity Lab — Motion Graphs (v-t, F-t, a-t), Student Data Graphs (vt vs m, vt^2 vs m, vt vs Area), & Mastery Diagrams

(function () {
  const P = () => window.TVPhys;
  const sub = (b, s) => `${b}<tspan dy="3.5" font-size="0.72em">${s}</tspan><tspan dy="-3.5"></tspan>`;

  function boxDims(big) {
    return big
      ? { W: 600, H: 360, x0: 78, x1: 576, y0: 304, y1: 38, fs: 1.32 }
      : { W: 360, H: 215, x0: 54, x1: 344, y0: 176, y1: 26, fs: 1.0 };
  }

  // ---------- 1. Motion Graph (v-t, F-t, a-t) ----------
  function renderMotionGraph(opts) {
    const { mode = 'vt', history = [], ghosts = [], chutePullTime = null, big = false, latched = false, vtTarget = 0 } = opts;
    const d = boxDims(big);
    const px = (x, xmax, y, ymin, ymax) => ({
      x: d.x0 + (x / xmax) * (d.x1 - d.x0),
      y: d.y0 - ((y - ymin) / (ymax - ymin)) * (d.y0 - d.y1)
    });

    const maxHistT = history.length ? history[history.length - 1].t : 0;
    const maxGhostT = ghosts.reduce((m, g) => Math.max(m, g.length ? g[g.length - 1].t : 0), 0);
    const tmax = Math.max(16, Math.ceil(Math.max(maxHistT, maxGhostT) / 4) * 4);

    let title = 'Speed vs. Time (v–t)', ylab = 'speed, v (m/s)', ymin = 0, ymax = 100, ystep = 20;
    if (mode === 'ft') {
      title = 'Forces vs. Time (F–t)'; ylab = 'force, F (N)';
      const fPeak = Math.max(1000, ...history.map(p => Math.max(p.Fg, p.Fdrag)));
      ymax = Math.ceil(fPeak / 400) * 400;
      ystep = ymax / 4;
    } else if (mode === 'at') {
      title = 'Acceleration vs. Time (a–t)'; ylab = 'acceleration, a (m/s²)';
      const aMin = Math.min(0, ...history.map(p => p.a));
      ymin = aMin < -1 ? Math.floor(aMin / 5) * 5 : 0;
      ymax = 10;
      ystep = ymin < 0 ? 5 : 2;
    }

    let g = `<text x="${d.W / 2}" y="${16 * d.fs}" class="ch-title" style="font-size:${13.5 * d.fs}px" text-anchor="middle">${title}</text>`;
    const xStep = tmax <= 20 ? 4 : 5;
    for (let t = 0; t <= tmax; t += xStep) {
      const p = px(t, tmax, ymin, ymin, ymax);
      g += `<line x1="${p.x.toFixed(1)}" y1="${d.y0}" x2="${p.x.toFixed(1)}" y2="${d.y1}" class="ch-grid"/>`;
      g += `<text x="${p.x.toFixed(1)}" y="${d.y0 + 15 * d.fs}" class="ch-num" style="font-size:${11.5 * d.fs}px" text-anchor="middle">${t}</text>`;
    }
    for (let y = ymin; y <= ymax; y += ystep) {
      const p = px(0, tmax, y, ymin, ymax);
      g += `<line x1="${d.x0}" y1="${p.y.toFixed(1)}" x2="${d.x1}" y2="${p.y.toFixed(1)}" class="${y === 0 ? 'ch-axis' : 'ch-grid'}"/>`;
      g += `<text x="${d.x0 - 6}" y="${(p.y + 4).toFixed(1)}" class="ch-num" style="font-size:${11.5 * d.fs}px" text-anchor="end">${Math.round(y)}</text>`;
    }
    g += `<path d="M ${d.x0} ${d.y1} V ${d.y0} H ${d.x1}" class="ch-axis"/>`;
    g += `<text x="${(d.x0 + d.x1) / 2}" y="${d.H - 6}" class="ch-lab" style="font-size:${12 * d.fs}px" text-anchor="middle">time, t (s)</text>`;
    g += `<text transform="translate(${14 * d.fs} ${(d.y0 + d.y1) / 2}) rotate(-90)" class="ch-lab" style="font-size:${12 * d.fs}px" text-anchor="middle">${ylab}</text>`;

    // Reference no-drag line in v-t
    if (mode === 'vt') {
      const tEnd = Math.min(tmax, ymax / 10);
      const p0 = px(0, tmax, 0, ymin, ymax), p1 = px(tEnd, tmax, tEnd * 10, ymin, ymax);
      g += `<line x1="${p0.x}" y1="${p0.y}" x2="${p1.x.toFixed(1)}" y2="${p1.y.toFixed(1)}" stroke="var(--muted)" stroke-width="1.4" stroke-dasharray="5 4" opacity="0.6"/>`;
      g += `<text x="${(p1.x + 4).toFixed(1)}" y="${(p1.y + 12).toFixed(1)}" class="sv-muted" font-size="${10 * d.fs}">No air drag (v = 10t)</text>`;
    }

    const pathFor = (arr, key) => arr.map(pt => {
      const c = px(pt.t, tmax, Math.max(ymin, Math.min(ymax, pt[key])), ymin, ymax);
      return `${c.x.toFixed(1)} ${c.y.toFixed(1)}`;
    }).join(' L ');

    // Ghost curves
    ghosts.forEach(gh => {
      if (gh.length < 2) return;
      const key = mode === 'vt' ? 'v' : mode === 'ft' ? 'Fdrag' : 'a';
      g += `<path d="M ${pathFor(gh, key)}" fill="none" stroke="var(--line-2)" stroke-width="1.5" opacity="0.45"/>`;
    });

    if (history.length >= 2) {
      if (mode === 'vt') {
        g += `<path d="M ${pathFor(history, 'v')}" fill="none" stroke="#0284c7" stroke-width="3" stroke-linecap="round"/>`;
        if (latched && vtTarget > 0) {
          const py = px(0, tmax, vtTarget, ymin, ymax).y;
          g += `<line x1="${d.x0}" y1="${py.toFixed(1)}" x2="${d.x1}" y2="${py.toFixed(1)}" stroke="#059669" stroke-width="1.6" stroke-dasharray="6 4"/>`;
        }
      } else if (mode === 'ft') {
        g += `<path d="M ${pathFor(history, 'Fg')}" fill="none" stroke="#dc2626" stroke-width="2.6" stroke-dasharray="6 3"/>`;
        g += `<path d="M ${pathFor(history, 'Fdrag')}" fill="none" stroke="#059669" stroke-width="3"/>`;
        g += `<text x="${d.x1 - 8}" y="${d.y1 + 14}" text-anchor="end" fill="#dc2626" font-weight="800" font-size="${11 * d.fs}">— Fg</text>`;
        g += `<text x="${d.x1 - 54}" y="${d.y1 + 14}" text-anchor="end" fill="#059669" font-weight="800" font-size="${11 * d.fs}">— Fdrag</text>`;
      } else {
        g += `<path d="M ${pathFor(history, 'a')}" fill="none" stroke="#7c3aed" stroke-width="3"/>`;
      }
      if (chutePullTime !== null && chutePullTime <= tmax) {
        const cx = px(chutePullTime, tmax, 0, ymin, ymax).x;
        g += `<line x1="${cx.toFixed(1)}" y1="${d.y1}" x2="${cx.toFixed(1)}" y2="${d.y0}" stroke="#d97706" stroke-width="1.8" stroke-dasharray="4 3"/>`;
        g += `<text x="${(cx + 4).toFixed(1)}" y="${d.y1 + 14}" fill="#d97706" font-weight="800" font-size="${10.5 * d.fs}">🪂 Chute</text>`;
      }
    } else {
      g += `<text x="${(d.x0 + d.x1) / 2}" y="${(d.y0 + d.y1) / 2}" class="ch-empty" text-anchor="middle">Press Drop! to see live motion</text>`;
    }

    return `<svg viewBox="0 0 ${d.W} ${d.H}">${g}</svg>`;
  }

  // ---------- 2. Student Data Graph (vt vs m, vt^2 vs m, vt vs Area) ----------
  function renderDataGraph(opts) {
    const Phys = P();
    const {
      mode = 'v_m', rows = [], rig, big = false,
      hi = [], curve = false, readX = null,
      pickSlope = false, selectedPts = []
    } = opts;
    const d = boxDims(big);
    const mRows = rows.map((r, i) => ({ r, i })).filter(o => o.r.mode === 'mass');
    const pRows = rows.map((r, i) => ({ r, i })).filter(o => o.r.mode === 'posture');

    let title = 'Terminal Speed vs. Mass', xlab = 'mass, m (kg)', ylab = 'terminal speed, vₜ (m/s)';
    let xmax = 180, xstep = 30, ymax = 100, ystep = 20;

    if (mode === 'v2_m') {
      title = 'Linearized: vₜ² vs. Mass'; xlab = 'mass, m (kg)'; ylab = 'vₜ² (m²/s²)';
      const maxV2 = Math.max(4000, ...mRows.map(o => o.r.vt * o.r.vt * 1.15));
      ymax = Math.ceil(maxV2 / 2000) * 2000;
      ystep = ymax / 4;
    } else if (mode === 'v_a') {
      title = 'Terminal Speed vs. Drag Area'; xlab = 'drag area, Cd·A (m²)'; ylab = 'terminal speed, vₜ (m/s)';
      const maxA = Math.max(2, ...pRows.map(o => o.r.cdA * 1.15));
      xmax = Math.ceil(maxA / 2) * 2;
      xstep = xmax / 4;
    }

    const px = (x, y) => ({
      x: d.x0 + (x / xmax) * (d.x1 - d.x0),
      y: d.y0 - (y / ymax) * (d.y0 - d.y1)
    });

    let g = `<text x="${d.W / 2}" y="${16 * d.fs}" class="ch-title" style="font-size:${13.5 * d.fs}px" text-anchor="middle">${title}</text>`;
    for (let x = 0; x <= xmax + 1e-6; x += xstep) {
      const p = px(x, 0);
      g += `<line x1="${p.x.toFixed(1)}" y1="${d.y0}" x2="${p.x.toFixed(1)}" y2="${d.y1}" class="ch-grid"/>`;
      g += `<text x="${p.x.toFixed(1)}" y="${d.y0 + 15 * d.fs}" class="ch-num" style="font-size:${11.5 * d.fs}px" text-anchor="middle">${Phys.fmt(x, 1)}</text>`;
    }
    for (let y = 0; y <= ymax + 1e-6; y += ystep) {
      const p = px(0, y);
      g += `<line x1="${d.x0}" y1="${p.y.toFixed(1)}" x2="${d.x1}" y2="${p.y.toFixed(1)}" class="ch-grid"/>`;
      g += `<text x="${d.x0 - 6}" y="${(p.y + 4).toFixed(1)}" class="ch-num" style="font-size:${11.5 * d.fs}px" text-anchor="end">${Math.round(y)}</text>`;
    }
    g += `<path d="M ${d.x0} ${d.y1} V ${d.y0} H ${d.x1}" class="ch-axis"/>`;
    g += `<text x="${(d.x0 + d.x1) / 2}" y="${d.H - 6}" class="ch-lab" style="font-size:${12 * d.fs}px" text-anchor="middle">${xlab}</text>`;
    g += `<text transform="translate(${14 * d.fs} ${(d.y0 + d.y1) / 2}) rotate(-90)" class="ch-lab" style="font-size:${12 * d.fs}px" text-anchor="middle">${ylab}</text>`;

    // Guide curve through student's data
    if (curve && rig && mRows.length >= 2 && (mode === 'v_m' || mode === 'v2_m')) {
      const k = Phys.getK(rig, 'belly');
      const pts = [];
      for (let m = 0; m <= xmax; m += 5) {
        const yv = mode === 'v2_m' ? (m * Phys.G) / k : Math.sqrt((m * Phys.G) / k);
        if (yv <= ymax) {
          const p = px(m, yv);
          pts.push(`${p.x.toFixed(1)} ${p.y.toFixed(1)}`);
        }
      }
      if (pts.length >= 2) g += `<path d="M ${pts.join(' L ')}" fill="none" stroke="#7c3aed" stroke-width="2.2" opacity="0.65"/>`;
    }

    if (typeof readX === 'number') {
      const p = px(readX, 0);
      g += `<line x1="${p.x.toFixed(1)}" y1="${d.y0}" x2="${p.x.toFixed(1)}" y2="${d.y1}" stroke="#d97706" stroke-width="2.2" stroke-dasharray="6 4"/>`;
      g += `<text x="${(p.x + 5).toFixed(1)}" y="${d.y0 - 8}" class="pt-label" style="font-size:${12 * d.fs}px">m = ${readX} kg</text>`;
    }

    // Slope triangle if 2 points picked on v2_m
    if (mode === 'v2_m' && selectedPts.length === 2) {
      const rA = rows[selectedPts[0]], rB = rows[selectedPts[1]];
      if (rA && rB) {
        const p1 = px(rA.m, rA.vt * rA.vt), p2 = px(rB.m, rB.vt * rB.vt);
        const corner = { x: p2.x, y: p1.y };
        g += `<path d="M ${p1.x.toFixed(1)} ${p1.y.toFixed(1)} L ${corner.x.toFixed(1)} ${corner.y.toFixed(1)} L ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}" fill="none" stroke="#059669" stroke-width="2.2" stroke-dasharray="5 3"/>`;
      }
    }

    const activeList = mode === 'v_a' ? pRows : mRows;
    activeList.forEach(({ r, i }, idx) => {
      const xv = mode === 'v_a' ? r.cdA : r.m;
      const yv = mode === 'v2_m' ? r.vt * r.vt : r.vt;
      const p = px(xv, yv);
      const on = hi.includes(i) || selectedPts.includes(i);
      const rad = (on ? 7.5 : 5.5) * (big ? 1.15 : 1);
      const fill = mode === 'v_a' ? '#059669' : '#0284c7';
      const tag = mode === 'v_a' ? `P${idx + 1}` : `M${idx + 1}`;
      g += `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="${rad}" fill="${on ? '#f59e0b' : fill}" stroke="var(--card)" stroke-width="2" ${pickSlope ? `data-pt="${i}" style="cursor:pointer"` : ''}/>`;
      if (big || on || pickSlope) {
        const yOff = (idx % 2 === 0 ? -10 : 16);
        const txt = mode === 'v2_m' ? `${tag}: (${r.m}, ${Math.round(yv)})` : `${tag}: ${Phys.fmt(yv, 1)}`;
        g += `<text x="${(p.x + 8).toFixed(1)}" y="${(p.y + yOff).toFixed(1)}" class="pt-label" style="font-size:${11.5 * d.fs}px">${txt}</text>`;
      }
    });

    if (!activeList.length) {
      g += `<text x="${(d.x0 + d.x1) / 2}" y="${(d.y0 + d.y1) / 2}" class="ch-empty" text-anchor="middle">${mode === 'v_a' ? 'Posture trials appear here' : 'Mass trials appear here'}</text>`;
    }

    return `<svg viewBox="0 0 ${d.W} ${d.H}">${g}</svg>`;
  }

  // ---------- 3. Mastery Check Picture Diagrams (numbers live on the picture!) ----------
  function renderMasteryDiagram(item) {
    const sc = item.scene || {};
    if (sc.type === 'vt') {
      const vt = sc.vt || 40;
      return `<svg viewBox="0 0 420 240">
        <text x="210" y="20" text-anchor="middle" class="ch-title">Falling Probe: Speed vs. Time</text>
        <line x1="60" y1="190" x2="390" y2="190" class="ch-axis"/>
        <line x1="60" y1="36" x2="60" y2="190" class="ch-axis"/>
        <line x1="60" y1="70" x2="390" y2="70" class="ch-grid" stroke-dasharray="5 4"/>
        <text x="52" y="74" text-anchor="end" class="ch-num">${vt}</text>
        <text x="52" y="194" text-anchor="end" class="ch-num">0</text>
        <path d="M 60 190 Q 115 80 230 70 L 380 70" fill="none" stroke="#0284c7" stroke-width="3.5"/>
        <text x="105" y="145" class="ch-num" fill="#0284c7">A</text>
        <text x="175" y="96" class="ch-num" fill="#0284c7">B</text>
        <rect x="255" y="42" width="90" height="22" rx="5" fill="var(--blue-soft)" stroke="var(--blue)"/>
        <text x="300" y="57" text-anchor="middle" class="ch-num">Region C</text>
        <text x="225" y="216" text-anchor="middle" class="ch-lab">time (s)</text>
        <text transform="translate(20 115) rotate(-90)" text-anchor="middle" class="ch-lab">speed (m/s)</text>
      </svg>`;
    }
    if (sc.type === 'chute') {
      return `<svg viewBox="0 0 420 240">
        <text x="210" y="22" text-anchor="middle" class="ch-title">Chute Just Opened (${sc.m} kg Jumper)</text>
        <circle cx="210" cy="126" r="10" fill="var(--ink)"/>
        <line x1="210" y1="126" x2="210" y2="44" stroke="#0284c7" stroke-width="5"/>
        <polygon points="210,36 203,50 217,50" fill="#0284c7"/>
        <text x="225" y="68" fill="#0284c7" font-weight="800" font-size="15">${sub('F', 'drag')} = ${sc.Fdrag} N</text>
        <line x1="210" y1="126" x2="210" y2="188" stroke="#dc2626" stroke-width="5"/>
        <polygon points="210,198 203,184 217,184" fill="#dc2626"/>
        <text x="225" y="176" fill="#dc2626" font-weight="800" font-size="15">${sub('F', 'g')} = ${sc.Fg} N</text>
      </svg>`;
    }
    if (sc.type === 'scale') {
      return `<svg viewBox="0 0 420 240">
        <text x="210" y="22" text-anchor="middle" class="ch-title">Same Size, Different Mass</text>
        <circle cx="120" cy="115" r="34" fill="var(--blue-soft)" stroke="var(--blue)" stroke-width="2.5"/>
        <text x="120" y="112" text-anchor="middle" class="ch-title">Pod A</text>
        <text x="120" y="130" text-anchor="middle" class="ch-num">${sc.m1} kg</text>
        <text x="120" y="174" text-anchor="middle" class="ch-lab">${sub('v', 't')} = ${sc.v1} m/s</text>
        <circle cx="300" cy="115" r="34" fill="var(--amber-soft)" stroke="var(--amber)" stroke-width="2.5"/>
        <text x="300" y="112" text-anchor="middle" class="ch-title">Pod B</text>
        <text x="300" y="130" text-anchor="middle" class="ch-num">${sc.m2} kg</text>
        <text x="300" y="174" text-anchor="middle" class="ch-lab">${sub('v', 't')} = ? m/s</text>
      </svg>`;
    }
    // eq, pod, mars
    const subLabel = sc.type === 'mars' ? `Mars: g = ${sc.g} m/s²` : sc.type === 'pod' ? `k = ${sc.k} N/(m/s)²` : 'g = 10 m/s²';
    return `<svg viewBox="0 0 420 240">
      <text x="210" y="22" text-anchor="middle" class="ch-title">${sc.label ? `Falling ${sc.label}` : 'Falling Rescue Pod'}</text>
      <rect x="165" y="84" width="90" height="58" rx="10" fill="var(--blue-soft)" stroke="var(--blue)" stroke-width="2.5"/>
      <text x="210" y="110" text-anchor="middle" class="ch-title">${sc.m} kg</text>
      <text x="210" y="130" text-anchor="middle" class="ch-num">${subLabel}</text>
      <line x1="210" y1="84" x2="210" y2="42" stroke="#0284c7" stroke-width="4.5"/>
      <polygon points="210,34 204,46 216,46" fill="#0284c7"/>
      <text x="224" y="54" fill="#0284c7" font-weight="800" font-size="14">${sub('F', 'drag')}</text>
      <line x1="210" y1="142" x2="210" y2="184" stroke="#dc2626" stroke-width="4.5"/>
      <polygon points="210,192 204,180 216,180" fill="#dc2626"/>
      <text x="224" y="176" fill="#dc2626" font-weight="800" font-size="14">${sub('F', 'g')}</text>
    </svg>`;
  }

  window.TVGraphs = { renderMotionGraph, renderDataGraph, renderMasteryDiagram };
})();
