// Gravitational Potential Energy Studio — Reference Height demos, Energy Change (+ΔPE_g, 0 J, −ΔPE_g) animations,
// graphs, and How Much? problem illustrations. Numbers live on the picture, never in the question words.

(function () {
  const K = window.SceneKit, PE = window.PE;
  const { W, H, esc, fmt, text, plate, arrow, dim, frame, bayBackdrop, readouts, peMeter, meterText } = K;

  const ease = p => p * p * (3 - 2 * p);
  const easeOut = p => 1 - (1 - p) * (1 - p);

  function person(x, floor, hands, o = {}) {
    if (typeof o === 'string') o = { cls: o };
    const lean = o.lean || 0, swing = typeof o.walk === 'number' ? Math.sin(o.walk * Math.PI * 6) * 11 : 0;
    const hip = { x, y: floor - 60 }, sh = { x: x + lean, y: floor - 122 }, head = { x: x + lean * 1.25, y: floor - 148 };
    const arm = ([hx, hy]) => {
      const mx = (sh.x + hx) / 2, my = (sh.y + hy) / 2, dx = hx - sh.x, dy = hy - sh.y, L = Math.hypot(dx, dy) || 1;
      const bend = Math.max(0, 62 - L) * 0.6;
      return `<polyline points="${sh.x},${sh.y} ${(mx - (dy / L) * bend).toFixed(1)},${(my + Math.abs(dx / L) * bend).toFixed(1)} ${hx},${hy}" class="pe-p-arm"/><circle cx="${hx}" cy="${hy}" r="5.5" class="pe-p-skin"/>`;
    };
    return `<g class="pe-p ${o.cls || ''}">`
      + `<line x1="${hip.x}" y1="${hip.y}" x2="${x - 11 + swing}" y2="${floor - 3}" class="pe-p-leg"/><line x1="${hip.x}" y1="${hip.y}" x2="${x + 11 - swing}" y2="${floor - 3}" class="pe-p-leg"/>`
      + `<line x1="${hip.x}" y1="${hip.y}" x2="${sh.x}" y2="${sh.y + 6}" class="pe-p-shirt"/>`
      + `<circle cx="${head.x}" cy="${head.y}" r="15" class="pe-p-skin"/><path d="M ${head.x - 16} ${head.y - 4} a 16 14 0 0 1 32 0 z" class="pe-helmet"/><line x1="${head.x - 18}" y1="${head.y - 4}" x2="${head.x + 18}" y2="${head.y - 4}" class="pe-helmet-brim"/>`
      + (hands || []).map(arm).join('') + '</g>';
  }
  const crate = (x, y, w, h, cls = '') => `<g class="${cls}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" class="pe-crate"/><path d="M ${x} ${y} L ${x + w} ${y + h} M ${x + w} ${y} L ${x} ${y + h}" class="pe-crate-x"/></g>`;
  const box = (x, y, cls = '') => `<g class="${cls}"><rect x="${x}" y="${y}" width="56" height="40" rx="3" class="pe-box"/><line x1="${x}" y1="${y + 13}" x2="${x + 56}" y2="${y + 13}" class="pe-tape-line"/></g>`;
  const cart = (x, y, cls = '') => `<g class="${cls}"><rect x="${x}" y="${y - 42}" width="78" height="30" rx="4" class="pe-bench"/><circle cx="${x + 16}" cy="${y - 8}" r="8" class="pe-hand"/><circle cx="${x + 62}" cy="${y - 8}" r="8" class="pe-hand"/>${crate(x + 18, y - 74, 42, 32)}</g>`;
  const ground = (x1, x2, floor) => `<rect x="${x1}" y="${floor}" width="${x2 - x1}" height="${H - floor}" class="pe-ground"/><line x1="${x1}" y1="${floor}" x2="${x2}" y2="${floor}" class="pe-floor-line"/>`;
  const wallShelf = (x, y, w) => `<rect x="${x}" y="${y}" width="${w}" height="10" rx="2" class="pe-shelf"/>`
    + `<polygon points="${x + 14},${y + 10} ${x + 34},${y + 10} ${x + 14},${y + 28}" class="pe-shelf-bracket"/>`
    + `<polygon points="${x + w - 14},${y + 10} ${x + w - 34},${y + 10} ${x + w - 14},${y + 28}" class="pe-shelf-bracket"/>`;
  const datumLine = (x1, x2, y, label = 'h = 0') => `<line x1="${x1}" y1="${y}" x2="${x2}" y2="${y}" class="pe-datum"/>${plate(x1 + 36, y - 10, label, 'sv-small pe-ref-text', 'start')}`;

  // ---------- Energy Change Check pictures ----------
  const F0 = 400;
  const PIC = {
    lift_up(p) {
      const y = 290 - 150 * ease(p);
      return {
        svg: `<rect x="270" y="340" width="120" height="60" class="pe-bench"/>${wallShelf(290, 190, 160)}`
          + crate(220, 290, 56, 42, 'pe-ghost') + crate(220, y, 56, 42)
          + person(182, F0, [[224, y + 36], [244, y + 36]], { lean: 6 })
          + plate(320, 120, 'Δh = +2 m ↑', 'sv-small pe-h-text'),
        at: { x: 248, y: y + 21 }
      };
    },
    carry_flat(p) {
      const x = 110 + 180 * p;
      return {
        svg: `<g class="pe-ghost">${box(110, 286)}</g>${box(x, 286)}`
          + person(x + 28, F0, [[x + 4, 326], [x + 52, 326]], { walk: p })
          + plate(240, 240, 'same height (Δh = 0 m)', 'sv-small pe-h-text'),
        at: { x: x + 28, y: 306 }
      };
    },
    lower_down(p) {
      const y = 140 + 170 * ease(p);
      return {
        svg: `<rect x="200" y="64" width="180" height="10" class="pe-beam"/><circle cx="290" cy="84" r="14" class="pe-pulley"/>`
          + `<line x1="290" y1="98" x2="290" y2="${y}" class="pe-strap"/>`
          + crate(262, 140, 56, 44, 'pe-ghost') + crate(262, y, 56, 44)
          + plate(375, 220, 'Δh = −2 m ↓', 'sv-small pe-h-text'),
        at: { x: 290, y: y + 22 }
      };
    },
    stairs_up(p) {
      const steps = Array.from({ length: 4 }, (_, i) => `<rect x="${120 + i * 70}" y="${F0 - (i + 1) * 35}" width="72" height="${(i + 1) * 35}" class="pe-stairs"/>`).join('');
      const x = 145 + 210 * p, y = F0 - 35 - 105 * p;
      return {
        svg: steps + box(130, F0 - 110, 'pe-ghost') + box(x - 10, y - 75) + person(x + 18, y, [[x - 8, y - 55], [x + 20, y - 55]], { lean: 12, walk: p })
          + plate(200, 120, 'climbs +3 m ↑', 'sv-small pe-h-text'),
        at: { x: x + 18, y: y - 55 }
      };
    },
    shelf_rest(p) {
      const a = 360 * p, r = a * Math.PI / 180;
      return {
        svg: `<rect x="130" y="190" width="180" height="10" class="pe-shelf"/><line x1="142" y1="200" x2="142" y2="${F0}" class="pe-shelf-leg"/><line x1="298" y1="200" x2="298" y2="${F0}" class="pe-shelf-leg"/>`
          + crate(184, 134, 70, 56) + plate(219, 166, '8 kg', 'sv-small pe-crate-label')
          + `<circle cx="385" cy="145" r="28" class="pe-clock"/><line x1="385" y1="145" x2="${(385 + 20 * Math.sin(r)).toFixed(1)}" y2="${(145 - 20 * Math.cos(r)).toFixed(1)}" class="pe-clock-hand"/><line x1="385" y1="145" x2="400" y2="152" class="pe-clock-hand"/>`
          + text(385, 195, '30 s, still', 'sv-small fl-dim'),
        at: { x: 219, y: 162 }
      };
    },
    ramp_down(p) {
      const t = ease(p), x = 135 + 215 * t, y = 195 + 145 * t;
      return {
        svg: `<polygon points="80,${F0} 80,190 380,${F0}" class="pe-ramp"/>`
          + `<g transform="translate(135 195) rotate(33.5)">${cart(-38, 0, 'pe-ghost')}</g>`
          + `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(33.5)">${cart(-38, 0)}</g>`
          + plate(320, 150, 'drops −1.5 m ↓', 'sv-small pe-h-text'),
        at: { x, y: y - 20 }
      };
    },
    // Mastery Check only
    ski_lift(p) {
      const t = ease(p), x = 110 + 230 * t, y = 310 - 150 * t;
      return {
        svg: `<line x1="80" y1="300" x2="400" y2="100" class="pe-cable"/><polygon points="60,${F0} 420,${F0} 420,210" class="pe-ramp"/>`
          + `<g class="pe-ghost"><rect x="94" y="294" width="34" height="24" rx="4" class="pe-chair"/></g>`
          + `<line x1="${x}" y1="${281 - (x - 80) * 0.625}" x2="${x}" y2="${y}" class="pe-cable"/>`
          + `<rect x="${x - 18}" y="${y}" width="36" height="26" rx="4" class="pe-chair"/>`
          + plate(190, 120, 'climbs +3 m ↑', 'sv-small pe-h-text'),
        at: { x, y: y + 13 }
      };
    },
    parachutist(p) {
      const y = 130 + 185 * ease(p);
      return {
        svg: `<g class="pe-ghost">${crate(215, 130, 50, 40)}</g>`
          + `<path d="M 195 ${y - 36} a 45 35 0 0 1 90 0 z" class="pe-chute"/>`
          + `<line x1="200" y1="${y - 36}" x2="225" y2="${y}" class="pe-strap"/><line x1="280" y1="${y - 36}" x2="255" y2="${y}" class="pe-strap"/>`
          + crate(215, y, 50, 40) + plate(365, 220, 'drops −4 m ↓', 'sv-small pe-h-text'),
        at: { x: 240, y: y + 20 }
      };
    },
    zip_flat(p) {
      const x = 110 + 230 * p;
      return {
        svg: `<rect x="75" y="130" width="12" height="${F0 - 130}" class="pe-mast"/><rect x="385" y="130" width="12" height="${F0 - 130}" class="pe-mast"/><line x1="81" y1="145" x2="391" y2="145" class="pe-cable"/>`
          + crate(86, 170, 48, 38, 'pe-ghost')
          + `<line x1="${x + 24}" y1="145" x2="${x + 24}" y2="170" class="pe-strap"/>${crate(x, 170, 48, 38)}`
          + plate(240, 265, 'level track (Δh = 0 m)', 'sv-small pe-h-text'),
        at: { x: x + 24, y: 189 }
      };
    },
    shelf_still(p) {
      const a = 360 * p, r = a * Math.PI / 180;
      return {
        svg: `<rect x="130" y="160" width="190" height="10" class="pe-shelf"/><line x1="140" y1="170" x2="140" y2="${F0}" class="pe-shelf-leg"/><line x1="310" y1="170" x2="310" y2="${F0}" class="pe-shelf-leg"/>`
          + `<rect x="190" y="120" width="54" height="40" rx="3" class="pe-chair"/>`
          + text(217, 146, '3 kg', 'sv-small pe-crate-label')
          + `<circle cx="385" cy="145" r="28" class="pe-clock"/><line x1="385" y1="145" x2="${(385 + 20 * Math.sin(r)).toFixed(1)}" y2="${(145 - 20 * Math.cos(r)).toFixed(1)}" class="pe-clock-hand"/>`
          + text(385, 195, '60 s, still', 'sv-small fl-dim'),
        at: { x: 217, y: 140 }
      };
    }
  };

  const EASING = { lift_up: ease, lower_down: ease, ramp_down: ease, ski_lift: ease, parachutist: ease };
  const fracOf = (id, p) => (EASING[id] || (x => x))(p);

  const PANEL_W = 472, PIC_DX = (W - PANEL_W) / 2;
  const METER_Y = 410, METER_W = 420, METER_H = 74;
  const PICKS = [['pos', '+ΔPE_g'], ['zero', '0 J'], ['neg', '−ΔPE_g']];

  function dirPic(o) {
    const pic = PIC[o.id](o.p || 0);
    return pic.svg;
  }

  function dirMeters(o) {
    const s0 = PE.SCENES[o.id];
    const x = (W - METER_W) / 2, y = METER_Y;
    const v = o.values ? o.values[0] : null, pred = (o.preds || [])[0], res = o.results ? o.results[0] : null;
    let s = `<rect x="${x}" y="${y}" width="${METER_W}" height="${METER_H}" rx="10" class="pe-meter-card ${res === true ? 'r-ok' : res === false ? 'r-bad' : ''}"/>`
      + text(x + 14, y + 22, `Energy meter: change in PE_g of the ${s0.obj}`, 'sv-small pe-pe-text', 'start');
    PICKS.forEach(([cat, lab], k) => {
      const bx = x + 12 + k * 84, by = y + 30, on = pred === cat, off = o.locked || o.waiting;
      s += `<g class="pe-pick pe-pick-${cat} ${on ? 'on' : ''} ${off ? 'locked' : ''}" ${off ? '' : `data-pred="0:${cat}"`}>`
        + `<rect x="${bx}" y="${by}" width="78" height="36" rx="8"/><text x="${bx + 39}" y="${by + 24}" class="sv-text pe-pick-icon" text-anchor="middle">${K.rich(lab)}</text></g>`;
    });
    s += `<rect x="${x + 268}" y="${y + 30}" width="${METER_W - 280}" height="36" rx="6" class="pe-meter-screen"/>`
      + `<text x="${x + METER_W - 20}" y="${y + 55}" class="sv-text pe-meter-small" text-anchor="end">${v === null || v === undefined ? '?' : `${v > 0.5 ? '+' : ''}${fmt(Math.round(v))} J`}</text>`;
    return s;
  }

  function dirScene(o) {
    const s0 = PE.SCENES[o.id];
    let s = `<rect x="0" y="0" width="${W}" height="${F0}" class="sv-floor"/>` + bayBackdrop(W, F0, 0) + ground(0, W, F0);
    s += `<g id="dirPic" transform="translate(${PIC_DX} 0)">${dirPic(o)}</g>` + plate(W / 2, 30, s0.title, 'fl-title');
    s += `<g id="dirMeters">${dirMeters(o)}</g>`;
    s += plate(W / 2, H - 14, s0.caption, 'sv-small');
    return frame(s);
  }

  // ---------- Reference Height Demos (Part 1: r_predict, r_floor, r_bench, r_drop) ----------
  const REF_UI = { floor: 416, pxm: 74 };
  function refDemoLive(o) {
    const { floor, pxm } = REF_UI;
    const datum = o.datum || 'none';
    const act = o.act || 'predict';
    const crateH = o.crateH !== undefined ? o.crateH : 2;
    const crateTop = floor - crateH * pxm - 48;
    const benchY = floor - 1 * pxm, shelfY = floor - 2 * pxm, highY = floor - 3 * pxm;
    let s = '';

    // Ruler centered at datum (or static dimensions when datum === 'none')
    if (datum !== 'none') {
      const zeroY = datum === 'floor' ? floor : benchY;
      const minM = datum === 'floor' ? 0 : -1, maxM = datum === 'floor' ? 3 : 2;
      s += `<rect x="116" y="${floor - 3.3 * pxm}" width="28" height="${3.4 * pxm}" class="pe-tape"/>`;
      for (let m = minM; m <= maxM; m++) {
        const yy = zeroY - m * pxm;
        s += `<line x1="116" y1="${yy}" x2="132" y2="${yy}" class="pe-tape-tick major"/>`
          + text(108, yy + 5, `${m < 0 ? '−' + Math.abs(m) : m} m`, 'sv-small pe-ref-text', 'end');
      }
      // Red pointer on crate bottom
      const crateBot = floor - crateH * pxm;
      s += `<line x1="186" y1="${crateBot}" x2="144" y2="${crateBot}" class="pe-pointer"/><polygon points="144,${crateBot} 154,${crateBot - 5} 154,${crateBot + 5}" class="pe-pointer-head"/>`;
      // Glowing h = 0 line (label rendered on top at the end of refDemoLive)
      s += `<line x1="76" y1="${zeroY}" x2="495" y2="${zeroY}" class="pe-datum"/>`;
    }

    if (act === 'change') {
      // Ghost crate on workbench + hoist pulley at top
      s += crate(186, benchY - 48, 66, 48, 'pe-ghost');
      s += `<line x1="219" y1="68" x2="219" y2="${crateTop}" class="pe-strap"/>`;
      s += wallShelf(290, highY, 170);
    } else {
      s += wallShelf(172, shelfY, 150);
    }

    s += crate(186, crateTop, 66, 48);

    // Dimension lines (clear to the right of shelf & workbench)
    if (act !== 'change' && datum === 'none') {
      s += dim(408, floor, 408, benchY, '1 m') + dim(408, benchY, 408, shelfY, '1 m');
    }

    // Top layer: all text plates rendered LAST so no line or leg ever overlaps text
    s += plate(219, crateTop + 28, '2 kg', 'sv-small pe-crate-label');
    s += plate(260, benchY + 44, 'Workbench', 'sv-small fl-dim');
    if (act === 'change') {
      s += plate(375, highY - 12, 'High shelf', 'sv-small fl-dim');
    } else {
      s += plate(330, shelfY + 8, 'Shelf', 'sv-small fl-dim', 'start');
    }
    if (datum !== 'none') {
      const zeroY = datum === 'floor' ? floor : benchY;
      s += plate(414, zeroY - 12, datum === 'floor' ? 'h = 0 (Floor)' : 'h = 0 (Workbench)', 'sv-small pe-ref-text');
    }
    return s;
  }

  function refDemo(o) {
    const { floor, pxm } = REF_UI;
    const benchY = floor - 1 * pxm;
    let s = bayBackdrop(560, floor, 54) + readouts(o.boxes || []);
    s += ground(0, 560, floor);
    // Workbench (label is drawn on top inside refDemoLive so nothing overlaps it)
    s += `<rect x="155" y="${benchY}" width="210" height="12" class="pe-bench"/><rect x="168" y="${benchY + 12}" width="10" height="${floor - benchY - 12}" class="pe-mast"/><rect x="342" y="${benchY + 12}" width="10" height="${floor - benchY - 12}" class="pe-mast"/>`;
    if (o.act === 'change') {
      s += `<rect x="130" y="54" width="220" height="10" class="pe-beam"/><circle cx="219" cy="70" r="14" class="pe-pulley"/>`;
    }
    s += `<g id="refLive">${refDemoLive(o)}</g>`;
    s += plate(661, 210, 'g = 10 m/s²', 'sv-small');
    const mVal = o.PE === null || o.PE === undefined ? '?' : meterText(o.PE);
    s += peMeter(mVal, 'PE_g meter');
    return frame(s);
  }

  // ---------- Graphs ----------
  function graph(o) {
    const { spec } = o, b = spec.box, px = (x, y) => PE.toPx(spec, x, y);
    let s = `<rect x="${b.x0}" y="${b.y1}" width="${b.x1 - b.x0}" height="${b.y0 - b.y1}" class="fl-plot"/>`;
    for (let i = 1; i * spec.x.minor <= spec.x.max + 1e-9; i++) {
      const v = i * spec.x.minor, major = Math.abs(v / spec.x.step - Math.round(v / spec.x.step)) < 1e-6, X = px(v, 0).x.toFixed(1);
      s += `<line x1="${X}" y1="${b.y0}" x2="${X}" y2="${b.y1}" class="${major ? 'fl-grid-major' : 'fl-grid-minor'}"/>`;
      if (major && !o.hideNums) s += text(X, b.y0 + 24, String(v), 'fl-tick-num');
    }
    const yMin = spec.y.min || 0;   // below 0 only in the open lab, when the crate sits under the h = 0 line
    for (let i = yMin ? Math.round(yMin / spec.y.minor) : 1; i * spec.y.minor <= spec.y.max + 1e-9; i++) {
      const v = i * spec.y.minor, major = Math.abs(v / spec.y.step - Math.round(v / spec.y.step)) < 1e-6, Y = px(0, v).y.toFixed(1);
      s += `<line x1="${b.x0}" y1="${Y}" x2="${b.x1}" y2="${Y}" class="${major ? 'fl-grid-major' : 'fl-grid-minor'}"/>`;
      if (major && !o.hideNums) s += text(b.x0 - 10, Number(Y) + 6, String(Math.round(v)).replace('-', '−'), 'fl-tick-num', 'end');
    }
    if (yMin) s += `<line x1="${b.x0}" y1="${px(0, 0).y.toFixed(1)}" x2="${b.x1}" y2="${px(0, 0).y.toFixed(1)}" class="fl-axis"/>`;
    if (!o.hideNums) s += text(b.x0 - 10, b.y0 + 24, '0', 'fl-tick-num', 'end');
    s += `<path d="M ${b.x0} ${b.y1} V ${b.y0} H ${b.x1}" class="fl-axis"/>` + text(b.x1 + 16, b.y0 + 7, 'x', 'fl-axis-tag') + text(b.x0, b.y1 - 12, 'y', 'fl-axis-tag');
    s += text((b.x0 + b.x1) / 2, H - 18, spec.x.label, 'fl-axis-label pe-h-text');
    s += `<text transform="translate(26 ${(b.y0 + b.y1) / 2}) rotate(-90)" class="sv-text fl-axis-label pe-pe-text" text-anchor="middle">${K.rich(spec.y.label)}</text>`;
    if (o.guide) {
      const g = px(o.guide.x, o.guide.y);
      s += `<path d="M ${g.x} ${b.y0} V ${g.y} H ${b.x0}" class="fl-guide"/>`;
    }
    if (typeof o.readX === 'number') {
      const rx = px(o.readX, 0).x.toFixed(1);
      s += `<line x1="${rx}" y1="${b.y0}" x2="${rx}" y2="${b.y1}" class="pe-read-line"/>`
        + plate(Number(rx), b.y0 - 16, `h = ${fmt(o.readX)} m`, 'sv-small pe-h-text');
    }
    if (o.line) {
      const [p, q] = Array.isArray(o.line) ? o.line : [{ x: 0, y: 0 }, { x: 1, y: o.line.slope }];
      const m = (q.y - p.y) / (q.x - p.x), y0 = p.y - m * p.x;
      const xa = Math.max(0, m > 0 && y0 < yMin ? (yMin - y0) / m : 0), xb = Math.min(spec.x.max, m > 0 ? (spec.y.max - y0) / m : spec.x.max);
      const A = px(xa, y0 + m * xa), B = px(xb, y0 + m * xb);
      s += `<line x1="${A.x.toFixed(1)}" y1="${A.y.toFixed(1)}" x2="${B.x.toFixed(1)}" y2="${B.y.toFixed(1)}" class="fl-fit"/>`;
      if (o.showTriangle && Array.isArray(o.line)) {
        const [p1, p2] = o.line.slice().sort((a, b2) => a.x - b2.x);
        const P1 = px(p1.x, p1.y), P2 = px(p2.x, p2.y), C = px(p2.x, p1.y);
        s += `<line x1="${P1.x.toFixed(1)}" y1="${P1.y.toFixed(1)}" x2="${C.x.toFixed(1)}" y2="${C.y.toFixed(1)}" class="pe-slope-run"/>`
          + `<line x1="${C.x.toFixed(1)}" y1="${C.y.toFixed(1)}" x2="${P2.x.toFixed(1)}" y2="${P2.y.toFixed(1)}" class="pe-slope-rise"/>`
          + `<path d="M ${C.x - 10} ${C.y} V ${C.y - 10} H ${C.x}" class="pe-90-sq"/>`
          + plate((P1.x + C.x) / 2, C.y + 20, `Δh = ${fmt(PE.round(p2.x - p1.x, 2))} m`, 'sv-small pe-h-text')
          + plate(C.x + 12, (C.y + P2.y) / 2, `ΔPE_g = ${fmt(PE.round(p2.y - p1.y, 1))} J`, 'sv-small pe-pe-text', C.x > b.x1 - 140 ? 'end' : 'start');
      }
    }
    (o.points || []).forEach(pt => {
      const c = px(pt.x, pt.y);
      s += `<circle cx="${c.x.toFixed(1)}" cy="${c.y.toFixed(1)}" r="${pt.cls === 'fl-pt-new' ? 9 : 7}" class="fl-pt ${pt.cls || ''}"${pt.i !== undefined ? ` data-pt="${pt.i}"` : ''}/>`;
    });
    (o.points || []).filter(pt => pt.label).forEach(pt => { const c = px(pt.x, pt.y); s += text(c.x + 12, c.y - 12, pt.label, 'sv-small fl-pt-label', c.x > b.x1 - 150 ? 'end' : 'start'); });
    if (o.miss) s += `<path d="M ${o.miss.x - 7} ${o.miss.y - 7} l 14 14 m 0 -14 l -14 14" class="fl-miss"/>`;
    if (o.note) s += plate(b.x0 + 14, b.y1 + 28, o.note, 'sv-small', 'start');
    return frame(s, o.clickable ? 'fl-click fl-cross' : '');
  }

  // ---------- Problem pictures (How Much? and Mastery Check) ----------
  const PF = 380;
  function problem(sc, solved = {}) {
    let s = bayBackdrop(W, PF, 0) + ground(0, W, PF);
    const answer = (txt, cls = 'fl-value pe-pe-text') => plate(W / 2, PF + 92, txt, cls);

    if (sc.kind === 'peC' || sc.kind === 'peDirect' || sc.kind === 'workLink') {
      const hpx = Math.min(200, 48 + sc.h * 34), top = PF - hpx;
      s += plate(W / 2, 34, sc.kind === 'workLink' ? 'Hoisting a crate from h = 0' : 'A crate lifted onto a high shelf', 'fl-title');
      s += `<rect x="250" y="60" width="300" height="12" class="pe-beam"/><circle cx="400" cy="86" r="16" class="pe-pulley"/>`;
      s += wallShelf(440, top, 180);
      s += datumLine(90, 660, PF, 'h = 0');
      s += `<rect x="374" y="${PF - 62}" width="80" height="62" rx="4" class="pe-crate pe-ghost-outline"/>`;
      s += `<line x1="414" y1="86" x2="414" y2="${top - 62}" class="pe-strap"/>` + crate(374, top - 62, 80, 62) + plate(414, top - 24, `m = ${fmt(sc.m)} kg`, 'pe-m-text');
      s += dim(340, PF, 340, top, `h = ${fmt(sc.h)} m`);
      s += plate(150, 120, 'g = 10 m/s²', 'sv-small');
      if (sc.kind === 'peC') s += plate(150, 160, solved.weight ? `F_g = ${fmt(sc.Fg)} N` : 'F_g = ?', 'pe-m-text');
      if (sc.kind === 'workLink') s += answer(solved.workLink ? `W = ${fmt(sc.PE)} J` : 'W = ?');
      else s += answer(solved.peDirect || solved.peFromWeight ? `PE_g = ${fmt(sc.PE)} J` : 'PE_g = ?');
      return frame(s);
    }

    if (sc.kind === 'zeroH') {
      const shelfY = PF - 150;
      s += plate(W / 2, 34, 'Look where h = 0 is placed', 'fl-title');
      s += wallShelf(450, shelfY, 170)
        + plate(535, shelfY - 14, 'empty shelf', 'sv-small fl-dim');
      s += dim(420, PF, 420, shelfY, `${fmt(sc.altH)} m`);
      s += datumLine(90, 660, PF, 'h = 0');
      s += crate(210, PF - 64, 84, 64) + plate(252, PF - 26, `m = ${fmt(sc.m)} kg`, 'pe-m-text');
      s += plate(150, 110, 'g = 10 m/s²', 'sv-small');
      s += answer(solved.zeroH ? 'PE_g = 0 J' : 'PE_g = ?');
      return frame(s);
    }

    if (sc.kind === 'refChoice') {
      const benchY = PF - 105, shelfY = benchY - 135;
      s += plate(W / 2, 34, 'Reference height set on the workbench', 'fl-title');
      s += `<rect x="180" y="${benchY}" width="400" height="12" class="pe-bench"/><rect x="195" y="${benchY + 12}" width="10" height="${PF - benchY - 12}" class="pe-mast"/><rect x="555" y="${benchY + 12}" width="10" height="${PF - benchY - 12}" class="pe-mast"/>`;
      s += wallShelf(330, shelfY, 180);
      s += datumLine(90, 660, benchY, 'h = 0 (Bench)');
      s += crate(374, shelfY - 62, 80, 62) + plate(414, shelfY - 24, `m = ${fmt(sc.m)} kg`, 'pe-m-text');
      s += dim(300, benchY, 300, shelfY, `${fmt(sc.hAbove)} m`) + dim(150, PF, 150, benchY, `${fmt(sc.hBench)} m`);
      s += plate(150, 100, 'g = 10 m/s²', 'sv-small');
      s += answer(solved.refChoice ? `PE_g = ${fmt(sc.PE)} J` : 'PE_g = ?');
      return frame(s);
    }

    if (sc.kind === 'deltaUpC' || sc.kind === 'deltaUp') {
      const y1 = PF - 95, y2 = PF - 220;
      s += plate(W / 2, 34, 'Lifting a crate from one shelf to a higher shelf', 'fl-title');
      s += datumLine(80, 670, PF, 'h = 0');
      s += wallShelf(180, y1, 170) + wallShelf(420, y2, 170);
      s += crate(224, y1 - 56, 70, 56, 'pe-ghost') + crate(464, y2 - 56, 70, 56) + plate(499, y2 - 22, `m = ${fmt(sc.m)} kg`, 'pe-m-text');
      s += arrow(340, y1 - 30, 440, y2 - 30, 'pe-h', 5);
      s += dim(130, PF, 130, y1, `h_1 = ${fmt(sc.h1)} m`) + dim(615, PF, 615, y2, `h_2 = ${fmt(sc.h2)} m`);
      s += plate(150, 90, 'g = 10 m/s²', 'sv-small');
      if (sc.kind === 'deltaUpC') s += plate(380, 110, solved.dh ? `Δh = ${fmt(sc.dh)} m` : 'Δh = ?', 'pe-h-text');
      s += answer(solved.deltaUp || solved.dpeFromDh ? `ΔPE_g = ${fmt(sc.dPE)} J` : 'ΔPE_g = ?');
      return frame(s);
    }

    if (sc.kind === 'deltaDown') {
      const datumY = sc.h2 < 0 ? 255 : PF;
      const y1 = datumY - 135, y2 = sc.h2 < 0 ? datumY + 80 : datumY - 45;
      s += plate(W / 2, 34, 'Lowering a crate downward', 'fl-title');
      if (sc.h2 < 0) s += `<rect x="0" y="${datumY}" width="${W}" height="${PF - datumY}" class="pe-basement"/>`;
      s += datumLine(80, 670, datumY, 'h = 0');
      s += wallShelf(180, y1, 150) + wallShelf(440, y2, 150);
      s += crate(218, y1 - 54, 68, 54, 'pe-ghost') + crate(476, y2 - 54, 68, 54) + plate(510, y2 - 22, `m = ${fmt(sc.m)} kg`, 'pe-m-text');
      s += arrow(330, y1 - 24, 440, y2 - 24, 'pe-h', 5);
      s += dim(130, datumY, 130, y1, `h_1 = ${fmt(sc.h1)} m`) + dim(610, datumY, 610, y2, `h_2 = ${fmt(sc.h2)} m`);
      s += plate(150, 82, 'g = 10 m/s²', 'sv-small');
      s += answer(solved.deltaDown ? `ΔPE_g = ${fmt(sc.dPE)} J` : 'ΔPE_g = ?');
      return frame(s);
    }

    if (sc.kind === 'revH' || sc.kind === 'revM') {
      const isH = sc.kind === 'revH';
      s += plate(W / 2, 34, isH ? 'The energy meter shows PE_g. How high is the crate?' : 'The energy meter shows PE_g. What is the mass?', 'fl-title');
      s += datumLine(80, 560, PF, 'h = 0');
      s += `<rect x="240" y="60" width="220" height="12" class="pe-beam"/><circle cx="350" cy="84" r="14" class="pe-pulley"/><line x1="350" y1="98" x2="350" y2="170" class="pe-strap"/>`;
      s += crate(310, 170, 80, 64) + plate(350, 206, isH ? `m = ${fmt(sc.m)} kg` : (solved.revM ? `m = ${fmt(sc.m)} kg` : 'm = ?'), 'pe-m-text');
      s += dim(280, PF, 280, 234, isH ? (solved.revH ? `h = ${fmt(sc.h)} m` : 'h = ?') : `h = ${fmt(sc.h)} m`);
      s += plate(150, 110, 'g = 10 m/s²', 'sv-small');
      s += `<g transform="translate(0 -150)">${peMeter(meterText(sc.PE), 'PE_g meter')}</g>`;
      return frame(s);
    }

    if (sc.kind === 'negDatum') {
      const groundY = 170, crateY = 310;
      s += `<rect x="0" y="${groundY}" width="${W}" height="${PF - groundY}" class="pe-basement"/>`;
      s += plate(W / 2, 34, 'Below the ground reference line', 'fl-title');
      s += datumLine(70, 680, groundY, 'h = 0 (Ground)');
      s += wallShelf(330, crateY, 120) + crate(350, crateY - 60, 80, 60) + plate(390, crateY - 24, `m = ${fmt(sc.m)} kg`, 'pe-m-text');
      s += dim(290, groundY, 290, crateY, `depth = ${fmt(sc.depth)} m  (h = −${fmt(sc.depth)} m)`);
      s += plate(150, 100, 'g = 10 m/s²', 'sv-small');
      s += answer(solved.negDatum ? `PE_g = ${fmt(sc.PE)} J` : 'PE_g = ?');
      return frame(s);
    }

    if (sc.kind === 'planetPE') {
      const top = PF - 160;
      s += `<rect x="0" y="0" width="${W}" height="${PF}" class="pe-planet-ground"/>`;
      s += plate(W / 2, 34, `Rover test on ${sc.world}`, 'fl-title');
      s += datumLine(80, 670, PF, 'h = 0');
      s += `<rect x="350" y="${top}" width="170" height="12" class="pe-lander"/>`;
      s += `<rect x="392" y="${top - 56}" width="78" height="56" rx="8" class="pe-lander"/>` + plate(431, top - 22, `m = ${fmt(sc.m)} kg`, 'pe-m-text');
      s += dim(320, PF, 320, top, `h = ${fmt(sc.h)} m`);
      s += plate(175, 110, `${sc.world}: g = ${fmt(sc.g)} m/s²`, 'sv-small pe-ref-text');
      s += answer(solved.planetPE ? `PE_g = ${fmt(sc.PE)} J` : 'PE_g = ?');
      return frame(s);
    }

    // invariance (Honors 2-box proof: Street vs Basement h = 0)
    const streetY = 290, baseY = 370, y1 = 230, y2 = 135;
    const isBase = !!solved.invStreet;
    s += `<rect x="0" y="${streetY}" width="${W}" height="${baseY - streetY}" class="pe-basement"/>`;
    s += plate(W / 2, 34, isBase ? 'Same lift — now with h = 0 at the basement' : 'Same lift — first with h = 0 at street level', 'fl-title');
    s += `<line x1="60" y1="${streetY}" x2="700" y2="${streetY}" class="pe-floor-line"/><line x1="60" y1="${baseY}" x2="700" y2="${baseY}" class="pe-floor-line"/>`;
    s += text(92, streetY - 8, 'Street', 'sv-small fl-dim', 'start') + text(92, baseY - 8, 'Basement', 'sv-small fl-dim', 'start');
    s += datumLine(70, 680, isBase ? baseY : streetY, isBase ? 'h = 0 (Basement)' : 'h = 0 (Street)');
    s += wallShelf(230, y1, 130) + wallShelf(430, y2, 130);
    s += crate(260, y1 - 48, 60, 48, 'pe-ghost') + crate(465, y2 - 48, 60, 48) + plate(495, y2 - 18, `m = ${fmt(sc.m)} kg`, 'pe-m-text');
    s += arrow(330, y1 - 24, 450, y2 - 24, 'pe-h', 5);
    const refY = isBase ? baseY : streetY;
    const h1 = isBase ? sc.h1b : sc.h1s, h2 = isBase ? sc.h2b : sc.h2s;
    s += dim(190, refY, 190, y1, `h_1 = ${fmt(h1)} m`) + dim(590, refY, 590, y2, `h_2 = ${fmt(h2)} m`);
    s += plate(150, 90, 'g = 10 m/s²', 'sv-small');
    if (isBase) s += plate(200, 130, `Street ΔPE_g = ${fmt(sc.dPE)} J`, 'sv-small pe-pe-text');
    s += answer(solved.invBase ? `Basement ΔPE_g = ${fmt(sc.dPE)} J` : 'ΔPE_g = ?');
    return frame(s);
  }

  Object.assign(window.Scene, { fracOf, dirScene, dirPic, dirMeters, PIC, PANEL_W, refDemo, refDemoLive, REF_UI, graph, problem, person, crate });
})();
