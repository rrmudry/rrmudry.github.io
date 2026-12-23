// Jumpeez Pop-Up Energy Lab — Interactive Trendline Graph (Peak Height h vs. Total Mass m) with Mystery Height Guide.
(function () {
  const JL = window.JL;

  // Plot frame constants (600 x 360 viewBox)
  const BOX = { x0: 84, y0: 54, w: 468, h: 236 };

  function niceAxis(rawMax, minMax, steps) {
    const target = Math.max(rawMax || 0, minMax);
    for (const s of steps) {
      const count = Math.ceil(target / s.major);
      if (count >= 3 && count <= 6) {
        return { max: Number((count * s.major).toPrecision(4)), major: s.major, count, minorPer: s.minorPer };
      }
    }
    const last = steps[steps.length - 1];
    const count = Math.max(4, Math.ceil(target / last.major));
    return { max: Number((count * last.major).toPrecision(4)), major: last.major, count, minorPer: last.minorPer };
  }

  // Graph A: Peak Height h (m) vs. Total Mass m (g)
  function heightMassGraph(opts = {}) {
    const trials = opts.trials || [];
    const plotted = opts.plotted !== undefined ? opts.plotted : trials.length;
    const showCurve = !!opts.showCurve;
    const eAvg = opts.eAvg || JL.avgEnergy(trials);
    const guide = opts.mysteryGuide || null; // { label, h_m, showMass, color }
    const guideMG = guide && guide.h_m > 0 && eAvg > 0 ? JL.predictTotalMassG(eAvg, guide.h_m) : 0;
    const massG = t => (t && t.m_g !== undefined && t.m_g !== null ? Number(t.m_g) : Number((t && t.m_kg) || 0) * 1000);

    const xAx = niceAxis(Math.max(...trials.map(massG), guideMG || 0, 30) * 1.18, 40, [
      { major: 5,   minorPer: 5 },
      { major: 10,  minorPer: 5 },
      { major: 20,  minorPer: 4 },
      { major: 50,  minorPer: 5 },
      { major: 100, minorPer: 5 }
    ]);
    const yAx = niceAxis(Math.max(...trials.map(t => t.h_m), guide ? guide.h_m : 0, 1.0) * 1.15, 1.2, [
      { major: 0.25, minorPer: 5 },
      { major: 0.5,  minorPer: 5 },
      { major: 1.0,  minorPer: 5 }
    ]);
    const maxMG = xAx.max;
    const maxH = yAx.max;
    const px = mg => BOX.x0 + (mg / maxMG) * BOX.w;
    const py = h => BOX.y0 + BOX.h - (h / maxH) * BOX.h;

    let minorGrid = '', majorGrid = '', ticks = '';
    const xTotalMinor = xAx.count * xAx.minorPer;
    for (let i = 0; i <= xTotalMinor; i++) {
      const gx = BOX.x0 + (i / xTotalMinor) * BOX.w;
      const isMajor = i % xAx.minorPer === 0;
      if (isMajor) {
        const mv = (i / xTotalMinor) * maxMG;
        majorGrid += `<line x1="${gx}" y1="${BOX.y0}" x2="${gx}" y2="${BOX.y0 + BOX.h}" class="g-grid"/>`;
        ticks += `<line x1="${gx}" y1="${BOX.y0 + BOX.h}" x2="${gx}" y2="${BOX.y0 + BOX.h + 7}" class="g-tick-major"/>`;
        ticks += `<text x="${gx}" y="${BOX.y0 + BOX.h + 23}" text-anchor="middle" class="svg-tick">${JL.fmt(mv, 0)}</text>`;
      } else {
        minorGrid += `<line x1="${gx}" y1="${BOX.y0}" x2="${gx}" y2="${BOX.y0 + BOX.h}" class="g-grid-minor"/>`;
        ticks += `<line x1="${gx}" y1="${BOX.y0 + BOX.h}" x2="${gx}" y2="${BOX.y0 + BOX.h + 4}" class="g-tick-minor"/>`;
      }
    }

    const yTotalMinor = yAx.count * yAx.minorPer;
    for (let i = 0; i <= yTotalMinor; i++) {
      const gy = BOX.y0 + BOX.h - (i / yTotalMinor) * BOX.h;
      const isMajor = i % yAx.minorPer === 0;
      if (isMajor) {
        const hv = (i / yTotalMinor) * maxH;
        majorGrid += `<line x1="${BOX.x0}" y1="${gy}" x2="${BOX.x0 + BOX.w}" y2="${gy}" class="g-grid"/>`;
        ticks += `<line x1="${BOX.x0 - 7}" y1="${gy}" x2="${BOX.x0}" y2="${gy}" class="g-tick-major"/>`;
        ticks += `<text x="${BOX.x0 - 11}" y="${gy + 5}" text-anchor="end" class="svg-tick">${JL.fmt(hv, 2)}</text>`;
      } else {
        minorGrid += `<line x1="${BOX.x0}" y1="${gy}" x2="${BOX.x0 + BOX.w}" y2="${gy}" class="g-grid-minor"/>`;
        ticks += `<line x1="${BOX.x0 - 4}" y1="${gy}" x2="${BOX.x0}" y2="${gy}" class="g-tick-minor"/>`;
      }
    }
    const grid = minorGrid + majorGrid + ticks;

    let curve = '';
    if (showCurve && eAvg > 0) {
      const pts = [];
      for (let i = 1; i <= 80; i++) {
        const mg = (i / 80) * maxMG;
        const h = eAvg / ((mg / 1000) * JL.G);
        if (h <= maxH && h >= 0) pts.push(`${px(mg).toFixed(1)},${py(h).toFixed(1)}`);
      }
      if (pts.length > 2) curve = `<polyline points="${pts.join(' ')}" fill="none" stroke="#0f766e" stroke-width="3.5" stroke-linecap="round"/>`;
    }

    let dots = '';
    for (let i = 0; i < Math.min(plotted, trials.length); i++) {
      const t = trials[i];
      dots += `<circle cx="${px(massG(t))}" cy="${py(t.h_m)}" r="7" fill="${t.color || '#0f766e'}" ${t.faint ? 'opacity="0.3"' : ''} stroke="#ffffff" stroke-width="2.5"/>`;
    }

    let guideHtml = '';
    if (guide && guide.h_m > 0) {
      const col = guide.color || '#d97706';
      const gy = py(guide.h_m);
      const gx = guideMG > 0 ? px(guideMG) : px(maxMG * 0.5);
      const badgeTxt = `${guide.label || 'Mystery'}: h = ${JL.fmt(guide.h_m, 2)} m`;
      const pillW = Math.max(148, Math.min(250, Math.ceil(badgeTxt.length * 7.4) + 22));
      const pillY = (gy + 32 < BOX.y0 + BOX.h) ? gy + 6 : gy - 28;
      guideHtml += `<line x1="${BOX.x0}" y1="${gy}" x2="${Math.min(BOX.x0 + BOX.w, gx)}" y2="${gy}" stroke="${col}" stroke-width="2.6" stroke-dasharray="7 4"/>`;
      guideHtml += `<rect x="${BOX.x0 + 8}" y="${pillY}" width="${pillW}" height="22" rx="6" fill="#fffbeb" stroke="${col}" stroke-width="1.6"/>`;
      guideHtml += `<text x="${BOX.x0 + 8 + pillW / 2}" y="${pillY + 15}" text-anchor="middle" font-size="12" font-weight="800" fill="${col}">${badgeTxt}</text>`;
      if (guideMG > 0 && guideMG <= maxMG) {
        guideHtml += `<line x1="${gx}" y1="${gy}" x2="${gx}" y2="${BOX.y0 + BOX.h}" stroke="${col}" stroke-width="2.4" stroke-dasharray="6 4"/>`;
        guideHtml += `<circle cx="${gx}" cy="${gy}" r="8" fill="${col}" stroke="#ffffff" stroke-width="2.5"/>`;
        if (guide.showMass) {
          const mGrams = JL.fmt(guideMG, 1);
          const bx = Math.min(BOX.x0 + BOX.w - 130, Math.max(BOX.x0 + 6, gx - 62));
          guideHtml += `<rect x="${bx}" y="${BOX.y0 + BOX.h - 30}" width="124" height="22" rx="6" fill="#ffffff" stroke="${col}" stroke-width="1.8"/>`;
          guideHtml += `<text x="${bx + 62}" y="${BOX.y0 + BOX.h - 15}" text-anchor="middle" font-size="12" font-weight="800" fill="${col}">Total ≈ ${mGrams} g</text>`;
        }
      }
    }

    const clickHint = opts.clickPrompt ? `<text x="${BOX.x0 + BOX.w / 2}" y="${BOX.y0 - 10}" text-anchor="middle" class="svg-accent-amber">${opts.clickPrompt}</text>` : '';

    return `<svg viewBox="0 0 600 360" class="scene-svg graph-svg" data-gtype="hm" data-maxm="${maxMG}" data-maxh="${maxH}" role="img" aria-label="Trendline Graph: Peak Jump Height versus Total Mass">
      <rect x="0" y="0" width="600" height="360" rx="14" class="svg-bg"/>
      <text x="318" y="28" text-anchor="middle" class="svg-title">${opts.title || 'Trendline Graph: Peak Jump Height vs. Total Mass'}</text>
      ${clickHint}
      ${grid}
      ${curve}
      <line x1="${BOX.x0}" y1="${BOX.y0}" x2="${BOX.x0}" y2="${BOX.y0 + BOX.h}" class="g-axis"/>
      <line x1="${BOX.x0}" y1="${BOX.y0 + BOX.h}" x2="${BOX.x0 + BOX.w}" y2="${BOX.y0 + BOX.h}" class="g-axis"/>
      ${dots}
      ${guideHtml}
      <g id="hoverHud" style="display:none;pointer-events:none;">
        <line id="hLineX" x1="${BOX.x0}" y1="${BOX.y0}" x2="${BOX.x0}" y2="${BOX.y0 + BOX.h}" stroke="#0284c7" stroke-width="1.3" stroke-dasharray="4 3" opacity="0.75"/>
        <line id="hLineY" x1="${BOX.x0}" y1="${BOX.y0}" x2="${BOX.x0 + BOX.w}" y2="${BOX.y0}" stroke="#0284c7" stroke-width="1.3" stroke-dasharray="4 3" opacity="0.75"/>
        <circle id="hDot" cx="0" cy="0" r="4" fill="#0284c7" stroke="#ffffff" stroke-width="1.5"/>
        <rect id="hBadgeRect" x="0" y="0" width="166" height="24" rx="6" fill="#0f172a" fill-opacity="0.92" stroke="#38bdf8" stroke-width="1.2"/>
        <text id="hBadgeText" x="0" y="0" text-anchor="middle" font-family="Outfit, system-ui, sans-serif" font-size="12" font-weight="800" fill="#ffffff"></text>
      </g>
      <text x="${BOX.x0 + BOX.w / 2}" y="346" text-anchor="middle" class="svg-axis-label">Total Mass, m (g)</text>
      <text x="24" y="${BOX.y0 + BOX.h / 2}" text-anchor="middle" transform="rotate(-90 24 ${BOX.y0 + BOX.h / 2})" class="svg-axis-label">Max Jump Height, h (m)</text>
    </svg>`;
  }

  function mapClickToHM(pt, maxM, maxH) {
    return {
      m: ((pt.x - BOX.x0) / BOX.w) * maxM,
      h: ((BOX.y0 + BOX.h - pt.y) / BOX.h) * maxH
    };
  }

  function bindGraphHover(svg) {
    if (!svg || svg.dataset.gtype !== 'hm' || !svg.createSVGPoint) return;
    const hud = svg.querySelector('#hoverHud');
    const lx = svg.querySelector('#hLineX');
    const ly = svg.querySelector('#hLineY');
    const dot = svg.querySelector('#hDot');
    const rect = svg.querySelector('#hBadgeRect');
    const txt = svg.querySelector('#hBadgeText');
    if (!hud || !lx || !ly || !dot || !rect || !txt) return;

    const maxM = Number(svg.dataset.maxm);
    const maxH = Number(svg.dataset.maxh);

    svg.addEventListener('pointermove', e => {
      const ctm = svg.getScreenCTM();
      if (!ctm) return;
      const pt = svg.createSVGPoint();
      pt.x = e.clientX; pt.y = e.clientY;
      const p = pt.matrixTransform(ctm.inverse());
      if (p.x < BOX.x0 || p.x > BOX.x0 + BOX.w || p.y < BOX.y0 || p.y > BOX.y0 + BOX.h) {
        hud.style.display = 'none';
        return;
      }
      const { m, h } = mapClickToHM(p, maxM, maxH);
      hud.style.display = '';
      lx.setAttribute('x1', p.x); lx.setAttribute('x2', p.x);
      ly.setAttribute('y1', p.y); ly.setAttribute('y2', p.y);
      dot.setAttribute('cx', p.x); dot.setAttribute('cy', p.y);

      const label = `m = ${JL.fmt(Math.max(0, m), 1)} g,  h = ${JL.fmt(Math.max(0, h), 2)} m`;
      txt.textContent = label;
      const bw = 166, bh = 24;
      let bx = p.x + 12;
      if (bx + bw > BOX.x0 + BOX.w - 4) bx = p.x - bw - 12;
      let by = p.y - bh - 10;
      if (by < BOX.y0 + 4) by = p.y + 12;
      rect.setAttribute('x', bx); rect.setAttribute('y', by);
      txt.setAttribute('x', bx + bw / 2); txt.setAttribute('y', by + 16);
    });

    svg.addEventListener('pointerleave', () => { hud.style.display = 'none'; });
  }

  window.Scene = Object.assign(window.Scene || {}, {
    BOX, heightMassGraph, mapClickToHM, bindGraphHover
  });
})();
