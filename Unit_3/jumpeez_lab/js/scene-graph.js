// Jumpeez Pop-Up Energy Lab — Interactive Graph A (Peak Height vs. Mass) and Graph B (PE_g & KE vs. Height).
(function () {
  const JL = window.JL;

  // Plot frame constants (600 x 360 viewBox)
  const BOX = { x0: 84, y0: 54, w: 468, h: 236 };

  function niceMax(val, minVal) {
    const v = Math.max(val || 0, minVal);
    const mag = Math.pow(10, Math.floor(Math.log10(v)));
    const norm = v / mag;
    const step = norm <= 1.2 ? 1.2 : norm <= 1.5 ? 1.5 : norm <= 2 ? 2 : norm <= 2.5 ? 2.5 : norm <= 3 ? 3 : norm <= 4 ? 4 : norm <= 5 ? 5 : norm <= 6 ? 6 : norm <= 8 ? 8 : 10;
    return Number((step * mag).toPrecision(2));
  }

  // Graph A: Peak Height h (m) vs. Total Mass m (kg)
  function heightMassGraph(opts = {}) {
    const trials = opts.trials || [];
    const plotted = opts.plotted !== undefined ? opts.plotted : trials.length;
    const showCurve = !!opts.showCurve;
    const eAvg = opts.eAvg || JL.avgEnergy(trials);
    const maxM = niceMax(Math.max(...trials.map(t => t.m_kg), 0.03) * 1.25, 0.04);
    const maxH = niceMax(Math.max(...trials.map(t => t.h_m), 1.0) * 1.2, 1.2);
    const px = m => BOX.x0 + (m / maxM) * BOX.w;
    const py = h => BOX.y0 + BOX.h - (h / maxH) * BOX.h;

    let grid = '';
    for (let i = 0; i <= 5; i++) {
      const gx = BOX.x0 + (i / 5) * BOX.w;
      const gy = BOX.y0 + (i / 5) * BOX.h;
      const mv = (i / 5) * maxM;
      const hv = maxH * (1 - i / 5);
      grid += `<line x1="${gx}" y1="${BOX.y0}" x2="${gx}" y2="${BOX.y0 + BOX.h}" class="g-grid"/>`;
      grid += `<line x1="${BOX.x0}" y1="${gy}" x2="${BOX.x0 + BOX.w}" y2="${gy}" class="g-grid"/>`;
      grid += `<text x="${gx}" y="${BOX.y0 + BOX.h + 22}" text-anchor="middle" class="svg-tick">${JL.fmt(mv, 3)}</text>`;
      grid += `<text x="${BOX.x0 - 10}" y="${gy + 5}" text-anchor="end" class="svg-tick">${JL.fmt(hv, 2)}</text>`;
    }

    let curve = '';
    if (showCurve && eAvg > 0) {
      const pts = [];
      for (let i = 1; i <= 60; i++) {
        const m = (i / 60) * maxM;
        const h = eAvg / (m * JL.G);
        if (h <= maxH && h >= 0) pts.push(`${px(m).toFixed(1)},${py(h).toFixed(1)}`);
      }
      if (pts.length > 2) curve = `<polyline points="${pts.join(' ')}" fill="none" stroke="#0f766e" stroke-width="3.5" stroke-linecap="round"/>`;
    }

    let dots = '';
    for (let i = 0; i < Math.min(plotted, trials.length); i++) {
      const t = trials[i];
      dots += `<circle cx="${px(t.m_kg)}" cy="${py(t.h_m)}" r="7" fill="#0f766e" stroke="#ffffff" stroke-width="2.5"/>`;
    }
    if (opts.ghost) {
      dots += `<circle cx="${px(opts.ghost.m)}" cy="${py(opts.ghost.h)}" r="8" fill="#f59e0b" stroke="#0f172a" stroke-width="2"/>`;
    }
    if (opts.testPt) {
      dots += `<circle cx="${px(opts.testPt.m)}" cy="${py(opts.testPt.h_pred)}" r="7.5" fill="#f59e0b" stroke="#0f172a" stroke-width="2"/>`;
      if (opts.testPt.h_actual) {
        dots += `<circle cx="${px(opts.testPt.m)}" cy="${py(opts.testPt.h_actual)}" r="7.5" fill="#7c3aed" stroke="#ffffff" stroke-width="2.5"/>`;
      }
    }

    const clickHint = opts.clickPrompt ? `<text x="${BOX.x0 + BOX.w / 2}" y="${BOX.y0 - 10}" text-anchor="middle" class="svg-accent-amber">${opts.clickPrompt}</text>` : '';

    return `<svg viewBox="0 0 600 360" class="scene-svg graph-svg" data-gtype="hm" data-maxm="${maxM}" data-maxh="${maxH}" role="img" aria-label="Graph A: Peak Jump Height versus Total Mass">
      <rect x="0" y="0" width="600" height="360" rx="14" class="svg-bg"/>
      <text x="318" y="28" text-anchor="middle" class="svg-title">Graph A: Peak Jump Height vs. Total Mass</text>
      ${clickHint}
      ${grid}
      ${curve}
      <line x1="${BOX.x0}" y1="${BOX.y0}" x2="${BOX.x0}" y2="${BOX.y0 + BOX.h}" class="g-axis"/>
      <line x1="${BOX.x0}" y1="${BOX.y0 + BOX.h}" x2="${BOX.x0 + BOX.w}" y2="${BOX.y0 + BOX.h}" class="g-axis"/>
      ${dots}
      <text x="${BOX.x0 + BOX.w / 2}" y="346" text-anchor="middle" class="svg-axis-label">Total Mass, m (kg)</text>
      <text x="24" y="${BOX.y0 + BOX.h / 2}" text-anchor="middle" transform="rotate(-90 24 ${BOX.y0 + BOX.h / 2})" class="svg-axis-label">Peak Height, h (m)</text>
    </svg>`;
  }

  // Graph B: Crossing X-Graph of PE_g & KE vs. Height h
  function energyCrossingGraph(opts = {}) {
    const E = opts.E || 0.12;
    const hMax = opts.hMax || 1.2;
    const showCross = !!opts.showCross;
    const queryH = opts.queryH !== undefined ? opts.queryH : null;
    const px = h => BOX.x0 + (h / hMax) * BOX.w;
    const py = e => BOX.y0 + BOX.h - (e / E) * BOX.h;

    let grid = '';
    for (let i = 0; i <= 4; i++) {
      const gx = BOX.x0 + (i / 4) * BOX.w;
      const gy = BOX.y0 + (i / 4) * BOX.h;
      const hv = (i / 4) * hMax;
      const ev = E * (1 - i / 4);
      grid += `<line x1="${gx}" y1="${BOX.y0}" x2="${gx}" y2="${BOX.y0 + BOX.h}" class="g-grid"/>`;
      grid += `<line x1="${BOX.x0}" y1="${gy}" x2="${BOX.x0 + BOX.w}" y2="${gy}" class="g-grid"/>`;
      grid += `<text x="${gx}" y="${BOX.y0 + BOX.h + 22}" text-anchor="middle" class="svg-tick">${JL.fmt(hv, 2)}</text>`;
      grid += `<text x="${BOX.x0 - 10}" y="${gy + 5}" text-anchor="end" class="svg-tick">${JL.fmt(ev, 3)}</text>`;
    }

    const qGuide = queryH !== null
      ? `<line x1="${px(queryH)}" y1="${BOX.y0 + BOX.h}" x2="${px(queryH)}" y2="${BOX.y0}" stroke="#d97706" stroke-width="2.2" stroke-dasharray="6 4"/>
         <circle cx="${px(queryH)}" cy="${py((queryH / hMax) * E)}" r="6.5" fill="#7c3aed" stroke="#ffffff" stroke-width="2"/>
         <circle cx="${px(queryH)}" cy="${py((1 - queryH / hMax) * E)}" r="6.5" fill="#0284c7" stroke="#ffffff" stroke-width="2"/>`
      : '';

    const crossDot = showCross
      ? `<circle cx="${px(hMax / 2)}" cy="${py(E / 2)}" r="9" fill="#0f172a" stroke="#ffffff" stroke-width="3"/>
         <rect x="${px(hMax / 2) - 82}" y="${py(E / 2) - 42}" width="164" height="26" rx="7" fill="#ffffff" stroke="#0f172a" stroke-width="1.5"/>
         <text x="${px(hMax / 2)}" y="${py(E / 2) - 24}" text-anchor="middle" class="svg-sub">PEg = KE = ${JL.fmt(E / 2, 3)} J</text>`
      : '';

    return `<svg viewBox="0 0 600 360" class="scene-svg graph-svg" data-gtype="ek" data-maxh="${hMax}" data-maxe="${E}" role="img" aria-label="Graph B: PEg and KE versus Height crossing graph">
      <rect x="0" y="0" width="600" height="360" rx="14" class="svg-bg"/>
      <text x="318" y="28" text-anchor="middle" class="svg-title">${opts.title || 'Graph B: PEg & KE vs. Height (Your Jumpee)'}</text>
      ${opts.clickPrompt ? `<text x="${BOX.x0 + BOX.w / 2}" y="${BOX.y0 - 10}" text-anchor="middle" class="svg-accent-amber">${opts.clickPrompt}</text>` : ''}
      ${grid}
      <!-- Total energy dashed line -->
      <line x1="${BOX.x0}" y1="${BOX.y0}" x2="${BOX.x0 + BOX.w}" y2="${BOX.y0}" stroke="#0f766e" stroke-width="2.5" stroke-dasharray="8 5"/>
      <!-- PEg line (rising) -->
      <line x1="${BOX.x0}" y1="${BOX.y0 + BOX.h}" x2="${BOX.x0 + BOX.w}" y2="${BOX.y0}" stroke="#7c3aed" stroke-width="4" stroke-linecap="round"/>
      <!-- KE line (falling) -->
      <line x1="${BOX.x0}" y1="${BOX.y0}" x2="${BOX.x0 + BOX.w}" y2="${BOX.y0 + BOX.h}" stroke="#0284c7" stroke-width="4" stroke-linecap="round"/>
      ${qGuide}
      ${crossDot}
      <line x1="${BOX.x0}" y1="${BOX.y0}" x2="${BOX.x0}" y2="${BOX.y0 + BOX.h}" class="g-axis"/>
      <line x1="${BOX.x0}" y1="${BOX.y0 + BOX.h}" x2="${BOX.x0 + BOX.w}" y2="${BOX.y0 + BOX.h}" class="g-axis"/>
      <!-- Legend tags -->
      <rect x="430" y="72" width="110" height="24" rx="6" fill="#f5f3ff" stroke="#7c3aed" stroke-width="1.5"/>
      <text x="485" y="89" text-anchor="middle" class="svg-accent-purple">PEg (rising)</text>
      <rect x="430" y="248" width="110" height="24" rx="6" fill="#e0f2fe" stroke="#0284c7" stroke-width="1.5"/>
      <text x="485" y="265" text-anchor="middle" class="svg-accent-cyan">KE (falling)</text>
      <text x="${BOX.x0 + BOX.w / 2}" y="346" text-anchor="middle" class="svg-axis-label">Height, h (m)</text>
      <text x="24" y="${BOX.y0 + BOX.h / 2}" text-anchor="middle" transform="rotate(-90 24 ${BOX.y0 + BOX.h / 2})" class="svg-axis-label">Energy (J)</text>
    </svg>`;
  }

  function mapClickToHM(pt, maxM, maxH) {
    return {
      m: ((pt.x - BOX.x0) / BOX.w) * maxM,
      h: ((BOX.y0 + BOX.h - pt.y) / BOX.h) * maxH
    };
  }

  function mapClickToEK(pt, hMax, E) {
    return {
      h: ((pt.x - BOX.x0) / BOX.w) * hMax,
      e: ((BOX.y0 + BOX.h - pt.y) / BOX.h) * E
    };
  }

  window.Scene = Object.assign(window.Scene || {}, {
    BOX, heightMassGraph, energyCrossingGraph, mapClickToHM, mapClickToEK
  });
})();
