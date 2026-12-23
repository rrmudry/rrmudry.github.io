// Rubber Band Stretch Lab — the virtual bench (public site only): a band, a ruler and a spring scale that all read true,
// with a close-up of each so lengths can be read to 0.1 cm and forces to 0.1 N.
(function () {
  const K = window.SceneKit, { text, plate, frame, readouts, drawBands, fmt } = K;
  const X0 = 96, PX = 12, MAX_CM = 38;          // the ruler: 0 cm sits at X0
  const BAND_Y = 146, RULER_Y = 190;
  const LENS = { y: 300, h: 150, w: 336, ruler: 32, scale: 392 };
  const SCALE_MAX = 5, SCALE_PX = 30;           // the spring scale: 0 to 5 N
  const tick = (x, y1, y2, cls, w) => `<line x1="${x.toFixed(1)}" y1="${y1}" x2="${x.toFixed(1)}" y2="${y2}" class="${cls}" stroke-width="${w}"/>`;

  function ruler() {
    let s = `<rect x="${X0 - 6}" y="${RULER_Y}" width="${MAX_CM * PX + 36}" height="42" rx="4" class="hl-ruler"/>`;
    for (let cm = 0; cm <= MAX_CM; cm++) {
      const x = X0 + cm * PX, big = cm % 5 === 0;
      s += tick(x, RULER_Y, RULER_Y + (big ? 16 : 9), `hl-ruler-tick ${big ? 'hl-ruler-major' : ''}`, 1.2);
      if (big) s += `<text x="${x}" y="${RULER_Y + 33}" class="hl-ruler-num" text-anchor="middle">${cm}</text>`;
    }
    return s + `<text x="${X0 + MAX_CM * PX + 6}" y="${RULER_Y + 33}" class="hl-ruler-num">cm</text>`;
  }

  function scale(hx, F) {
    const bx = hx + 24, zero = bx + 18;
    let s = `<path d="M ${bx} ${BAND_Y} H ${hx + 6} a 7 7 0 1 1 -8 -7" fill="none" stroke="var(--text-main)" stroke-width="3.5"/>`
      + `<rect x="${bx}" y="${BAND_Y - 25}" width="186" height="50" rx="9" class="hl-scale-body"/>`;
    for (let i = 0; i <= SCALE_MAX * 2; i++) {
      const x = zero + (i / 2) * SCALE_PX, big = i % 2 === 0;
      s += tick(x, BAND_Y - 4, BAND_Y + (big ? 6 : 2), 'hl-lens-tick', 1.6);
      if (big) s += text(x, BAND_Y + 21, i / 2, 'sv-small');
    }
    const nx = zero + F * SCALE_PX;
    return s + `<line x1="${nx}" y1="${BAND_Y - 20}" x2="${nx}" y2="${BAND_Y + 6}" class="hl-pointer"/>`
      + text(bx + 4, BAND_Y - 9, 'N', 'sv-small fl-dim', 'start');
  }

  // A close-up: `value` sits in the middle, `span` units fit across, and there are 10 small marks in every unit
  function lens(id, x, title, value, span, label) {
    const { y, h, w } = LENS, px = w / span, mid = x + w / 2, face = id === 'ruler' ? 'hl-ruler' : 'hl-lens';
    let s = `<clipPath id="lens-${id}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12"/></clipPath>`
      + text(mid, y - 12, title, 'sv-small fl-dim')
      + `<g clip-path="url(#lens-${id})"><rect x="${x}" y="${y}" width="${w}" height="${h}" class="hl-lens"/><rect x="${x - 4}" y="${y + 52}" width="${w + 8}" height="${h}" class="${face}"/>`;
    for (let i = Math.max(0, Math.floor((value - span / 2) * 10)); i <= Math.ceil((value + span / 2) * 10); i++) {
      if (id === 'scale' && i > SCALE_MAX * 10) break;
      const tx = mid + (i / 10 - value) * px, big = i % 10 === 0, half = i % 5 === 0;
      s += tick(tx, y + 52, y + 52 + (big ? 42 : half ? 32 : 18), id === 'ruler' ? 'hl-ruler-tick' : 'hl-lens-tick', big ? 3 : 1.6);
      if (big || (half && id === 'scale')) s += `<text x="${tx.toFixed(1)}" y="${y + 118}" class="${id === 'ruler' ? 'hl-ruler-num' : 'sv-text'}" style="font-size:22px;font-weight:800" text-anchor="middle">${i / 10}${label}</text>`;
    }
    return s + `<line x1="${mid}" y1="${y + 6}" x2="${mid}" y2="${y + 52}" class="hl-pointer" style="stroke-width:4"/><polygon points="${mid},${y + 54} ${mid - 9},${y + 38} ${mid + 9},${y + 38}" class="hl-pointer-head"/></g>`
      + `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12" fill="none" stroke="var(--text-main)" stroke-width="2.5"/>`;
  }

  // o: L (cm, true length now), F (N), count, mode, title, boxes, L0 (cm, marked only once it has been measured), note
  function bench(o) {
    const end = X0 + o.L * PX;
    let s = readouts(o.boxes || []) + `<rect x="20" y="82" width="720" height="184" rx="14" class="hl-bench"/>`
      + text(742, 48, o.title, 'fl-title', 'end')
      + `<rect x="74" y="104" width="22" height="86" rx="5" class="hl-anchor"/>` + ruler();
    if (o.L0) {
      const x = X0 + o.L0 * PX;
      s += `<line x1="${x}" y1="112" x2="${x}" y2="${RULER_Y}" stroke="var(--c-x)" stroke-width="2" stroke-dasharray="4 4"/>` + plate(x, 106, `L_0 = ${fmt(o.L0)} cm`, 'sv-small hl-x-text');
    }
    s += drawBands(X0, end, BAND_Y, o.count, o.mode) + scale(end, o.F)
      + `<line x1="${end}" y1="${BAND_Y + 14}" x2="${end}" y2="${RULER_Y}" class="hl-pointer"/><polygon points="${end},${RULER_Y} ${end - 5},${RULER_Y - 10} ${end + 5},${RULER_Y - 10}" class="hl-pointer-head"/>`
      + lens('ruler', LENS.ruler, '🔍 ruler close-up (cm)', o.L, 4, '')
      + lens('scale', LENS.scale, '🔍 spring scale close-up (N)', o.F, 1.4, '')
      + text(380, 492, o.note || '', 'sv-small fl-dim');
    return frame(s);
  }

  Object.assign(window.Scene, { bench });
})();
