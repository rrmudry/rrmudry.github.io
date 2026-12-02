// Potential Energy Practice — Interactive SVG Graphs (column drag/pick, line/parabola click, scatter click/plot, shape pick).
(function () {
  const PEP = window.PEP;
  const fmt = v => PEP.fmt(v);

  // Common plot geometry inside 640x420 viewBox
  const P = { L: 92, R: 604, T: 46, B: 356, W: 512, H: 310 };
  const pxX = (val, max) => P.L + (val / max) * P.W;
  const pxY = (val, max) => P.B - (val / max) * P.H;

  function gridAxes(xTitle, yTitle, xTicks, yTicks, xMax, yMax) {
    const lines = [];
    for (const xt of xTicks) {
      const x = pxX(xt, xMax);
      lines.push(`<line x1="${x}" y1="${P.T}" x2="${x}" y2="${P.B}" class="fl-grid-major"/>`);
      lines.push(`<text x="${x}" y="${P.B + 22}" text-anchor="middle" class="fl-tick-num">${fmt(xt)}</text>`);
    }
    for (const yt of yTicks) {
      const y = pxY(yt, yMax);
      lines.push(`<line x1="${P.L}" y1="${y}" x2="${P.R}" y2="${y}" class="fl-grid-major"/>`);
      lines.push(`<text x="${P.L - 10}" y="${y + 5}" text-anchor="end" class="fl-tick-num">${fmt(yt)}</text>`);
    }
    return `
      <rect x="${P.L}" y="${P.T}" width="${P.W}" height="${P.H}" class="fl-plot"/>
      ${lines.join('')}
      <line x1="${P.L}" y1="${P.T}" x2="${P.L}" y2="${P.B}" class="fl-axis"/>
      <line x1="${P.L}" y1="${P.B}" x2="${P.R}" y2="${P.B}" class="fl-axis"/>
      <text x="${(P.L + P.R) / 2}" y="405" text-anchor="middle" class="fl-axis-label">${xTitle}</text>
      <text x="26" y="${(P.T + P.B) / 2}" text-anchor="middle" transform="rotate(-90 26 ${(P.T + P.B) / 2})" class="fl-axis-label">${yTitle}</text>
    `;
  }

  function makeTicks(max, step) {
    const out = [];
    const n = Math.round(max / step);
    for (let i = 0; i <= n; i++) out.push(Math.round(i * step * 1000) / 1000);
    return out;
  }

  // 1. Interactive Column Drag Chart (Part 1 e_bar_g / e_bar_s, Part 3 s_bar_scale, Part 4 m_transfer_bar, Quiz)
  function barDragSVG(opts) {
    const {
      title, yMax, yStep, valA, labelA, labelB, userVal, targetVal, solved,
      cls = 'gr-bar-s', unit = 'J', yLabel = 'Energy (J)', aNote = ''
    } = opts;
    const yTicks = makeTicks(yMax, yStep);
    const barW = 106;
    const xA = 205, xB = 420;
    const yA = pxY(valA, yMax);
    const yB = pxY(userVal, yMax);
    const yTarget = pxY(targetVal, yMax);

    const targetGhost = solved
      ? `<line x1="${xB - 14}" y1="${yTarget}" x2="${xB + barW + 14}" y2="${yTarget}" class="gr-target-line"/>`
      : '';

    const aBadge = aNote ? `<text x="${xA + barW / 2}" y="${P.B + 42}" text-anchor="middle" class="sv-small fl-dim">${aNote}</text>` : '';

    return window.Scene.wrapSVG(title, `
      <text x="348" y="28" text-anchor="middle" class="sv-text fl-title">${title}</text>
      <rect x="${P.L}" y="${P.T}" width="${P.W}" height="${P.H}" class="fl-plot"/>
      ${yTicks.map(yt => {
        const y = pxY(yt, yMax);
        return `<line x1="${P.L}" y1="${y}" x2="${P.R}" y2="${y}" class="fl-grid-major"/>
                <text x="${P.L - 10}" y="${y + 5}" text-anchor="end" class="fl-tick-num">${fmt(yt)}</text>`;
      }).join('')}
      <line x1="${P.L}" y1="${P.T}" x2="${P.L}" y2="${P.B}" class="fl-axis"/>
      <line x1="${P.L}" y1="${P.B}" x2="${P.R}" y2="${P.B}" class="fl-axis"/>
      <text x="26" y="${(P.T + P.B) / 2}" text-anchor="middle" transform="rotate(-90 26 ${(P.T + P.B) / 2})" class="fl-axis-label">${yLabel}</text>

      <!-- Bar A (reference) -->
      <rect x="${xA}" y="${yA}" width="${barW}" height="${Math.max(2, P.B - yA)}" rx="6" class="${opts.clsA || cls}"/>
      <text x="${xA + barW / 2}" y="${Math.max(P.T + 18, yA - 10)}" text-anchor="middle" class="sv-text">${fmt(valA)} ${unit}</text>
      <text x="${xA + barW / 2}" y="${P.B + 22}" text-anchor="middle" class="sv-text sv-small">${labelA}</text>
      ${aBadge}

      <!-- Bar B (draggable) -->
      <rect x="${xB}" y="${yB}" width="${barW}" height="${Math.max(4, P.B - yB)}" rx="6" class="${cls} ${solved ? 'gr-bar-ok' : ''}" id="dragBarRect"/>
      <text x="${xB + barW / 2}" y="${Math.max(P.T + 18, yB - 24)}" text-anchor="middle" class="sv-text">${fmt(userVal)} ${unit}</text>
      <text x="${xB + barW / 2}" y="${P.B + 22}" text-anchor="middle" class="sv-text sv-small">${labelB}</text>
      ${targetGhost}
      ${solved ? '' : `
      <g class="gr-handle" id="dragHandle" role="slider" tabindex="0" aria-label="Drag height of ${labelB}" aria-valuemin="0" aria-valuemax="${yMax}" aria-valuenow="${userVal}" data-ymin="${P.T}" data-ymax="${P.B}" data-valmax="${yMax}">
        <rect x="${xB - 10}" y="${yB - 14}" width="${barW + 20}" height="24" rx="12" class="gr-handle-pill"/>
        <line x1="${xB + 24}" y1="${yB - 5}" x2="${xB + barW - 24}" y2="${yB - 5}" class="gr-handle-grip"/>
        <line x1="${xB + 24}" y1="${yB + 1}" x2="${xB + barW - 24}" y2="${yB + 1}" class="gr-handle-grip"/>
      </g>`}
    `);
  }

  // 2. Interactive Column Pick Chart (Part 2 g_bar_compare or Part 4 m_bar_both dual PEg + PEs columns)
  function barPickSVG(opts) {
    const { title, cols, picked, done, badChoice, dual = false, yMax = 250, yStep = 50 } = opts;
    const yTicks = makeTicks(yMax, yStep);
    const groupW = 104, gap = 22, startX = P.L + 22;
    return window.Scene.wrapSVG(title, `
      <text x="348" y="28" text-anchor="middle" class="sv-text fl-title">${title}</text>
      <rect x="${P.L}" y="${P.T}" width="${P.W}" height="${P.H}" class="fl-plot"/>
      ${yTicks.map(yt => {
        const y = pxY(yt, yMax);
        return `<line x1="${P.L}" y1="${y}" x2="${P.R}" y2="${y}" class="fl-grid-major"/>
                <text x="${P.L - 10}" y="${y + 5}" text-anchor="end" class="fl-tick-num">${fmt(yt)}</text>`;
      }).join('')}
      <line x1="${P.L}" y1="${P.T}" x2="${P.L}" y2="${P.B}" class="fl-axis"/>
      <line x1="${P.L}" y1="${P.B}" x2="${P.R}" y2="${P.B}" class="fl-axis"/>
      <text x="26" y="${(P.T + P.B) / 2}" text-anchor="middle" transform="rotate(-90 26 ${(P.T + P.B) / 2})" class="fl-axis-label">Energy (J)</text>

      ${cols.map((c, idx) => {
        const gx = startX + idx * (groupW + gap);
        const isPicked = picked === c.label;
        const clsState = done && isPicked ? 'gr-bar-ok' : badChoice === c.label ? 'gr-bar-bad' : isPicked ? 'gr-bar-picked' : '';
        if (dual) {
          const w = 36;
          const yG = pxY(c.gVal, yMax), yS = pxY(c.sVal, yMax);
          return `<g class="gr-bar-click ${clsState}" data-pick-col="${c.label}" role="button" tabindex="0" aria-label="Column ${c.label}: PEg ${c.gVal} J, PEs ${c.sVal} J">
            <rect x="${gx}" y="${P.T + 8}" width="${groupW}" height="${P.H - 12}" rx="8" fill="transparent" class="gr-col-box"/>
            <rect x="${gx + 12}" y="${yG}" width="${w}" height="${Math.max(4, P.B - yG)}" rx="4" class="gr-bar-g"/>
            <rect x="${gx + 54}" y="${yS}" width="${w}" height="${Math.max(4, P.B - yS)}" rx="4" class="gr-bar-s"/>
            <text x="${gx + 30}" y="${yG - 6}" text-anchor="middle" class="sv-small hl-g-text">${c.gVal}</text>
            <text x="${gx + 72}" y="${yS - 6}" text-anchor="middle" class="sv-small hl-s-text">${c.sVal}</text>
            <text x="${gx + groupW / 2}" y="${P.B + 22}" text-anchor="middle" class="sv-text">${c.label}</text>
          </g>`;
        }
        const y = pxY(c.pe, yMax);
        return `<g class="gr-bar-click ${clsState}" data-pick-col="${c.label}" role="button" tabindex="0" aria-label="Bar ${c.label}: mass ${c.m} kg, height ${c.h} m">
          <rect x="${gx + 12}" y="${y}" width="80" height="${Math.max(6, P.B - y)}" rx="6" class="gr-bar-g gr-col-box"/>
          <text x="${gx + groupW / 2}" y="${Math.max(P.T + 18, y - 8)}" text-anchor="middle" class="sv-small">${c.m} kg, ${c.h} m</text>
          <text x="${gx + groupW / 2}" y="${P.B + 22}" text-anchor="middle" class="sv-text">${c.label}</text>
        </g>`;
      }).join('')}
      ${dual ? `<g transform="translate(360,52)">
        <rect x="0" y="0" width="232" height="28" rx="6" class="sv-plate"/>
        <rect x="10" y="7" width="14" height="14" rx="3" class="gr-bar-g"/>
        <text x="30" y="19" class="sv-small">PE_g</text>
        <rect x="105" y="7" width="14" height="14" rx="3" class="gr-bar-s"/>
        <text x="125" y="19" class="sv-small">PE_s</text>
      </g>` : ''}
    `);
  }

  // 3. Interactive Line / Parabola / Triangle-Area / Compare Curves SVG Graph
  function lineGraphSVG(opts) {
    const {
      title, xTitle, yTitle, xMax, xStep, yMax, yStep,
      points = [], curves = null, clickedPts = [], mode = 'read',
      lineCls = 'fl-fit-g', dotCls = 'gr-dot-g'
    } = opts;
    const xTicks = makeTicks(xMax, xStep);
    const yTicks = makeTicks(yMax, yStep);
    const base = gridAxes(xTitle, yTitle, xTicks, yTicks, xMax, yMax);

    let curvesSvg = '';
    if (curves && curves.length) {
      curvesSvg = curves.map(c => {
        const dStr = c.pts.map((pt, i) => `${i === 0 ? 'M' : 'L'} ${pxX(pt.x, xMax).toFixed(1)} ${pxY(pt.y, yMax).toFixed(1)}`).join(' ');
        const hits = c.pts.filter(pt => pt.x > 0).map((pt, idx) => {
          const cx = pxX(pt.x, xMax), cy = pxY(pt.y, yMax);
          const picked = clickedPts.some(p => p.curve === c.id && PEP.near(p.x, pt.x, 0.01, 0.001));
          return `<g class="gr-dot-hit" data-graph-pt="${c.id}:${idx}" data-gx="${pt.x}" data-gy="${pt.y}" data-curve="${c.id}" role="button" tabindex="0" aria-label="Spring ${c.id} at x=${fmt(pt.x)}, y=${fmt(pt.y)}">
            <circle cx="${cx}" cy="${cy}" r="18" fill="transparent"/>
            <circle cx="${cx}" cy="${cy}" r="${picked ? 9 : 6}" class="${picked ? 'gr-dot-picked' : (c.dotCls || 'gr-dot')}"/>
          </g>`;
        }).join('');
        const last = c.pts[c.pts.length - 1];
        const tag = `<text x="${pxX(last.x, xMax) - 8}" y="${Math.max(P.T + 18, pxY(last.y, yMax) - 10)}" text-anchor="end" class="sv-text sv-small ${c.labelCls || ''}">${c.label}</text>`;
        return `<path d="${dStr}" class="${c.cls}"/>${tag}${hits}`;
      }).join('');
    } else {
      const pathPts = points.map((pt, i) => `${i === 0 ? 'M' : 'L'} ${pxX(pt.x, xMax).toFixed(1)} ${pxY(pt.y, yMax).toFixed(1)}`).join(' ');
      let extra = '';
      if (mode === 'fx_area' && clickedPts.length === 1) {
        const p = clickedPts[0];
        const cx = pxX(p.x, xMax), cy = pxY(p.y, yMax);
        extra = `<polygon points="${P.L},${P.B} ${cx},${P.B} ${cx},${cy}" class="hl-area"/>
                 <text x="${(P.L + cx) / 2 + 16}" y="${(P.B + cy) / 2 + 12}" text-anchor="middle" class="sv-text sv-small hl-s-text">Area = ½ × ${fmt(p.x)} × ${fmt(p.y)}</text>`;
      } else if ((mode === 'read' || mode === 'curve_read') && clickedPts.length === 1) {
        const p = clickedPts[0];
        const cx = pxX(p.x, xMax), cy = pxY(p.y, yMax);
        extra = `<line x1="${cx}" y1="${P.B}" x2="${cx}" y2="${cy}" class="fl-guide"/>
                 <line x1="${P.L}" y1="${cy}" x2="${cx}" y2="${cy}" class="fl-guide"/>`;
      } else if (mode === 'slope' && clickedPts.length === 2) {
        const [a, b] = clickedPts[0].x <= clickedPts[1].x ? clickedPts : [clickedPts[1], clickedPts[0]];
        const x1 = pxX(a.x, xMax), y1 = pxY(a.y, yMax);
        const x2 = pxX(b.x, xMax), y2 = pxY(b.y, yMax);
        extra = `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y1}" class="hl-slope-run"/>
                 <line x1="${x2}" y1="${y1}" x2="${x2}" y2="${y2}" class="hl-slope-rise"/>
                 <text x="${(x1 + x2) / 2}" y="${y1 + 20}" text-anchor="middle" class="sv-small hl-h-text">Run = ${fmt(b.x - a.x)}</text>
                 <text x="${x2 - 8}" y="${(y1 + y2) / 2}" text-anchor="end" class="sv-small hl-g-text">Rise = ${fmt(b.y - a.y)}</text>`;
      }

      const dots = points.map((pt, idx) => {
        const cx = pxX(pt.x, xMax), cy = pxY(pt.y, yMax);
        const picked = clickedPts.some(p => PEP.near(p.x, pt.x, 0.01, 0.001));
        return `<g class="gr-dot-hit" data-graph-pt="${idx}" data-gx="${pt.x}" data-gy="${pt.y}" role="button" tabindex="0" aria-label="Point (${fmt(pt.x)}, ${fmt(pt.y)})">
          <circle cx="${cx}" cy="${cy}" r="18" fill="transparent"/>
          <circle cx="${cx}" cy="${cy}" r="${picked ? 9 : 6}" class="${picked ? 'gr-dot-picked' : dotCls}"/>
        </g>`;
      }).join('');

      curvesSvg = `${extra}<path d="${pathPts}" class="${lineCls}"/>${dots}`;
    }

    return window.Scene.wrapSVG(title, `
      <text x="348" y="28" text-anchor="middle" class="sv-text fl-title">${title}</text>
      ${base}
      ${curvesSvg}
    `);
  }

  // 4. Interactive Scatterplot (pick-a-dot OR click-grid-to-plot)
  function scatterSVG(opts) {
    const {
      title, xTitle, yTitle, xMax, xStep, yMax, yStep,
      dots = [], pickedLabel = null, badLabel = null, done = false,
      plotMode = false, placedPt = null, targetX = null, targetY = null
    } = opts;
    const xTicks = makeTicks(xMax, xStep);
    const yTicks = makeTicks(yMax, yStep);
    const base = gridAxes(xTitle, yTitle, xTicks, yTicks, xMax, yMax);

    let plotTargets = '';
    if (plotMode) {
      // Snap clickable targets across the grid intersections (zero hidden auto-fill)
      const cols = [];
      for (const xt of xTicks) {
        if (xt <= 0) continue;
        for (const yt of yTicks) {
          if (yt <= 0) continue;
          const cx = pxX(xt, xMax), cy = pxY(yt, yMax);
          cols.push(`<circle cx="${cx}" cy="${cy}" r="16" fill="transparent" class="gr-grid-hit" data-plot-x="${xt}" data-plot-y="${yt}" role="button" tabindex="0" aria-label="Plot at (${fmt(xt)}, ${fmt(yt)})"/>`);
        }
      }
      const placed = placedPt
        ? `<line x1="${pxX(placedPt.x, xMax)}" y1="${P.B}" x2="${pxX(placedPt.x, xMax)}" y2="${pxY(placedPt.y, yMax)}" class="fl-guide"/>
           <line x1="${P.L}" y1="${pxY(placedPt.y, yMax)}" x2="${pxX(placedPt.x, xMax)}" y2="${pxY(placedPt.y, yMax)}" class="fl-guide"/>
           <circle cx="${pxX(placedPt.x, xMax)}" cy="${pxY(placedPt.y, yMax)}" r="9" class="${done ? 'gr-dot-ok' : 'gr-dot-picked'}"/>`
        : '';
      const ghost = done && targetX !== null
        ? `<circle cx="${pxX(targetX, xMax)}" cy="${pxY(targetY, yMax)}" r="12" fill="none" stroke="var(--good)" stroke-width="2.5"/>`
        : '';
      plotTargets = `${cols.join('')}${ghost}${placed}`;
    }

    const dotEls = dots.map(d => {
      const cx = pxX(d.x, xMax), cy = pxY(d.y, yMax);
      const isPicked = pickedLabel === d.label;
      const cls = done && isPicked ? 'gr-dot-ok' : badLabel === d.label ? 'gr-dot-bad' : isPicked ? 'gr-dot-picked' : (d.cls || 'gr-dot-s');
      if (d.clickable) {
        return `<g class="gr-dot-hit" data-pick-dot="${d.label}" role="button" tabindex="0" aria-label="Spring ${d.label} at (${fmt(d.x)}, ${fmt(d.y)})">
          <circle cx="${cx}" cy="${cy}" r="20" fill="transparent"/>
          <circle cx="${cx}" cy="${cy}" r="${isPicked ? 11 : 8}" class="${cls}"/>
          <text x="${cx + 12}" y="${cy - 8}" class="sv-text">${d.label}</text>
        </g>`;
      }
      return `<circle cx="${cx}" cy="${cy}" r="7" class="${d.cls || 'gr-dot-g'}"/>`;
    }).join('');

    return window.Scene.wrapSVG(title, `
      <text x="348" y="28" text-anchor="middle" class="sv-text fl-title">${title}</text>
      ${base}
      ${dots.some(d => d.line) ? dots.filter(d => d.line).map(d =>
        `<line x1="${P.L}" y1="${P.B}" x2="${pxX(d.x, xMax)}" y2="${pxY(d.y, yMax)}" stroke="var(--grid)" stroke-width="2" stroke-dasharray="5 4"/>`).join('') : ''}
      ${plotTargets}
      ${dotEls}
    `);
  }

  // 5. Interactive Mini-Graph Shape Picker inside #stage
  function shapePickSVG(sc, picked, done, badChoice) {
    const w = 178, h = 210, gap = 22, sx = 40, sy = 115;
    const miniCurve = (kind, gx, gy) => {
      const ax = gx + 32, ay = gy + 150, bx = gx + 156, topY = gy + 34;
      const shapePath = kind === 'line'
        ? `M ${ax} ${ay} L ${bx} ${topY}`
        : kind === 'curve'
          ? `M ${ax} ${ay} Q ${(ax + bx) / 2} ${ay - 12} ${bx} ${topY}`
          : `M ${ax} ${(ay + topY) / 2} L ${bx} ${(ay + topY) / 2}`;
      const cls = 'fl-fit-g';
      return `
        <line x1="${ax}" y1="${topY}" x2="${ax}" y2="${ay}" class="fl-axis"/>
        <line x1="${ax}" y1="${ay}" x2="${bx}" y2="${ay}" class="fl-axis"/>
        <path d="${shapePath}" class="${cls}"/>`;
    };
    return window.Scene.wrapSVG('Match graph shape', `
      <text x="320" y="42" text-anchor="middle" class="sv-text fl-title">${sc.title}</text>
      <text x="320" y="72" text-anchor="middle" class="sv-text sv-small fl-dim">Tap the matching graph shape</text>
      ${sc.cards.map((c, idx) => {
        const gx = sx + idx * (w + gap);
        const cls = done && c.id === sc.targetId ? 'gr-shape-right' : badChoice === c.id ? 'gr-shape-wrong' : picked === c.id ? 'gr-shape-picked' : '';
        return `<g class="gr-shape-card ${cls}" data-pick-shape="${c.id}" role="button" tabindex="0" aria-label="${c.caption}">
          <rect x="${gx}" y="${sy}" width="${w}" height="${h}" rx="12" class="gr-shape-frame"/>
          ${miniCurve(c.kind, gx, sy)}
          <text x="${gx + w / 2}" y="${sy + h - 18}" text-anchor="middle" class="sv-text sv-small">${c.caption}</text>
        </g>`;
      }).join('')}
    `);
  }

  window.SceneGraphs = { barDragSVG, barPickSVG, lineGraphSVG, scatterSVG, shapePickSVG };
})();
