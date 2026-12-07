// Kinetic Energy Crash Lab — everything drawn as SVG: the instrument panel beside the 3D view (truck scale dial, radar
// speed readout, impact energy meter), info cards over the 3D view, graphs, and the Mastery Check tables.
// Colors are fixed for the whole lesson: cyan = mass (m), amber = speed (v), green = kinetic energy (KE).
// The needle (#scaleNeedle) and the readouts (#radarText, #keText, #keBar) are changed by the app while a vehicle moves.

(function () {
  const W = 760, H = 520;
  const PANEL_X = 516;
  const DIAL = { cx: 638, cy: 122, R: 80 };
  const RADAR = { x: 532, y: 236, w: 212, h: 74 };
  const METER = { x: 532, y: 338, w: 212, h: 120 };
  const SUB_RE = /\b(PE|KE|F|m|v)_(g|net|max|1|2|0|new|old)\b/g;

  const esc = s => String(s).replace(/[&<>"]/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]));
  const fmt = v => window.FL.fmt(v);
  const rad = d => d * Math.PI / 180;
  function rich(str) {
    let out = '', last = 0, shifted = false;
    const s = String(str);
    s.replace(SUB_RE, (m, base, sub, idx) => {
      out += (shifted ? `<tspan dy="-5">${esc(s.slice(last, idx))}</tspan>` : esc(s.slice(last, idx))) + base;
      out += `<tspan dy="5" font-size="72%">${sub}</tspan>`;
      shifted = true; last = idx + m.length;
      return m;
    });
    const rest = s.slice(last);
    return out + (shifted ? `<tspan dy="-5">${esc(rest) || '&#8203;'}</tspan>` : esc(rest));
  }
  const text = (x, y, str, cls = '', anchor = 'middle', id = '') => `<text x="${x}" y="${y}" class="sv-text ${cls}" text-anchor="${anchor}"${id ? ` id="${id}"` : ''}>${rich(str)}</text>`;
  function plate(x, y, str, cls = '', anchor = 'middle') {
    const w = [...String(str).replace(/_/g, '')].length * 8.4 + 18;
    const left = anchor === 'middle' ? x - w / 2 : anchor === 'end' ? x - w : x;
    const cx = Math.max(4, Math.min(W - w - 4, left));
    return `<rect x="${cx}" y="${y - 18}" width="${w}" height="26" rx="6" class="sv-plate"/>${text(cx + w / 2, y, str, cls)}`;
  }
  const frame = (inner, cls = '') => `<svg viewBox="0 0 ${W} ${H}" class="scene-svg ${cls}" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid meet"><rect x="0" y="0" width="${W}" height="${H}" class="sv-floor"/>${inner}</svg>`;
  // A see-through frame: the 3D view shows through everywhere except the instrument panel
  const clear = (inner, cls = '') => `<svg viewBox="0 0 ${W} ${H}" class="scene-svg scene-over ${cls}" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid meet">${inner}</svg>`;

  // ---------- The truck scale: a 270° dial, angle in degrees clockwise from straight up ----------
  const sweep = (val, max) => -135 + 270 * (Math.max(0, Math.min(max * 1.01, val)) / max);
  const onDial = (D, a, r) => ({ x: D.cx + r * Math.sin(rad(a)), y: D.cy - r * Math.cos(rad(a)) });
  function scaleDial(o) {
    const D = DIAL, F = window.FL.SCALE;
    let s = `<circle cx="${D.cx}" cy="${D.cy}" r="${D.R + 9}" class="kc-rim"/><circle cx="${D.cx}" cy="${D.cy}" r="${D.R}" class="kc-face"/>`;
    const n = Math.round(F.max / F.minor);
    for (let i = 0; i <= n; i++) {
      const v = i * F.minor, isLab = v % F.label === 0, isMid = !isLab && v % F.mid === 0;
      const a = sweep(v, F.max), p = onDial(D, a, D.R - 3), q = onDial(D, a, D.R - 3 - (isLab ? 16 : isMid ? 11 : 6));
      s += `<line x1="${p.x.toFixed(1)}" y1="${p.y.toFixed(1)}" x2="${q.x.toFixed(1)}" y2="${q.y.toFixed(1)}" class="kc-tick${isLab ? ' kc-tick-major' : isMid ? ' kc-tick-mid' : ''}"/>`;
      if (isLab) { const t = onDial(D, a, D.R - 33); s += text(t.x.toFixed(1), (t.y + 5).toFixed(1), String(v), 'kc-num'); }
    }
    s += text(D.cx, D.cy + 40, 'kg', 'kc-unit');
    s += `<g id="scaleNeedle" transform="rotate(${sweep(o.m || 0, F.max).toFixed(2)} ${D.cx} ${D.cy})"><line x1="${D.cx}" y1="${D.cy + 14}" x2="${D.cx}" y2="${D.cy - D.R + 9}" class="kc-needle"/></g><circle cx="${D.cx}" cy="${D.cy}" r="7" class="kc-hub"/>`;
    s += text(D.cx, 22, 'Truck scale (kg)', 'kc-title kc-m-text');
    if (o.coach) {
      const p = onDial(D, sweep(1000, F.max), D.R + 6);
      s += plate(PANEL_X - 10, D.cy - 52, 'small mark = 100 kg', 'sv-small kc-coach', 'end') + `<line x1="${PANEL_X - 10}" y1="${D.cy - 58}" x2="${p.x.toFixed(1)}" y2="${p.y.toFixed(1)}" class="kc-coach-line"/>`;
    }
    return s;
  }
  // Radar speed sign readout: digital, m/s
  function radarBox(o) {
    const R = RADAR;
    return `<rect x="${R.x}" y="${R.y}" width="${R.w}" height="${R.h}" rx="10" class="kc-led-box"/>`
      + text(R.x + R.w / 2, R.y - 8, 'Radar speed sign (m/s)', 'kc-title kc-v-text')
      + `<text x="${R.x + R.w / 2}" y="${R.y + 52}" class="sv-text kc-led kc-led-v" text-anchor="middle" id="radarText">${esc(o.radar || '– –')}</text>`;
  }
  // Impact energy meter: digital, joules, holds the biggest value from the crash
  function meterBox(o) {
    const M = METER, frac = Math.max(0, Math.min(1, o.keFrac || 0));
    return `<rect x="${M.x}" y="${M.y}" width="${M.w}" height="${M.h}" rx="10" class="kc-led-box"/>`
      + text(M.x + M.w / 2, M.y - 8, 'Impact energy meter (J)', 'kc-title kc-ke-text')
      + `<text x="${M.x + M.w / 2}" y="${M.y + 56}" class="sv-text kc-led kc-led-ke" text-anchor="middle" id="keText">${esc(o.KE || '– – –')}</text>`
      + `<rect x="${M.x + 14}" y="${M.y + 74}" width="${M.w - 28}" height="14" rx="7" class="kc-bar-bg"/>`
      + `<rect x="${M.x + 14}" y="${M.y + 74}" width="${((M.w - 28) * frac).toFixed(1)}" height="14" rx="7" class="kc-bar" id="keBar"/>`
      + text(M.x + M.w / 2, M.y + 108, 'holds the last crash reading', 'sv-small kc-dim');
  }
  function coachKE() {
    return plate(PANEL_X - 10, METER.y + 44, 'energy meter: copy every digit', 'sv-small kc-coach', 'end') + `<line x1="${PANEL_X - 10}" y1="${METER.y + 38}" x2="${METER.x + 6}" y2="${METER.y + 40}" class="kc-coach-line"/>`;
  }

  // ---------- The panel over the 3D view ----------
  // o = { m, radar, KE, keFrac, chips: [text], banner: { text, cls }, coach, coachKE, cards: [{label, value}], extra, noPanel }
  function panel(o) {
    let s = '';
    if (!o.noPanel) s += `<rect x="${PANEL_X}" y="-400" width="${W - PANEL_X + 800}" height="${H + 800}" class="kc-panel" id="panelRect"/>` + scaleDial(o) + radarBox(o) + meterBox(o);
    (o.chips || []).forEach((c, i) => { s += plate(10, 26 + i * 32, c, 'sv-small kc-chip', 'start'); });
    if (o.cards && o.cards.length) s += cards(o.cards, o.chips ? o.chips.length : 0);
    if (o.coach) s += coachKE();
    s += `<g id="runBanner">${o.banner ? plate((o.noPanel ? W : PANEL_X) / 2, H - 16, o.banner.text, `kc-banner ${o.banner.cls || ''}`) : ''}</g>`;
    return clear(s + (o.extra || ''));
  }
  // Info cards stacked on the left of the 3D view: the numbers a problem needs
  function cards(list, skip = 0) {
    const y0 = 16 + skip * 32;
    const wide = Math.max(...list.map(c => [...`${c.label}${c.value}`].length)) * 8.6 + 40;
    const w = Math.min(PANEL_X - 24, Math.max(220, wide));
    let s = `<rect x="10" y="${y0}" width="${w}" height="${list.length * 36 + 14}" rx="10" class="kc-card"/>`;
    list.forEach((c, i) => {
      const y = y0 + 32 + i * 36;
      s += text(24, y, `${c.label}:`, 'sv-small kc-dim', 'start') + text(w - 2, y, c.value, `kc-card-val ${c.cls || ''}`, 'end');
    });
    return s;
  }

  // ---------- Two vehicles head to head (the prediction) ----------
  function duel(o) {
    let s = text(W / 2, 40, o.title || 'Which one hits the barrier with more energy?', 'kc-title-big');
    [o.a, o.b].forEach((c, i) => {
      const x = i === 0 ? 70 : 410, on = o.pick === c.id;
      s += `<g class="kc-pick ${on ? 'kc-pick-on' : ''} ${o.clickable ? 'fl-click' : ''}" data-pick="${c.id}">`
        + `<rect x="${x}" y="80" width="280" height="300" rx="18" class="kc-pick-card"/>`
        + text(x + 140, 186, c.icon, 'kc-pick-icon')
        + text(x + 140, 236, c.name, 'kc-pick-name')
        + plate(x + 140, 288, `mass: ${fmt(c.m)} kg`, 'kc-m-text')
        + plate(x + 140, 330, `speed: ${fmt(c.v)} m/s`, 'kc-v-text')
        + (o.results && o.results[c.id] !== undefined ? plate(x + 140, 368, `KE: ${fmt(o.results[c.id])} J`, 'kc-ke-text') : '')
        + '</g>';
    });
    if (o.pickSame !== undefined) s += `<g class="kc-pick ${o.pick === 'same' ? 'kc-pick-on' : ''} ${o.clickable ? 'fl-click' : ''}" data-pick="same"><rect x="280" y="404" width="200" height="56" rx="14" class="kc-pick-card"/>${text(380, 439, '🟰 the same', 'kc-pick-name')}</g>`;
    if (o.note) s += plate(W / 2, H - 14, o.note, 'sv-small');
    return frame(s);
  }

  // ---------- Graphs ----------
  // o = { spec, points: [{ x, y, label, cls, i }], guide, miss, line: [p, q], slopeLine: s (through 0), curve: k (k × x²), note, clickable }
  function graph(o) {
    const { spec } = o, b = spec.box, px = (x, y) => window.FL.toPx(spec, x, y);
    let s = `<rect x="${b.x0}" y="${b.y1}" width="${b.x1 - b.x0}" height="${b.y0 - b.y1}" class="fl-plot"/>`;
    for (let i = 1; i * spec.x.minor <= spec.x.max + 1e-9; i++) {
      const v = i * spec.x.minor, major = Math.abs(v / spec.x.step - Math.round(v / spec.x.step)) < 1e-6, X = px(v, 0).x.toFixed(1);
      s += `<line x1="${X}" y1="${b.y0}" x2="${X}" y2="${b.y1}" class="${major ? 'fl-grid-major' : 'fl-grid-minor'}"/>`;
      if (major) s += text(X, b.y0 + 22, fmt(v), 'sv-small');
    }
    s += text(b.x0 - 10, b.y0 + 22, '0', 'sv-small', 'end');
    for (let i = 1; i * spec.y.minor <= spec.y.max + 1e-9; i++) {
      const v = i * spec.y.minor, major = Math.abs(v / spec.y.step - Math.round(v / spec.y.step)) < 1e-6, Y = px(0, v).y.toFixed(1);
      s += `<line x1="${b.x0}" y1="${Y}" x2="${b.x1}" y2="${Y}" class="${major ? 'fl-grid-major' : 'fl-grid-minor'}"/>`;
      if (major) s += text(b.x0 - 8, Number(Y) + 5, fmt(v), 'sv-small', 'end');
    }
    s += `<path d="M ${b.x0} ${b.y1} V ${b.y0} H ${b.x1}" class="fl-axis"/>`;
    if (!o.hideLabels) {
      s += text((b.x0 + b.x1) / 2, H - 18, spec.x.label, `fl-axis-label ${spec.x.key === 'm' ? 'kc-m-text' : 'kc-v-text'}`);
      s += `<text transform="translate(22 ${(b.y0 + b.y1) / 2}) rotate(-90)" class="sv-text fl-axis-label kc-ke-text" text-anchor="middle">${rich(spec.y.label)}</text>`;
    }
    if (o.guide) { const g = px(o.guide.x, o.guide.y); s += `<path d="M ${g.x} ${b.y0} V ${g.y} H ${b.x0}" class="fl-guide"/>`; }
    if (typeof o.curve === 'number') {
      const pts = [];
      for (let i = 0; i <= 100; i++) { const x = (spec.x.max * i) / 100, y = o.curve * x * x; if (y <= spec.y.max * 1.001) pts.push(px(x, y)); }
      s += `<polyline points="${pts.map(p => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ')}" class="fl-fit"/>`;
    }
    if (typeof o.slopeLine === 'number') {
      const xb = Math.min(spec.x.max, spec.y.max / o.slopeLine), A = px(0, 0), B = px(xb, o.slopeLine * xb);
      s += `<line x1="${A.x}" y1="${A.y}" x2="${B.x.toFixed(1)}" y2="${B.y.toFixed(1)}" class="fl-fit"/>`;
    }
    if (o.line) {
      const [p, q] = o.line, m = (q.y - p.y) / (q.x - p.x), y0 = p.y - m * p.x;
      const xa = Math.max(0, m > 0 && y0 < 0 ? -y0 / m : 0), xb = Math.min(spec.x.max, m > 0 ? (spec.y.max - y0) / m : spec.x.max);
      const A = px(xa, y0 + m * xa), B = px(xb, y0 + m * xb);
      s += `<line x1="${A.x.toFixed(1)}" y1="${A.y.toFixed(1)}" x2="${B.x.toFixed(1)}" y2="${B.y.toFixed(1)}" class="fl-fit"/>`;
      if (o.showTriangle) {
        const P = px(p.x, p.y), Q = px(q.x, q.y);
        s += `<path d="M ${P.x} ${P.y} H ${Q.x} V ${Q.y}" class="fl-tri"/>` + plate((P.x + Q.x) / 2, P.y + 24, 'run', 'sv-small') + plate(Q.x + 34, (P.y + Q.y) / 2, 'rise', 'sv-small');
      }
    }
    (o.points || []).forEach(pt => {
      const c = px(pt.x, pt.y), big = pt.cls === 'fl-pt-new';
      const data = pt.i !== undefined ? ` data-pt="${pt.i}"` : '';
      s += `<circle cx="${c.x.toFixed(1)}" cy="${c.y.toFixed(1)}" r="${big ? 9 : 7}" class="fl-pt ${pt.cls || ''}"${data}/>`;
    });
    (o.points || []).filter(pt => pt.label).forEach(pt => { const c = px(pt.x, pt.y); s += plate(Math.min(c.x + 14, b.x1 - 120), c.y - 14, pt.label, 'sv-small fl-pt-label', 'start'); });
    if (o.miss) s += `<path d="M ${o.miss.x - 7} ${o.miss.y - 7} l 14 14 m 0 -14 l -14 14" class="fl-miss"/>`;
    if (o.note) s += plate(b.x0 + 14, b.y1 + 26, o.note, 'sv-small', 'start');
    return frame(s + (o.extra || ''), o.clickable ? 'fl-click fl-cross' : '');
  }

  // ---------- A small data table drawn as a picture (Mastery Check) ----------
  function dataTable(o) {
    const cols = o.head.length, cw = Math.min(230, 680 / cols), x0 = (W - cw * cols) / 2, rh = 58, y0 = 120;
    let s = text(W / 2, 70, o.title, 'kc-title-big');
    [o.head].concat(o.rows).forEach((row, r) => row.forEach((cell, c) => {
      s += `<rect x="${x0 + c * cw}" y="${y0 + r * rh}" width="${cw}" height="${rh}" class="${r === 0 ? 'fl-cell-head' : 'fl-cell'}"/>${text(x0 + c * cw + cw / 2, y0 + r * rh + 36, cell, r === 0 ? 'sv-small' : 'kc-value')}`;
    }));
    return frame(s);
  }

  // ---------- Periods 1–3: how many times as big, seen as blocks (no division) ----------
  // The smaller trial's energy is one block. The bigger trial's bar is built from copies of that block, to count.
  function blocks(o) {
    const base = 456, top = 110, a = o.a, b = o.b, unit = (base - top) / Math.max(b.KE, a.KE);
    const ha = a.KE * unit, n = Math.floor(b.KE / a.KE + 1e-9), rest = b.KE - n * a.KE;
    const AX = 150, BX = 450, BW = 170;
    let s = text(W / 2, 40, o.title || 'How many of the small block make the big bar?', 'kc-title-big');
    s += text(W / 2, 72, `1 block = Trial ${a.n}'s energy = ${fmt(a.KE)} J`, 'kc-ke-text kc-title');
    s += `<line x1="70" y1="${base}" x2="${W - 70}" y2="${base}" class="fl-axis"/>`;
    s += `<rect x="${AX}" y="${(base - ha).toFixed(1)}" width="${BW}" height="${ha.toFixed(1)}" rx="4" class="kc-block"/>`;
    for (let i = 0; i < n; i++) {
      const y = base - (i + 1) * ha;
      s += `<rect x="${BX}" y="${y.toFixed(1)}" width="${BW}" height="${ha.toFixed(1)}" rx="4" class="kc-block ${i % 2 ? 'kc-block-alt' : ''}"/>`;
    }
    if (rest > a.KE * 0.01) s += `<rect x="${BX}" y="${(base - n * ha - rest * unit).toFixed(1)}" width="${BW}" height="${(rest * unit).toFixed(1)}" rx="4" class="kc-block kc-block-part"/>`;
    s += text(AX + BW / 2, base + 26, `Trial ${a.n}: ${a.label}`, 'kc-dim') + text(AX + BW / 2, base - ha - 10, `${fmt(a.KE)} J`, 'kc-ke-text kc-value');
    s += text(BX + BW / 2, base + 26, `Trial ${b.n}: ${b.label}`, 'kc-dim') + text(BX + BW / 2, top - 10, `${fmt(b.KE)} J`, 'kc-ke-text kc-value');
    return frame(s);
  }

  window.Scene = { W, H, PANEL_X, DIAL, RADAR, METER, sweep, panel, cards, duel, graph, dataTable, blocks, plate, text, frame, clear, rich };
})();
