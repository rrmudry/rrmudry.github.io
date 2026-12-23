// Jumpeez Pop-Up Energy Lab — the virtual bench (public site only): a toy that really moves, two stacked meter sticks with a
// close-up at the top of the jump, and a scale for the masses.
(function () {
  const JL = window.JL, { drawJumpee } = window.Scene;
  const X = 215, DESK = 300, TOP = 62, MAX_CM = 200, TOY = 46, REST = 32;   // the toy's column, the desk, 200 cm of meter stick, and the toy up and pressed
  const yOf = cm => DESK - (cm / MAX_CM) * (DESK - TOP);
  const T = (x, y, t, cls, anchor = 'middle') => `<text x="${x}" y="${y}" text-anchor="${anchor}" class="${cls}">${t}</text>`;

  // The mystery masses sit on top of the head, centered on x with their base at y
  const SHAPES = {
    star: ['#facc15', 'M0 -20L4 -12L12 -11L6 -5L8 0H-8L-6 -5L-12 -11L-4 -12Z'],
    crown: ['#f59e0b', 'M-12 0V-15L-6 -8L0 -18L6 -8L12 -15V0Z'],
    hat: ['#475569', 'M-14 0V-4H-8V-18H8V-4H14V0Z'],
    diamond: ['#38bdf8', 'M0 0L-13 -11L-8 -18H8L13 -11Z'],
    rook: ['#a8a29e', 'M-10 0V-4L-7 -7V-12H-10V-19H-5V-16H-2.5V-19H2.5V-16H5V-19H10V-12H7V-7L10 -4V0Z'],
    pyramid: ['#d97706', 'M-14 0V-6H-9V-12H-4V-18H4V-12H9V-6H14V0Z']
  };
  const topper = (id, x, y) => (SHAPES[id] ? `<path transform="translate(${x} ${y})" d="${SHAPES[id][1]}" fill="${SHAPES[id][0]}" stroke="#1f2937" stroke-width="1.6" stroke-linejoin="round"/>` : '');

  function sticks() {
    let s = `<rect x="70" y="${TOP}" width="22" height="${yOf(100) - TOP}" fill="#fde047" stroke="#0f172a" stroke-width="2"/><rect x="70" y="${yOf(100)}" width="22" height="${DESK - yOf(100)}" fill="#fef08a" stroke="#0f172a" stroke-width="2"/>`;
    for (let cm = 0; cm <= MAX_CM; cm += 10) {
      const big = cm % 50 === 0;
      s += `<line x1="${92 - (big ? 14 : 7)}" y1="${yOf(cm)}" x2="92" y2="${yOf(cm)}" stroke="#0f172a" stroke-width="${big ? 2.2 : 1.2}"/>`;
      if (big) s += T(62, yOf(cm) + 5, `${cm} cm`, 'svg-tick', 'end');
    }
    return s;
  }

  // The meter stick near the top of the jump, 12 cm tall, with a mark every 1 cm
  function lens(cm) {
    const x = 410, y = 84, w = 160, h = 200, px = h / 12, mid = y + h / 2;
    let s = `<clipPath id="stickLens"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12"/></clipPath>${T(x + w / 2, y - 12, '🔍 close-up (cm)', 'svg-sub')}<g clip-path="url(#stickLens)"><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#fef9c3"/>`;
    for (let c = Math.max(0, Math.floor(cm - 7)); c <= cm + 7; c++) {
      const ty = mid - (c - cm) * px, big = c % 5 === 0;
      s += `<line x1="${x}" y1="${ty}" x2="${x + (big ? 58 : 34)}" y2="${ty}" stroke="#0f172a" stroke-width="${big ? 3 : 1.8}"/>`;
      if (big) s += `<text x="${x + 68}" y="${ty + 8}" font-family="Outfit, sans-serif" font-size="24" font-weight="800" fill="#0f172a">${c}</text>`;
    }
    return s + `<line x1="${x + 14}" y1="${mid}" x2="${x + 62}" y2="${mid}" stroke="#be123c" stroke-width="3"/><polygon points="${x + 4},${mid} ${x + 20},${mid - 8} ${x + 20},${mid + 8}" fill="#be123c"/></g><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12" fill="none" stroke="#475569" stroke-width="2.5"/>`;
  }

  // o: title, note, washers, item (a mystery mass), cm (top of the jump, or null while the toy waits on the desk)
  function popBench(o) {
    const up = o.cm !== null && o.cm !== undefined, y = up ? yOf(o.cm) : DESK - TOY;
    const defs = drawJumpee.defs();
    const load = head => topper(o.item, X, head);
    // The lowest jumps are shorter than the drawing, so the toy is drawn smaller to keep its feet off the desk
    const tall = up ? Math.min(TOY, DESK - 2 - y) : REST;
    const toy = `<g id="popToy" data-from="${DESK - REST - y}">${drawJumpee(X, y + tall, tall, o.item ? 0 : o.washers || 0, false)}${load(y)}</g>`;
    const wait = `${drawJumpee(X, DESK, REST, o.item ? 0 : o.washers || 0, true)}${load(DESK - REST)}`;
    return `<svg viewBox="0 0 600 360" class="scene-svg" role="img" aria-label="${up ? 'The toy frozen at the top of its jump, with a close-up of the meter stick' : 'The toy pressed down on the desk beside two stacked meter sticks'}">${defs}
      <rect width="600" height="360" rx="14" class="svg-bg"/>${T(300, 34, o.title, 'svg-title')}
      <line x1="68" y1="${DESK}" x2="380" y2="${DESK}" stroke="#475569" stroke-width="3"/>${sticks()}
      ${up ? `<g class="pop-after"><line x1="92" y1="${y}" x2="408" y2="${y}" stroke="#be123c" stroke-width="2" stroke-dasharray="6 4"/>${lens(o.cm)}</g>${toy}` : `${wait}${T(490, 184, 'Press a Pop button', 'svg-sub')}${T(490, 204, 'to launch the toy.', 'svg-sub')}`}
      ${T(300, 338, o.note || '', 'svg-sub')}</svg>`;
  }

  // Plays the jump that popBench just drew. The toy slows on the way up as it would in real life, then freezes at the top.
  function playPop(svg, cm) {
    const toy = svg && svg.querySelector('#popToy'), after = svg && svg.querySelector('.pop-after');
    const still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!toy || still) return;
    const from = Number(toy.dataset.from), rise = Math.sqrt((2 * cm) / 100 / JL.G) * 1000, t0 = performance.now();
    after.style.visibility = 'hidden';
    const frame = now => {
      const u = Math.min(1, Math.max(0, (now - t0) / rise));
      toy.setAttribute('transform', `translate(0 ${(from * (1 - u) * (1 - u)).toFixed(1)})`);
      if (u < 1) requestAnimationFrame(frame); else after.style.visibility = '';
    };
    frame(t0);
  }

  // Three scales, one for each mass
  function scales(list) {
    const one = (m, i) => {
      const x = 110 + i * 190;
      const pic = [drawJumpee(x, 200, 90, -1, false), `<rect x="${x - 5}" y="150" width="10" height="50" rx="3" fill="#94a3b8" stroke="#1e293b" stroke-width="2"/><rect x="${x - 13}" y="192" width="26" height="8" rx="3" fill="#94a3b8" stroke="#1e293b" stroke-width="2"/>`, `<ellipse cx="${x}" cy="188" rx="34" ry="12" fill="#64748b" stroke="#0f172a" stroke-width="2"/><ellipse cx="${x}" cy="186" rx="12" ry="4" class="svg-bg" stroke="#0f172a" stroke-width="2"/>`][i];
      return `${pic}<rect x="${x - 62}" y="201" width="124" height="10" rx="4" fill="#cbd5e1" stroke="#1e293b" stroke-width="2"/><path d="M${x - 50} 211H${x + 50}L${x + 66} 272H${x - 66}Z" fill="#475569" stroke="#1e293b" stroke-width="2"/><rect x="${x - 42}" y="224" width="84" height="36" rx="5" fill="#052e16"/><text x="${x}" y="250" text-anchor="middle" font-family="Outfit, sans-serif" font-size="22" font-weight="800" fill="#4ade80">${m.g.toFixed(1)} g</text>${T(x, 302, m.name, 'svg-sub')}`;
    };
    return `<svg viewBox="0 0 600 360" class="scene-svg" role="img" aria-label="Three scales: ${list.map(m => `${m.name} ${m.g} grams`).join(', ')}">${drawJumpee.defs()}<rect width="600" height="360" rx="14" class="svg-bg"/>${T(300, 40, 'Read each scale', 'svg-title')}${list.map(one).join('')}</svg>`;
  }

  Object.assign(window.Scene, { popBench, playPop, scales });
})();
