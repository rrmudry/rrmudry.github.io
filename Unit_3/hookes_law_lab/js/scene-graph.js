// Rubber Band Stretch Lab — Force vs. Stretch SVG graph renderer.
// Supports 1-band (cyan), 2-band parallel (purple), series (emerald), shaded triangle area, Rise/Run slope triangle, and readX guide.
(function () {
  const K = window.SceneKit, HL = window.HL || window.HLcore;
  const { W, H, fmt, text, plate, frame } = K;

  function drawLine(spec, line, cls) {
    const b = spec.box, px = (x, y) => HL.toPx(spec, x, y);
    const b0 = Array.isArray(line) ? 0 : (line.intercept || 0);
    const [p, q] = Array.isArray(line) ? line : [{ x: 0, y: b0 }, { x: 1, y: b0 + line.slope }];
    const m = (q.y - p.y) / (q.x - p.x), y0 = p.y - m * p.x;
    const xa = Math.max(0, m > 0 && y0 < 0 ? -y0 / m : 0);
    const xb = Math.min(spec.x.max, m > 0 ? (spec.y.max - y0) / m : spec.x.max);
    const A = px(xa, y0 + m * xa), B = px(xb, y0 + m * xb);
    return `<line x1="${A.x.toFixed(1)}" y1="${A.y.toFixed(1)}" x2="${B.x.toFixed(1)}" y2="${B.y.toFixed(1)}" class="${cls}"/>`;
  }

  function graph(o = {}) {
    const spec = o.spec, b = spec.box, px = (x, y) => HL.toPx(spec, x, y);
    let s = `<rect x="${b.x0}" y="${b.y1}" width="${b.x1 - b.x0}" height="${b.y0 - b.y1}" class="fl-plot"/>`;

    for (let i = 1; i * spec.x.minor <= spec.x.max + 1e-9; i++) {
      const v = Number((i * spec.x.minor).toFixed(4));
      const major = Math.abs(v / spec.x.step - Math.round(v / spec.x.step)) < 1e-6;
      const X = px(v, 0).x.toFixed(1);
      s += `<line x1="${X}" y1="${b.y0}" x2="${X}" y2="${b.y1}" class="${major ? 'fl-grid-major' : 'fl-grid-minor'}"/>`;
      if (major && !o.hideNums) s += text(X, b.y0 + 24, fmt(v), 'fl-tick-num');
    }
    for (let i = 1; i * spec.y.minor <= spec.y.max + 1e-9; i++) {
      const v = Number((i * spec.y.minor).toFixed(4));
      const major = Math.abs(v / spec.y.step - Math.round(v / spec.y.step)) < 1e-6;
      const Y = px(0, v).y.toFixed(1);
      s += `<line x1="${b.x0}" y1="${Y}" x2="${b.x1}" y2="${Y}" class="${major ? 'fl-grid-major' : 'fl-grid-minor'}"/>`;
      if (major && !o.hideNums) s += text(b.x0 - 10, Number(Y) + 6, fmt(v), 'fl-tick-num', 'end');
    }
    if (!o.hideNums) s += text(b.x0 - 10, b.y0 + 24, '0', 'fl-tick-num', 'end');

    s += `<path d="M ${b.x0} ${b.y1} V ${b.y0} H ${b.x1}" class="fl-axis"/>`
      + text(b.x1 + 16, b.y0 + 7, 'x', 'fl-axis-tag')
      + text(b.x0, b.y1 - 12, 'F', 'fl-axis-tag');
    s += text((b.x0 + b.x1) / 2, H - 18, spec.x.label, 'fl-axis-label hl-x-text');
    s += `<text transform="translate(26 ${(b.y0 + b.y1) / 2}) rotate(-90)" class="sv-text fl-axis-label hl-F-text" text-anchor="middle">${K.fmt ? spec.y.label : spec.y.label}</text>`;

    if (o.area) {
      const P0 = px(0, 0), Px = px(o.area.x, 0), Pt = px(o.area.x, o.area.y);
      s += `<polygon points="${P0.x.toFixed(1)},${P0.y.toFixed(1)} ${Px.x.toFixed(1)},${Px.y.toFixed(1)} ${Pt.x.toFixed(1)},${Pt.y.toFixed(1)}" class="hl-area"/>`;
      s += plate((P0.x + Px.x) / 2, Px.y + 22, `base x = ${fmt(o.area.x)} m`, 'sv-small hl-x-text');
      s += plate(Pt.x + 10, (Px.y + Pt.y) / 2, `height F = ${fmt(o.area.y)} N`, 'sv-small hl-F-text', Pt.x > b.x1 - 160 ? 'end' : 'start');
    }

    if (o.guide) {
      const g = px(o.guide.x, o.guide.y);
      s += `<path d="M ${g.x} ${b.y0} V ${g.y} H ${b.x0}" class="fl-guide"/>`;
    }
    if (typeof o.readX === 'number') {
      const rx = px(o.readX, 0).x.toFixed(1);
      s += `<line x1="${rx}" y1="${b.y0}" x2="${rx}" y2="${b.y1}" class="hl-read-line"/>`
        + plate(Number(rx), b.y0 - 16, `x = ${fmt(o.readX)} m`, 'sv-small hl-x-text');
    }

    if (o.line) s += drawLine(spec, o.line, 'fl-fit');
    if (o.line2) s += drawLine(spec, o.line2, 'fl-fit2');
    if (o.lineS) s += drawLine(spec, o.lineS, 'fl-fits');
    if (o.lineA) s += drawLine(spec, o.lineA, 'fl-fit');
    if (o.lineB) s += drawLine(spec, o.lineB, 'fl-fit2');

    if (o.showTriangle && Array.isArray(o.trianglePts)) {
      const [p1, p2] = o.trianglePts.slice().sort((a, b2) => a.x - b2.x);
      const P1 = px(p1.x, p1.y), P2 = px(p2.x, p2.y), C = px(p2.x, p1.y);
      const triCls = o.triangleCls || 'hl-F';
      s += `<line x1="${P1.x.toFixed(1)}" y1="${P1.y.toFixed(1)}" x2="${C.x.toFixed(1)}" y2="${C.y.toFixed(1)}" class="hl-slope-run"/>`
        + `<line x1="${C.x.toFixed(1)}" y1="${C.y.toFixed(1)}" x2="${P2.x.toFixed(1)}" y2="${P2.y.toFixed(1)}" class="hl-slope-rise"/>`
        + `<path d="M ${C.x - 10} ${C.y} V ${C.y - 10} H ${C.x}" class="hl-90-sq"/>`
        + plate((P1.x + C.x) / 2, C.y + 20, `Δx = ${fmt(HL.round(p2.x - p1.x, 3))} m`, 'sv-small hl-x-text')
        + plate(C.x + 12, (C.y + P2.y) / 2, `ΔF = ${fmt(HL.round(p2.y - p1.y, 2))} N`, `sv-small ${triCls}-text`, C.x > b.x1 - 135 ? 'end' : 'start');
    }

    const drawPts = (pts, baseCls, ptAttr) => (pts || []).forEach(pt => {
      const c = px(pt.x, pt.y);
      s += `<circle cx="${c.x.toFixed(1)}" cy="${c.y.toFixed(1)}" r="${pt.cls === 'fl-pt-new' ? 9 : 7}" class="${baseCls} ${pt.cls || ''}"${ptAttr && pt.i !== undefined ? ` data-pt="${pt.i}"` : ''}/>`;
    });
    drawPts(o.points, 'fl-pt', true);
    drawPts(o.points2, 'fl-pt2', false);
    drawPts(o.pointsS, 'fl-pts', false);

    (o.points || []).concat(o.points2 || [], o.pointsS || []).forEach(pt => {
      if (!pt.label) return;
      const c = px(pt.x, pt.y), right = c.x > b.x1 - 150;
      s += text(c.x + (right ? -13 : 13), c.y + 5, pt.label, `sv-small fl-pt-label ${pt.labelCls || ''}`, right ? 'end' : 'start');
    });

    if (o.miss) {
      s += `<path d="M ${o.miss.x - 7} ${o.miss.y - 7} l 14 14 M ${o.miss.x + 7} ${o.miss.y - 7} l -14 14" class="fl-miss"/>`;
    }
    if (o.legend) {
      o.legend.forEach((item, idx) => {
        s += plate(b.x0 + 18, b.y1 + 24 + idx * 28, item.text, `sv-small ${item.cls}`, 'start');
      });
    }
    if (o.lineA && o.lineB) {
      const endA = px(Math.min(spec.x.max, spec.y.max / o.lineA.slope), Math.min(spec.y.max, o.lineA.slope * spec.x.max));
      const endB = px(Math.min(spec.x.max, spec.y.max / o.lineB.slope), Math.min(spec.y.max, o.lineB.slope * spec.x.max));
      s += plate(endA.x - 16, endA.y + 22, 'Band A', 'hl-F-text', 'end');
      s += plate(endB.x - 16, endB.y + 22, 'Band B', 'hl-F2-text', 'end');
    }
    if (o.note) s += plate(b.x1 - 10, b.y1 + 24, o.note, 'sv-small', 'end');
    return frame(s, o.clickable ? 'fl-cross' : '');
  }

  window.Scene = Object.assign(window.Scene || {}, { graph });
})();
