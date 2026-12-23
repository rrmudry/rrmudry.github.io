// Rubber Band Stretch Lab — crisp 760 x 520 SVG bench diagrams and Mastery Check pictures.
// Numbers live on the pictures, never buried in prose. Uses theme CSS tokens so Light, Dark, and Projector modes stay sharp.
(function () {
  const W = 760, H = 520;
  const HL = window.HL || window.HLcore;
  const SUB_RE = /\b(L|F|k|x|PE|W)_(0|1|2|3|s|g|eff|real|max|series)\b/g;

  const esc = s => String(s === null || s === undefined ? '' : s).replace(/[&<>"]/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]));
  const fmt = v => (HL ? HL.fmt(v) : String(v));

  function rich(str) {
    let out = '', last = 0, shifted = false;
    const s = String(str);
    s.replace(SUB_RE, (m, base, sub, idx) => {
      out += (shifted ? `<tspan dy="-5">${esc(s.slice(last, idx))}</tspan>` : esc(s.slice(last, idx))) + base;
      out += `<tspan dy="5" font-size="72%">${sub}</tspan>`;
      shifted = true;
      last = idx + m.length;
      return m;
    });
    const rest = s.slice(last);
    return out + (shifted ? `<tspan dy="-5">${esc(rest) || '&#8203;'}</tspan>` : esc(rest));
  }

  const text = (x, y, str, cls = '', anchor = 'middle', id = '') =>
    `<text x="${x}" y="${y}" class="sv-text ${cls}" text-anchor="${anchor}"${id ? ` id="${id}"` : ''}>${rich(str)}</text>`;

  function plate(x, y, str, cls = '', anchor = 'middle') {
    const w = String(str).replace(/_/g, '').length * 9.3 + 16;
    const left = anchor === 'middle' ? x - w / 2 : anchor === 'end' ? x - w : x;
    const cx = Math.max(4, Math.min(W - w - 4, left));
    return `<rect x="${cx}" y="${y - 18}" width="${w}" height="26" rx="6" class="sv-plate"/>${text(cx + w / 2, y, str, cls)}`;
  }

  function arrow(x1, y1, x2, y2, cls, width = 5) {
    const len = Math.hypot(x2 - x1, y2 - y1);
    if (len < 3) return '';
    const head = Math.min(width * 3.1, len * 0.6);
    const ux = (x2 - x1) / len, uy = (y2 - y1) / len;
    const bx = x2 - ux * head, by = y2 - uy * head;
    const nx = -uy * head * 0.55, ny = ux * head * 0.55;
    return `<g class="${cls}"><line x1="${x1}" y1="${y1}" x2="${bx}" y2="${by}" stroke-width="${width}" stroke-linecap="round"/><polygon points="${x2},${y2} ${bx + nx},${by + ny} ${bx - nx},${by - ny}"/></g>`;
  }

  function dim(x1, y1, x2, y2, label, cls = 'hl-x') {
    const horiz = Math.abs(y2 - y1) < Math.abs(x2 - x1);
    const bar = horiz ? (x, y) => `<line x1="${x}" y1="${y - 9}" x2="${x}" y2="${y + 9}"/>` : (x, y) => `<line x1="${x - 9}" y1="${y}" x2="${x + 9}" y2="${y}"/>`;
    const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
    return `<g class="${cls} hl-dim">${bar(x1, y1)}${bar(x2, y2)}<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/></g>`
      + plate(horiz ? mx : mx + 14, horiz ? my - 10 : my + 6, label, `${cls}-text`, horiz ? 'middle' : 'start');
  }

  const frame = (inner, cls = '') =>
    `<svg viewBox="0 0 ${W} ${H}" class="scene-svg ${cls}" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid meet"><rect x="0" y="0" width="${W}" height="${H}" class="sv-floor"/>${inner}</svg>`;

  function readouts(boxes = []) {
    return boxes.map((b, i) => {
      const x = 18 + i * 184;
      return `<rect x="${x}" y="14" width="174" height="54" rx="8" class="fl-box"/>`
        + text(x + 12, 34, b.label, 'sv-small fl-dim', 'start')
        + text(x + 12, 58, b.value, `fl-value ${b.cls || ''}`, 'start');
    }).join('');
  }

  // Ruler drawn horizontally from x0, pxPerCm pixels per cm, up to maxCm
  function drawRuler(x0, y, maxCm, pxPerCm) {
    const w = maxCm * pxPerCm + 14;
    let s = `<rect x="${x0 - 6}" y="${y}" width="${w}" height="44" rx="4" class="hl-ruler"/>`;
    for (let cm = 0; cm <= maxCm; cm++) {
      const rx = x0 + cm * pxPerCm;
      const major = cm % 5 === 0 || cm === 0;
      const th = major ? 16 : cm % 2 === 0 ? 11 : 7;
      s += `<line x1="${rx}" y1="${y}" x2="${rx}" y2="${y + th}" class="hl-ruler-tick ${major ? 'hl-ruler-major' : ''}"/>`;
      if (major || (maxCm <= 24 && cm % 2 === 0)) {
        s += `<text x="${rx}" y="${y + 34}" class="hl-ruler-num" text-anchor="middle">${cm}</text>`;
      }
    }
    s += `<text x="${x0 + maxCm * pxPerCm + 6}" y="${y + 34}" class="hl-ruler-num" text-anchor="start">cm</text>`;
    return s;
  }

  // Spring scale drawn horizontally pointing right, hook at hx, cy
  function drawScale(hx, cy, scaleMax, readingLabel = '? N', cls = 'hl-F') {
    const bodyX = hx + 24, bodyW = 148, bodyH = 44;
    let s = `<path d="M ${hx} ${cy} C ${hx - 10} ${cy - 8}, ${hx - 10} ${cy + 8}, ${hx} ${cy}" fill="none" stroke="var(--text-main)" stroke-width="3"/>`;
    s += `<line x1="${hx}" y1="${cy}" x2="${bodyX}" y2="${cy}" stroke="var(--text-main)" stroke-width="4"/>`;
    s += `<rect x="${bodyX}" y="${cy - bodyH / 2}" width="${bodyW}" height="${bodyH}" rx="10" class="hl-scale-body"/>`;
    s += `<rect x="${bodyX + 14}" y="${cy - 8}" width="${bodyW - 56}" height="16" rx="4" class="hl-scale-slot"/>`;
    s += `<rect x="${bodyX + 18}" y="${cy - 6}" width="38" height="12" rx="3" class="hl-scale-badge"/>`;
    s += `<text x="${bodyX + bodyW - 22}" y="${cy + 5}" class="sv-text sv-small fl-dim" text-anchor="middle">0–${scaleMax}N</text>`;
    s += `<path d="M ${bodyX + bodyW} ${cy - 10} H ${bodyX + bodyW + 14} a 10 10 0 0 1 0 20 H ${bodyX + bodyW}" fill="none" stroke="var(--text-main)" stroke-width="3.5"/>`;
    s += plate(bodyX + bodyW / 2, cy - 34, readingLabel, `${cls}-text`);
    return s;
  }

  // Rubber band loop(s) between ax (anchor) and hx (hook)
  function drawBands(ax, hx, cy, count, mode = 'parallel') {
    const cls = count === 1 ? 'hl-band1' : count === 2 ? (mode === 'series' ? 'hl-bands' : 'hl-band2') : 'hl-band3';
    if (mode === 'series') {
      const mx = (ax + hx) / 2;
      return `<ellipse cx="${(ax + mx) / 2}" cy="${cy}" rx="${(mx - ax) / 2}" ry="7" class="${cls}"/>`
        + `<ellipse cx="${(mx + hx) / 2}" cy="${cy}" rx="${(hx - mx) / 2}" ry="7" class="${cls}"/>`
        + `<circle cx="${mx}" cy="${cy}" r="5" fill="var(--bg-card)" stroke="var(--c-k)" stroke-width="3"/>`;
    }
    const offsets = count === 1 ? [0] : count === 2 ? [-9, 9] : [-14, 0, 14];
    return offsets.map(dy => `<ellipse cx="${(ax + hx) / 2}" cy="${cy + dy}" rx="${Math.max(10, (hx - ax) / 2)}" ry="5.5" class="${cls}"/>`).join('');
  }

  function safetyScene() {
    let s = `<rect x="20" y="90" width="720" height="295" rx="14" class="hl-bench"/>`;
    s += text(380, 56, 'Size #18 Rubber Band & Spring Scale Setup', 'fl-title');
    s += `<rect x="52" y="138" width="22" height="106" rx="5" class="hl-anchor"/>` + text(63, 126, 'Anchor', 'sv-small fl-dim');
    s += drawRuler(74, 240, 26, 17);
    s += drawBands(74, 305, 190, 1, 'parallel');
    s += drawScale(305, 190, 10, 'Pull slowly →', 'hl-F');
    s += arrow(500, 190, 590, 190, 'hl-F', 5);
    // Two safety/habit callout boxes at bottom
    s += `<rect x="28" y="405" width="340" height="92" rx="10" class="hl-safe-ok"/>`
      + text(46, 434, '✓ Good Data Habits', 'hl-k-text', 'start')
      + text(46, 460, '1. Pre-stretch band 3 times gently', 'sv-small', 'start')
      + text(46, 482, '2. Zero the scale flat on the desk', 'sv-small', 'start');
    s += `<rect x="392" y="405" width="340" height="92" rx="10" class="hl-safe-no"/>`
      + text(410, 434, '⚠ Safety Rule', '', 'start')
      + text(410, 460, 'NEVER let go while stretched!', 'sv-small', 'start')
      + text(410, 482, 'Always ease the scale back to 0 N.', 'sv-small', 'start');
    return frame(s);
  }

  function scalePickerScene(selectedMax) {
    const scales = [
      { max: 5, label: '0 – 5 N', sub: 'Best for 1 band (fine marks)', targets: '0.5, 1.0, 1.5, 2.0, 2.5 N' },
      { max: 10, label: '0 – 10 N', sub: 'Standard classroom scale', targets: '0.5, 1.0, 1.5, 2.0, 2.5 N' },
      { max: 30, label: '0 – 30 N', sub: 'Heavy-duty classroom scale', targets: '0.5, 1.0, 1.5, 2.0, 2.5 N' }
    ];
    let s = text(380, 52, 'Tap the spring scale at your lab station', 'fl-title');
    s += text(380, 82, 'Check the highest Newton (N) number printed on your scale.', 'sv-small fl-dim');
    scales.forEach((sc, i) => {
      const x = 34 + i * 238, y = 116, w = 216, h = 340, on = selectedMax === sc.max;
      s += `<g class="hl-scale-card ${on ? 'on' : ''}" data-scale="${sc.max}">`;
      s += `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="14" class="hl-sc-frame"/>`;
      // Vertical spring scale drawing
      const cx = x + w / 2;
      s += `<circle cx="${cx}" cy="${y + 34}" r="11" fill="none" stroke="var(--text-main)" stroke-width="3"/>`;
      s += `<rect x="${cx - 26}" y="${y + 46}" width="52" height="146" rx="8" class="hl-scale-body"/>`;
      s += `<rect x="${cx - 7}" y="${y + 62}" width="14" height="106" rx="4" class="hl-scale-slot"/>`;
      s += `<rect x="${cx - 10}" y="${y + 68}" width="20" height="8" rx="2" class="hl-scale-badge"/>`;
      s += `<line x1="${cx}" y1="${y + 192}" x2="${cx}" y2="${y + 216}" stroke="var(--text-main)" stroke-width="3.5"/>`;
      s += `<path d="M ${cx} ${y + 216} C ${cx - 10} ${y + 228}, ${cx + 12} ${y + 236}, ${cx + 8} ${y + 222}" fill="none" stroke="var(--text-main)" stroke-width="3"/>`;
      s += text(cx, y + 266, sc.label, 'fl-title hl-F-text');
      s += text(cx, y + 292, sc.sub, 'sv-small fl-dim');
      s += plate(cx, y + 322, `Pulls: ${sc.targets}`, 'sv-small');
      s += '</g>';
    });
    return frame(s);
  }

  function l0Scene(L0) {
    const px = 22, x0 = 96, L0val = L0 || 7.6;
    const endX = x0 + L0val * px;
    let s = `<rect x="20" y="96" width="720" height="330" rx="14" class="hl-bench"/>`;
    s += text(380, 52, 'Step 1: Measure Resting Length L_0 (at 0 N)', 'fl-title');
    s += `<rect x="74" y="156" width="22" height="96" rx="5" class="hl-anchor"/>` + text(85, 144, '0 cm', 'sv-small hl-x-text');
    s += drawRuler(x0, 250, 26, px);
    s += drawBands(x0, endX, 202, 1, 'parallel');
    s += drawScale(endX, 202, 10, '0 N (just taut)', 'hl-x');
    s += dim(x0, 152, endX, 152, L0 ? `L_0 = ${fmt(L0)} cm` : 'L_0 = ? cm', 'hl-x');
    s += text(380, 366, 'Pull just enough to remove slack — scale still reads 0 N.', 'sv-small fl-dim');
    s += text(380, 392, 'Read where the right end of the rubber band meets the cm ruler.', 'sv-small fl-dim');
    return frame(s);
  }

  function predictCompareScene() {
    let s = text(380, 48, 'Predict Before Testing: 1 Band vs. 2 Bands Side-by-Side', 'fl-title');
    // Top bench: 1 band
    s += `<rect x="30" y="88" width="700" height="175" rx="12" class="hl-bench"/>`;
    s += text(54, 120, 'Setup A: 1 Rubber Band (stretched 10 cm)', 'hl-F-text', 'start');
    s += `<rect x="54" y="144" width="20" height="76" rx="4" class="hl-anchor"/>`;
    s += drawBands(74, 330, 182, 1, 'parallel');
    s += drawScale(330, 182, 10, '2 N', 'hl-F');
    // Bottom bench: 2 bands side-by-side
    s += `<rect x="30" y="286" width="700" height="190" rx="12" class="hl-bench"/>`;
    s += text(54, 318, 'Setup B: 2 Identical Bands Side-by-Side (stretched 10 cm)', 'hl-F2-text', 'start');
    s += `<rect x="54" y="348" width="20" height="86" rx="4" class="hl-anchor"/>`;
    s += drawBands(74, 330, 391, 2, 'parallel');
    s += drawScale(330, 391, 10, '? N', 'hl-F2');
    return frame(s);
  }

  // Pull bench diagram for Measure (1-band, 2-band, series) and Predict & Test (3-band)
  // Force-first: spring scale shows target Force (N); ruler shows L_0 and ? cm stretch.
  function pullScene(o = {}) {
    const L0 = o.L0 || 7.6, scaleMax = o.scaleMax || 10;
    const count = o.count || 1, mode = o.mode || 'parallel';
    const px = mode === 'series' ? 14 : 18;
    const maxCm = mode === 'series' ? 36 : 28;
    const x0 = 96;
    const effL0 = mode === 'series' ? (o.L0s || L0 * 1.95) : L0;
    const visualStretch = o.visualX || (mode === 'series' ? 8 : count === 1 ? 7 : 5);
    const effL = effL0 + visualStretch;
    const l0Px = x0 + effL0 * px;
    const endPx = Math.min(x0 + maxCm * px - 10, x0 + effL * px);
    const cls = count === 1 ? 'hl-F' : mode === 'series' ? 'hl-k' : 'hl-F2';

    let s = readouts(o.boxes || []);
    s += `<rect x="20" y="90" width="720" height="398" rx="14" class="hl-bench"/>`;
    if (o.title) s += text(380, 122, o.title, 'fl-title');
    s += `<rect x="74" y="176" width="22" height="122" rx="5" class="hl-anchor"/>`;
    s += drawRuler(x0, 294, maxCm, px);
    // Resting mark L0
    s += `<line x1="${l0Px}" y1="186" x2="${l0Px}" y2="294" stroke="var(--c-x)" stroke-width="2" stroke-dasharray="4 4"/>`;
    s += `<circle cx="${l0Px}" cy="294" r="5" class="hl-pin"/>`;
    s += text(l0Px, 360, `${mode === 'series' ? 'L_0,s' : 'L_0'} = ${fmt(effL0)}`, 'sv-small hl-x-text');
    // Ruler pointer (read by student)
    s += `<line x1="${endPx}" y1="268" x2="${endPx}" y2="294" class="hl-pointer"/><polygon points="${endPx},294 ${endPx - 5},284 ${endPx + 5},284" class="hl-pointer-head"/>`;
    s += drawBands(x0, endPx, 236, count, mode);
    s += drawScale(endPx, 236, scaleMax, o.scaleLabel || `${fmt(o.targetF || 1)} N`, cls);
    s += dim(l0Px, 176, endPx, 176, o.stretchLabel || 'stretch x = ? cm', 'hl-x');
    s += dim(x0, 392, endPx, 392, o.totalLabel || 'total length L = ? cm', 'hl-x');
    s += text(380, 466, o.note || 'Pull steadily until the scale reaches the target Newtons (N), hold still, and read L (cm) on your ruler.', 'sv-small fl-dim');
    return frame(s);
  }

  // Pictures for Mastery Check items (numbers live on the SVG, never in prose)
  function quizProblem(it) {
    let s = '';
    if (it.kind === 'stretch') {
      const px = 22, x0 = 96;
      const xL0 = x0 + it.L0 * px, xL = x0 + it.L * px;
      s += `<rect x="24" y="80" width="712" height="360" rx="14" class="hl-bench"/>`;
      s += text(380, 118, 'Before & After Stretching on a Centimeter Ruler', 'fl-title');
      s += drawRuler(x0, 290, 26, px);
      s += `<line x1="${x0}" y1="165" x2="${x0}" y2="290" stroke="var(--text-dim)" stroke-width="2"/>`;
      s += drawBands(x0, xL0, 185, 1, 'parallel');
      s += text(xL0 + 12, 190, `resting L_0 = ${it.L0} cm`, 'sv-small fl-dim', 'start');
      s += drawBands(x0, xL, 245, 1, 'parallel');
      s += `<line x1="${xL}" y1="252" x2="${xL}" y2="290" class="hl-pointer"/>`;
      s += text(xL + 12, 252, `stretched L = ${it.L} cm`, 'hl-x-text', 'start');
      s += dim(xL0, 368, xL, 368, 'stretch x = ? m', 'hl-x');
    } else if (it.kind === 'hooke_F' || it.kind === 'hooke_F_cm' || it.kind === 'hooke_par_x') {
      const par = it.kind === 'hooke_par_x';
      s += `<rect x="24" y="88" width="712" height="340" rx="14" class="hl-bench"/>`;
      s += text(380, 128, par ? 'Two Identical Rubber Bands Side-by-Side' : 'Stretched Rubber Band on a Spring Scale', 'fl-title');
      s += `<rect x="74" y="200" width="24" height="110" rx="5" class="hl-anchor"/>`;
      s += drawBands(98, 410, 255, par ? 2 : 1, 'parallel');
      s += drawScale(410, 255, 20, par ? `F = ${it.F} N` : 'F = ? N', 'hl-F');
      s += plate(254, 184, par ? `each band: k_1 = ${it.k1} N/m` : `stiffness k = ${it.k} N/m`, 'hl-k-text');
      const xLbl = it.kind === 'hooke_F_cm' ? `stretch x = ${it.xcm} cm` : par ? 'stretch x = ? m' : `stretch x = ${fmt(it.x)} m`;
      s += dim(98, 336, 410, 336, xLbl, 'hl-x');
    } else if (it.kind === 'rev_work') {
      s += `<rect x="24" y="96" width="712" height="320" rx="14" class="hl-bench"/>`;
      s += text(380, 134, 'Pulling a Lab Cart Across a Smooth Track', 'fl-title');
      s += `<rect x="130" y="246" width="120" height="58" rx="8" fill="#d6a35c" stroke="#78350f" stroke-width="2"/>`;
      s += `<circle cx="156" cy="314" r="12" fill="var(--text-main)"/><circle cx="224" cy="314" r="12" fill="var(--text-main)"/>`;
      s += `<line x1="80" y1="326" x2="670" y2="326" stroke="var(--text-dim)" stroke-width="3"/>`;
      s += arrow(254, 275, 420, 275, 'hl-F', 6) + plate(340, 250, `F = ${it.F} N →`, 'hl-F-text');
      s += dim(190, 360, 560, 360, `distance d = ${it.d} m`, 'hl-x');
    } else if (it.kind === 'rev_hang') {
      s += `<rect x="24" y="70" width="712" height="390" rx="14" class="hl-bench"/>`;
      s += text(380, 108, 'Hanging a Mass Vertically (g = 10 m/s²)', 'fl-title');
      s += `<rect x="280" y="132" width="200" height="14" rx="4" class="hl-anchor"/>`;
      s += `<path d="M 380 146 l -14 14 l 28 16 l -28 16 l 28 16 l -28 16 l 14 14" fill="none" stroke="var(--c-k)" stroke-width="4.5" stroke-linejoin="round"/>`;
      s += `<rect x="336" y="238" width="88" height="66" rx="8" fill="#d6a35c" stroke="#78350f" stroke-width="2"/>`;
      s += text(380, 278, `m = ${it.m} kg`, 'fl-title');
      s += plate(490, 190, `k = ${it.k} N/m`, 'hl-k-text', 'start');
      s += dim(270, 146, 270, 238, 'stretch x = ? m', 'hl-x');
      s += text(380, 390, 'Use g = 10 m/s² to find the weight pulling down.', 'sv-small fl-dim');
    } else if (it.kind === 'rev_area') {
      // Shaded F vs x triangle for Honors energy review
      const spec = HL.specFor(0.5, it.F > 15 ? 25 : 20);
      return window.Scene.graph({
        spec,
        points: [{ x: 0, y: 0 }, { x: it.x, y: it.F }],
        line: [{ x: 0, y: 0 }, { x: it.x, y: it.F }],
        area: { x: it.x, y: it.F },
        note: `x = ${fmt(it.x)} m, F = ${it.F} N`
      });
    }
    return frame(s);
  }

  window.SceneKit = { W, H, fmt, text, plate, arrow, dim, frame, readouts, drawBands };
  window.Scene = Object.assign(window.Scene || {}, {
    safetyScene, scalePickerScene, l0Scene, predictCompareScene, pullScene, quizProblem
  });
})();
