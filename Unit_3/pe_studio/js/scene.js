// Gravitational Potential Energy Studio — the hoist bay, mass scale dial, vertical tape measure, and energy meter.
// Drawn as SVG so it stays sharp on a projector.
// Colors are fixed for the whole lesson: cyan = mass/weight (m, F_g), amber = height (h), emerald = PE_g, violet = datum (h = 0).

(function () {
  const W = 760, H = 520;
  // Vertical hoist bay on the left (x = 12..394), instrument console on the right (x = 404..748)
  const TRK = { x0: 88, floor: 488, pxm: 40, crateX: 162, crateW: 68, crateH: 44, pulleyX: 196, pulleyY: 88, pulleyR: 15 };
  const DIALG = { cx: 492, cy: 158, R: 66 };       // mass scale dial 0..10 kg
  const LOUPE = { cx: 668, cy: 158, r: 50, zoom: 2.4 };
  const TAPEZ = { x: 418, y: 266, w: 156, h: 132, zoom: 2.2 };
  const METER = { x: 586, y: 266, w: 150, h: 132 };
  const SUB_RE = /\b(PE|F|W|a|v|d|h|E)_(net|max|push|pull|hand|lift|par|total|f|g|N|0|1|2|i)\b/g;

  const esc = s => String(s).replace(/[&<>"]/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]));
  const fmt = v => window.PE.fmt(v);
  const rad = d => d * Math.PI / 180;

  // Real subscripts inside SVG text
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
  const text = (x, y, str, cls = '', anchor = 'middle', id = '') => `<text x="${x}" y="${y}" class="sv-text ${cls}" text-anchor="${anchor}"${id ? ` id="${id}"` : ''}>${rich(str)}</text>`;

  function plate(x, y, str, cls = '', anchor = 'middle') {
    const w = String(str).replace(/_/g, '').length * 9.2 + 14;
    const left = anchor === 'middle' ? x - w / 2 : anchor === 'end' ? x - w : x;
    const cx = Math.max(4, Math.min(W - w - 4, left));
    return `<rect x="${cx}" y="${y - 18}" width="${w}" height="26" rx="6" class="sv-plate"/>${text(cx + w / 2, y, str, cls)}`;
  }

  function arrow(x1, y1, x2, y2, cls, width = 5) {
    const len = Math.hypot(x2 - x1, y2 - y1);
    if (len < 3) return '';
    const head = Math.min(width * 3.2, len * 0.6);
    const ux = (x2 - x1) / len, uy = (y2 - y1) / len;
    const bx = x2 - ux * head, by = y2 - uy * head;
    const nx = -uy * head * 0.55, ny = ux * head * 0.55;
    return `<g class="${cls}"><line x1="${x1}" y1="${y1}" x2="${bx}" y2="${by}" stroke-width="${width}" stroke-linecap="round"/><polygon points="${x2},${y2} ${bx + nx},${by + ny} ${bx - nx},${by - ny}"/></g>`;
  }

  function dim(x1, y1, x2, y2, label, cls = 'pe-h') {
    const horiz = Math.abs(y2 - y1) < Math.abs(x2 - x1);
    const bar = horiz ? (x, y) => `<line x1="${x}" y1="${y - 9}" x2="${x}" y2="${y + 9}"/>` : (x, y) => `<line x1="${x - 9}" y1="${y}" x2="${x + 9}" y2="${y}"/>`;
    const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
    return `<g class="${cls} pe-dim">${bar(x1, y1)}${bar(x2, y2)}<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/></g>`
      + plate(horiz ? mx : mx + 12, horiz ? my + 26 : my + 6, label, `${cls}-text`, horiz ? 'middle' : 'start');
  }

  const frame = (inner, cls = '') => `<svg viewBox="0 0 ${W} ${H}" class="scene-svg ${cls}" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid meet"><rect x="0" y="0" width="${W}" height="${H}" class="sv-floor"/>${inner}</svg>`;

  function bayBackdrop(w, floor, topY = 0) {
    const colXs = [28, Math.round(w * 0.5), w - 28];
    let s = '';
    colXs.forEach(cx => { s += `<rect x="${cx - 6}" y="${topY}" width="12" height="${Math.max(0, floor - topY)}" class="pe-bay-wall"/>`; });
    const ty = topY + 12;
    if (ty + 20 < floor) {
      s += `<line x1="0" y1="${ty}" x2="${w}" y2="${ty}" class="pe-bay-truss"/><line x1="0" y1="${ty + 16}" x2="${w}" y2="${ty + 16}" class="pe-bay-truss"/>`;
      let zig = '';
      for (let x = 0; x < w; x += 34) zig += `M ${x} ${ty + 16} L ${x + 17} ${ty} L ${x + 34} ${ty + 16} `;
      s += `<path d="${zig}" class="pe-bay-truss"/>`;
    }
    s += `<rect x="0" y="${floor}" width="${w}" height="6" class="pe-hazard"/>`;
    return s;
  }

  // ---------- Mass scale dial: 0 to 10 kg, small marks every 0.2 kg ----------
  const dialAngle = m => -135 + 270 * (Math.max(0, Math.min(10.2, m)) / 10);
  const onDial = (m, r) => { const a = rad(dialAngle(m)); return { x: DIALG.cx + r * Math.sin(a), y: DIALG.cy - r * Math.cos(a) }; };
  function dial(m, coach) {
    const { cx, cy, R } = DIALG;
    let s = text(cx, cy - R - 18, 'Mass scale (kg)', 'fl-title pe-m-text');
    s += `<circle cx="${cx}" cy="${cy}" r="${R + 7}" class="fl-dial-rim"/><circle cx="${cx}" cy="${cy}" r="${R}" class="fl-dial-face"/><g id="dialG">`;
    for (let i = 0; i <= 50; i++) {
      const val = i * 0.2;
      const major = i % 5 === 0, mid = false;
      const p = onDial(val, R - 2), q = onDial(val, R - (major ? 16 : mid ? 12 : 8));
      s += `<line x1="${p.x.toFixed(1)}" y1="${p.y.toFixed(1)}" x2="${q.x.toFixed(1)}" y2="${q.y.toFixed(1)}" class="fl-tick${major ? ' fl-tick-major' : ''}"/>`;
      if (major) {
        const t = onDial(val, R - 27);
        s += text(t.x.toFixed(1), (t.y + 5).toFixed(1), String(Math.round(val)), 'fl-dial-num');
      }
    }
    s += `<g id="needle" transform="rotate(${dialAngle(m || 0)} ${cx} ${cy})"><line x1="${cx}" y1="${cy + 12}" x2="${cx}" y2="${cy - R + 9}" class="fl-needle"/></g></g><circle cx="${cx}" cy="${cy}" r="6" class="fl-needle-hub"/>`;
    s += text(cx, cy + 46, 'kilograms', 'sv-small fl-dim');
    if (coach) s += plate(cx + 80, cy + R + 16, 'each small mark = 0.2 kg', 'sv-small fl-coach');

    const L = LOUPE;
    s += text(L.cx, L.cy - L.r - 12, '🔍 needle close-up', 'sv-small fl-dim');
    s += `<clipPath id="loupeClip"><circle cx="${L.cx}" cy="${L.cy}" r="${L.r}"/></clipPath><circle cx="${L.cx}" cy="${L.cy}" r="${L.r}" class="fl-dial-face"/>`
      + `<g clip-path="url(#loupeClip)"><use id="loupeUse" href="#dialG" transform="${loupeTransform(m || 0)}"/>`
      + `<line x1="${L.cx - L.r}" y1="${L.cy}" x2="${L.cx + L.r}" y2="${L.cy}" class="pe-loupe-cross"/>`
      + `<line x1="${L.cx}" y1="${L.cy - L.r}" x2="${L.cx}" y2="${L.cy + L.r}" class="pe-loupe-cross"/></g>`
      + `<circle cx="${L.cx}" cy="${L.cy}" r="${L.r}" class="fl-loupe-rim"/>`;
    return s;
  }
  const loupeTransform = m => {
    const t = onDial(m, DIALG.R - 10);
    return `translate(${LOUPE.cx} ${LOUPE.cy}) scale(${LOUPE.zoom}) translate(${(-t.x).toFixed(2)} ${(-t.y).toFixed(2)})`;
  };

  // ---------- Vertical tape measure: 0 to 8 m, small marks every 0.1 m ----------
  const yAt = h => TRK.floor - h * TRK.pxm;
  function tape() {
    const x = TRK.x0 - 24, w = 34, yTop = yAt(8) - 10, yBot = yAt(0) + 10;
    let s = `<rect x="${x}" y="${yTop}" width="${w}" height="${yBot - yTop}" rx="3" class="pe-tape"/>`;
    for (let i = 0; i <= 80; i++) {
      const y = yAt(i / 10).toFixed(1), major = i % 10 === 0, mid = i % 5 === 0;
      s += `<line x1="${x + w}" y1="${y}" x2="${x + w - (major ? 16 : mid ? 11 : 7)}" y2="${y}" class="pe-tape-tick${major ? ' major' : ''}"/>`;
      if (major) s += `<text x="${x + 12}" y="${Number(y) + 4.5}" class="sv-text pe-tape-num" text-anchor="middle">${i / 10}</text>`;
    }
    return s + `<text x="${x + 12}" y="${yTop - 4}" class="sv-text pe-tape-num" text-anchor="middle">m</text>`;
  }

  // Hoisted crate, cable, pulley, and red pointer onto the vertical tape. #mover shifts up by -h*pxm.
  function mover(h) {
    const { floor, crateX: cx, crateW: cw, crateH: ch, pulleyX: px, pulleyY: py } = TRK;
    const hy = yAt(h || 0), topY = hy - ch;
    let s = '';
    // Cable from pulley down to crate top center
    s += `<line id="cable" x1="${px}" y1="${py}" x2="${cx + cw / 2}" y2="${topY}" class="pe-strap"/>`;
    // Moving crate group
    s += `<g id="mover" transform="${moverTransform(h || 0)}">`;
    s += `<rect x="${cx}" y="${floor - ch}" width="${cw}" height="${ch}" rx="4" class="pe-crate"/>`
      + `<path d="M ${cx} ${floor - ch} L ${cx + cw} ${floor} M ${cx + cw} ${floor - ch} L ${cx} ${floor}" class="pe-crate-x"/>`
      + `<rect x="${cx + 4}" y="${floor - ch + 4}" width="${cw - 8}" height="${ch - 8}" rx="2" class="pe-crate-trim"/>`
      + `<circle cx="${cx + cw / 2}" cy="${floor - ch}" r="4.5" class="pe-hand"/>`;
    // Red pointer at bottom edge of crate extending left to the vertical tape
    const tx = TRK.x0 + 10;
    s += `<line x1="${cx}" y1="${floor}" x2="${tx + 12}" y2="${floor}" class="pe-pointer"/><polygon points="${tx},${floor} ${tx + 12},${floor - 5} ${tx + 12},${floor + 5}" class="pe-pointer-head"/>`;
    s += '</g>';
    return s;
  }
  const moverTransform = h => `translate(0 ${(-h * TRK.pxm).toFixed(2)})`;
  const tapeTransform = h => `translate(${TAPEZ.x + TAPEZ.w / 2 + 12} ${TAPEZ.y + TAPEZ.h / 2}) scale(${TAPEZ.zoom}) translate(${-(TRK.x0 - 4)} ${(-yAt(h)).toFixed(2)})`;

  // ---------- Digital energy meter in joules ----------
  function peMeter(valText, label) {
    const m = METER;
    return `<rect x="${m.x}" y="${m.y}" width="${m.w}" height="${m.h}" rx="12" class="pe-meter"/>`
      + text(m.x + m.w / 2, m.y + 24, label || 'PE_g meter', 'fl-title pe-pe-text')
      + `<rect x="${m.x + 10}" y="${m.y + 38}" width="${m.w - 20}" height="54" rx="8" class="pe-meter-screen"/>`
      + `<text x="${m.x + m.w - 16}" y="${m.y + 73}" class="sv-text pe-meter-val" text-anchor="end" id="meterVal">${esc(valText)}</text>`
      + text(m.x + m.w / 2, m.y + 114, 'joules (J)', 'sv-small fl-dim');
  }
  const meterText = v => `${(Math.round(v * 10) / 10).toFixed(1).replace('-', '−')} J`;

  function readouts(list) {
    return list.map((b, i) => {
      const x = 16 + i * 250;
      return `<rect x="${x}" y="10" width="238" height="36" rx="10" class="fl-box"/>${text(x + 11, 34, b.label, 'sv-small fl-dim', 'start')}<text x="${x + 228}" y="35" class="sv-text fl-value" text-anchor="end"${b.id ? ` id="${b.id}"` : ''}>${esc(b.value)}</text>`;
    }).join('');
  }

  // From the h = 0 line to the bottom of the crate, which can be below the line in the open lab
  function heightDimInner(h, zero = 0) {
    if (Math.abs((h || 0) - zero) <= 0.05) return '';
    const x = 276, yTop = yAt(Math.max(h, zero)), yBot = yAt(Math.min(h, zero)), mid = (yTop + yBot) / 2;
    const ah = Math.min(9, (yBot - yTop) * 0.25);
    return `<line x1="${TRK.crateX + TRK.crateW + 2}" y1="${yAt(h).toFixed(1)}" x2="${x - 10}" y2="${yAt(h).toFixed(1)}" class="pe-h-ext"/>`
      + `<g class="pe-h pe-dim">`
      + `<line x1="${x - 9}" y1="${yTop.toFixed(1)}" x2="${x + 9}" y2="${yTop.toFixed(1)}"/>`
      + `<line x1="${x - 9}" y1="${yBot}" x2="${x + 9}" y2="${yBot}"/>`
      + `<line x1="${x}" y1="${(yTop + ah).toFixed(1)}" x2="${x}" y2="${(yBot - ah).toFixed(1)}"/>`
      + `<polygon points="${x},${yTop.toFixed(1)} ${x - 5},${(yTop + ah).toFixed(1)} ${x + 5},${(yTop + ah).toFixed(1)}"/>`
      + `<polygon points="${x},${yBot} ${x - 5},${(yBot - ah).toFixed(1)} ${x + 5},${(yBot - ah).toFixed(1)}"/>`
      + `</g>`
      + plate(x + 12, mid + 6, 'h', 'pe-h-text', 'start');
  }

  // ---------- Main apparatus bay ----------
  // o = { rig, h, m, PE, stop, boxes, coach, hint, meterLabel, revealWorld }
  function lab(o) {
    const h = o.h || 0, zero = (o.rig || {}).zero || 0;
    let s = bayBackdrop(394, TRK.floor, 52);
    s += readouts(o.boxes || []);
    // Hoist tower frame
    s += `<rect x="128" y="64" width="10" height="${TRK.floor - 64}" class="pe-mast"/><rect x="344" y="64" width="10" height="${TRK.floor - 64}" class="pe-mast"/>`
      + `<rect x="126" y="64" width="230" height="10" class="pe-beam"/>`
      + `<circle cx="${TRK.pulleyX}" cy="${TRK.pulleyY}" r="${TRK.pulleyR}" class="pe-pulley"/><circle cx="${TRK.pulleyX}" cy="${TRK.pulleyY}" r="4" class="pe-hand"/>`;
    // Floor & h = 0 violet datum
    s += `<rect x="0" y="${TRK.floor}" width="394" height="${H - TRK.floor}" class="pe-ground"/><line x1="0" y1="${TRK.floor}" x2="394" y2="${TRK.floor}" class="pe-floor-line"/>`;
    s += `<line x1="48" y1="${yAt(zero)}" x2="340" y2="${yAt(zero)}" class="pe-datum"/>`;
    s += plate(312, yAt(zero) + 22, 'h = 0 m', 'sv-small pe-ref-text');

    // Clean labeled height dimension arrow (updates live during hoist animation)
    s += `<g id="heightDim">${heightDimInner(h, zero)}</g>`;

    s += `<g id="trackG">${tape()}`;
    if (typeof o.stop === 'number') {
      const sy = yAt(o.stop).toFixed(1);
      s += `<g id="stopCone" transform="translate(0 ${sy})"><polygon points="116,0 132,-7 132,7" class="pe-cone"/></g>`;
    }
    s += mover(h) + '</g>';

    // Right console
    s += `<rect x="404" y="54" width="344" height="454" rx="14" class="pe-console"/>`;
    s += dial(o.m || 0, o.coach);
    const Z = TAPEZ;
    s += text(Z.x + Z.w / 2, Z.y - 10, '🔍 tape at pointer', 'sv-small fl-dim');
    s += `<clipPath id="tapeClip"><rect x="${Z.x}" y="${Z.y}" width="${Z.w}" height="${Z.h}" rx="10"/></clipPath><rect x="${Z.x}" y="${Z.y}" width="${Z.w}" height="${Z.h}" rx="10" class="fl-dial-face"/>`
      + `<g clip-path="url(#tapeClip)"><use id="tapeUse" href="#trackG" transform="${tapeTransform(h)}"/></g><rect x="${Z.x}" y="${Z.y}" width="${Z.w}" height="${Z.h}" rx="10" class="fl-loupe-rim"/>`;
    if (o.coach) s += plate(Z.x + Z.w / 2, Z.y + Z.h + 18, 'each small mark = 0.1 m', 'sv-small fl-coach');
    s += peMeter(meterText(o.PE || 0), o.meterLabel);

    // Status plaque at bottom of right console (never reveals mystery g on Honors during Measure!)
    const rig = o.rig || { g: 10, world: 'Earth', worldId: 'earth' };
    const isOffEarth = rig.worldId && rig.worldId !== 'earth';
    const bayText = !isOffEarth ? 'Earth test bay · g = 10 m/s²'
      : o.revealWorld ? `${rig.world} test bay · g = ${fmt(rig.g)} m/s²`
        : 'Off-world test bay · unknown gravity g';
    s += `<rect x="418" y="438" width="318" height="46" rx="10" class="fl-box"/>`
      + text(577, 467, bayText, 'sv-small fl-dim');

    if (o.hint) s += plate(W / 2, 74, o.hint, 'sv-small fl-coach');
    return frame(s, o.clickable ? 'fl-click' : '');
  }

  window.SceneKit = { W, H, TRK, DIALG, esc, fmt, rad, rich, text, plate, arrow, dim, frame, bayBackdrop, readouts, peMeter, meterText, yAt };
  window.Scene = { W, H, TRK, yAt, dialAngle, loupeTransform, moverTransform, tapeTransform, heightDimInner, meterText, lab };
})();
