// Potential Energy Practice — Physical scene SVG illustrations (zero text overload; all numbers live cleanly on plates).
(function () {
  const PEP = window.PEP;
  const fmt = v => PEP.fmt(v);

  function wrapSVG(title, body) {
    return `<svg class="scene-svg" viewBox="0 0 640 420" role="img" aria-label="${title}">
      <rect x="0" y="0" width="640" height="420" class="sv-floor"/>
      ${body}
    </svg>`;
  }

  function badge(x, y, w, h, label, cls = '') {
    return `<g transform="translate(${x},${y})">
      <rect x="0" y="0" width="${w}" height="${h}" rx="8" class="sv-plate"/>
      <text x="${w / 2}" y="${h / 2 + 6}" text-anchor="middle" class="sv-text ${cls}">${label}</text>
    </g>`;
  }

  function ruler(x, y, pxLen, maxCm, stretchCm, unitLabel = 'cm') {
    const ticks = [];
    const step = maxCm <= 1 ? 0.1 : 10;
    const n = Math.round(maxCm / step);
    for (let i = 0; i <= n; i++) {
      const tx = x + (i / n) * pxLen;
      const major = i % 2 === 0 || n <= 6;
      ticks.push(`<line x1="${tx}" y1="${y}" x2="${tx}" y2="${y + (major ? 14 : 8)}" class="hl-ruler-tick"/>`);
      if (major) {
        const val = Math.round(i * step * 100) / 100;
        ticks.push(`<text x="${tx}" y="${y + 28}" text-anchor="middle" class="hl-ruler-num">${val}</text>`);
      }
    }
    const endX = x + Math.min(1, stretchCm / maxCm) * pxLen;
    const arrow = stretchCm > 0
      ? `<line x1="${x}" y1="${y - 10}" x2="${endX}" y2="${y - 10}" stroke="var(--c-h)" stroke-width="3"/>
         <polygon points="${endX},${y - 10} ${endX - 9},${y - 15} ${endX - 9},${y - 5}" fill="var(--c-h)"/>`
      : '';
    return `<rect x="${x - 6}" y="${y}" width="${pxLen + 12}" height="34" rx="5" class="hl-ruler"/>
      ${ticks.join('')}
      ${arrow}
      <text x="${x + pxLen + 12}" y="${y + 22}" text-anchor="start" class="hl-ruler-num">${unitLabel}</text>`;
  }

  function springPath(x1, y, x2, coils = 9, amp = 14) {
    const pts = [`M ${x1} ${y}`];
    const lead = 14;
    const span = Math.max(20, x2 - x1 - lead * 2);
    pts.push(`L ${x1 + lead} ${y}`);
    for (let i = 0; i < coils; i++) {
      const cx = x1 + lead + ((i + 0.5) / coils) * span;
      const cy = y + (i % 2 === 0 ? -amp : amp);
      pts.push(`L ${cx} ${cy}`);
    }
    pts.push(`L ${x2 - lead} ${y} L ${x2} ${y}`);
    return pts.join(' ');
  }

  // Animated 10 cm vs 20 cm slingshot preview for Part 1 Predict
  function predictStretch(progress = 0, tested = false) {
    const frac = tested ? 1 : Math.max(0, Math.min(1, progress));
    const stretchCm = 10 + 10 * frac;
    const x0 = 136;
    const pxLen = 144;
    const ballX = x0 + (stretchCm / 20) * pxLen;
    const triX = 398 + (stretchCm / 20) * 188;
    const triY = 306 - (stretchCm / 20) * 160;
    const showQuad = tested || frac >= 0.95;

    const triFill = showQuad
      ? `<polygon points="398,306 492,306 492,226" fill="var(--c-s)" fill-opacity="0.28"/>
         <polygon points="492,306 586,306 492,226" fill="var(--c-s)" fill-opacity="0.14"/>
         <polygon points="492,226 586,226 586,306" fill="var(--c-s)" fill-opacity="0.26"/>
         <polygon points="492,226 586,226 586,146" fill="var(--c-s)" fill-opacity="0.14"/>
         <line x1="398" y1="146" x2="586" y2="146" stroke="var(--border-color)" stroke-width="1.5" stroke-dasharray="4 3"/>
         <line x1="492" y1="306" x2="492" y2="226" stroke="var(--c-s)" stroke-width="2" stroke-dasharray="4 3"/>
         <line x1="492" y1="226" x2="586" y2="226" stroke="var(--c-s)" stroke-width="2" stroke-dasharray="4 3"/>
         <line x1="492" y1="226" x2="586" y2="306" stroke="var(--c-s)" stroke-width="2" stroke-dasharray="4 3"/>
         <line x1="586" y1="306" x2="586" y2="146" stroke="var(--c-s)" stroke-width="2" stroke-dasharray="4 3"/>
         <text x="465" y="286" text-anchor="middle" class="sv-text sv-small hl-s-text">2 J</text>
         <text x="518" y="288" text-anchor="middle" class="sv-text sv-small hl-s-text">2 J</text>
         <text x="560" y="254" text-anchor="middle" class="sv-text sv-small hl-s-text">2 J</text>
         <text x="560" y="206" text-anchor="middle" class="sv-text sv-small hl-s-text">2 J</text>
         <line x1="407" y1="226" x2="417" y2="226" stroke="var(--c-h)" stroke-width="2.5"/>
         <line x1="412" y1="226" x2="412" y2="154" stroke="var(--c-h)" stroke-width="2.5"/>
         <polygon points="412,146 407,156 417,156" fill="var(--c-h)"/>
         <text x="422" y="191" class="sv-text sv-small hl-h-text">2× Force</text>
         <line x1="492" y1="335" x2="578" y2="335" stroke="var(--c-h)" stroke-width="2.5"/>
         <polygon points="586,335 576,330 576,340" fill="var(--c-h)"/>
         <text x="539" y="351" text-anchor="middle" class="sv-text hl-h-text" style="font-size:12.5px">2× Stretch</text>
         <circle cx="586" cy="146" r="5.5" fill="var(--c-s)"/>`
      : `<polygon points="398,306 ${triX},306 ${triX},${triY}" fill="var(--c-s)" fill-opacity="0.24"/>
         <text x="464" y="286" text-anchor="middle" class="sv-text sv-small hl-s-text">2 J</text>`;

    const summary = showQuad
      ? '2× Stretch &amp; 2× Force → 4 × 2 J = 8 J'
      : '10 cm &amp; 40 N → Area = 2 J';

    return wrapSVG('Slingshot stretch comparison', `
      <rect x="40" y="340" width="278" height="28" rx="6" fill="var(--border-color)"/>
      <rect x="52" y="132" width="22" height="208" rx="6" fill="#475569"/>
      <line x1="${x0}" y1="165" x2="${x0}" y2="250" stroke="var(--border-color)" stroke-width="2" stroke-dasharray="4 4"/>
      <line x1="${ballX}" y1="206" x2="${ballX}" y2="240" stroke="var(--c-h)" stroke-width="2" stroke-dasharray="4 3"/>
      <path d="${springPath(74, 190, ballX, 10, 16)}" fill="none" stroke="var(--c-s)" stroke-width="5" stroke-linejoin="round"/>
      <circle cx="${ballX}" cy="190" r="16" fill="var(--c-h)" stroke="var(--bg-card)" stroke-width="3"/>
      ${ruler(x0, 250, pxLen, 20, stretchCm, 'cm')}
      ${badge(42, 34, 240, 42, 'Trial A: 10 cm → 2 J', 'hl-s-text')}
      ${badge(42, 86, 240, 42, tested ? 'Trial B: 20 cm → 8 J (×4!)' : 'Trial B: 20 cm → ? J', tested ? 'hl-s-text' : 'hl-h-text')}
      <rect x="342" y="28" width="276" height="348" rx="12" class="fl-box"/>
      <text x="480" y="54" text-anchor="middle" class="sv-text hl-s-text">Force vs. Stretch Triangle</text>
      <rect x="354" y="64" width="252" height="28" rx="7" class="sv-plate"/>
      <text x="480" y="83" text-anchor="middle" class="sv-text hl-s-text" style="font-size:12.5px">${summary}</text>
      <text x="354" y="113" text-anchor="start" class="sv-text fl-dim" style="font-size:13px">Force</text>
      <line x1="398" y1="122" x2="398" y2="306" class="fl-axis"/>
      <line x1="398" y1="306" x2="598" y2="306" class="fl-axis"/>
      <line x1="393" y1="226" x2="398" y2="226" class="fl-axis"/>
      <line x1="393" y1="146" x2="398" y2="146" class="fl-axis"/>
      <text x="389" y="310" text-anchor="end" class="sv-text fl-dim" style="font-size:12.5px">0</text>
      <text x="389" y="230" text-anchor="end" class="sv-text fl-dim" style="font-size:12.5px">40 N</text>
      <text x="389" y="150" text-anchor="end" class="sv-text fl-dim" style="font-size:12.5px">80 N</text>
      <line x1="398" y1="226" x2="492" y2="226" stroke="var(--border-color)" stroke-width="1.5" stroke-dasharray="4 3"/>
      ${triFill}
      <line x1="398" y1="306" x2="586" y2="146" class="fl-fit-s"/>
      <circle cx="492" cy="226" r="5" fill="var(--c-s)"/>
      <line x1="492" y1="306" x2="492" y2="311" class="fl-axis"/>
      <line x1="586" y1="306" x2="586" y2="311" class="fl-axis"/>
      <text x="398" y="325" text-anchor="middle" class="sv-text" style="font-size:13px">0</text>
      <text x="492" y="325" text-anchor="middle" class="sv-text" style="font-size:13px">10 cm</text>
      <text x="586" y="325" text-anchor="middle" class="sv-text" style="font-size:13px">20 cm</text>
      <text x="480" y="366" text-anchor="middle" class="sv-text fl-dim" style="font-size:13px">Stretch</text>
    `);
  }

  function craneScene(sc, solved = {}) {
    const valTxt = solved.pe ? `PE_g = ${fmt(sc.pe)} J` : (sc.gen === 'g_eq_find_m' ? 'm = ? kg' : 'PE_g = ? J');
    return wrapSVG('Crane lifting crate', `
      <rect x="30" y="365" width="580" height="24" rx="6" fill="var(--border-color)"/>
      <rect x="90" y="60" width="26" height="305" fill="#475569"/>
      <rect x="90" y="54" width="320" height="22" rx="4" fill="#64748b"/>
      <line x1="305" y1="76" x2="305" y2="180" stroke="var(--text-main)" stroke-width="4"/>
      <rect x="260" y="180" width="90" height="68" rx="8" fill="var(--c-h)" stroke="var(--text-main)" stroke-width="2.5"/>
      <text x="305" y="220" text-anchor="middle" class="sv-text" style="fill:#fff">${sc.gen === 'g_eq_find_m' ? '? kg' : `${fmt(sc.m)} kg`}</text>
      <line x1="425" y1="248" x2="425" y2="365" stroke="var(--c-h)" stroke-width="3.5" stroke-dasharray="6 4"/>
      ${badge(440, 286, 150, 42, `h = ${fmt(sc.h)} m`, 'hl-h-text')}
      ${badge(410, 96, 195, 42, 'g = 10 m/s²', 'hl-g-text')}
      ${solved.fg ? badge(200, 118, 175, 40, `F_g = ${fmt(sc.fg)} N`, 'hl-g-text') : ''}
      ${badge(390, 152, 225, 46, sc.gen === 'g_eq_find_m' ? `PE_g = ${fmt(sc.pe)} J` : valTxt, 'hl-g-text')}
    `);
  }

  function landerScene(sc) {
    const isMars = sc.world === 'Mars';
    const skyFill = isMars ? '#7c2d12' : '#1e293b';
    const groundFill = isMars ? '#b45309' : '#64748b';
    return `<svg class="scene-svg" viewBox="0 0 640 420" role="img" aria-label="${sc.world} lander">
      <rect x="0" y="0" width="640" height="420" fill="${skyFill}"/>
      <rect x="0" y="352" width="640" height="68" fill="${groundFill}"/>
      <circle cx="520" cy="84" r="34" fill="rgba(255,255,255,0.16)"/>
      <text x="520" y="96" text-anchor="middle" style="font-size:34px">${sc.icon || '🌕'}</text>
      <g transform="translate(215,155)">
        <polygon points="10,75 80,75 65,25 25,25" fill="#e2e8f0" stroke="#0f172a" stroke-width="3"/>
        <line x1="18" y1="75" x2="2" y2="108" stroke="#cbd5e1" stroke-width="5"/>
        <line x1="72" y1="75" x2="88" y2="108" stroke="#cbd5e1" stroke-width="5"/>
        <text x="45" y="58" text-anchor="middle" class="sv-text" style="fill:#0f172a">${fmt(sc.m)} kg</text>
      </g>
      <line x1="335" y1="262" x2="335" y2="352" stroke="#fbbf24" stroke-width="3.5" stroke-dasharray="6 4"/>
      ${badge(355, 286, 160, 42, `h = ${fmt(sc.h)} m`, 'hl-h-text')}
      ${badge(34, 34, 240, 44, `${sc.world}: g = ${fmt(sc.g)} m/s²`, 'hl-g-text')}
      ${badge(34, 92, 240, 44, 'PE_g = ? J', 'hl-g-text')}
    </svg>`;
  }

  function elevatorScene(sc, solved = {}) {
    const hMax = Math.max(12, Math.ceil((sc.h2 + 2) / 2) * 2);
    const y0 = 376, span = 324, cabH = 52;
    const yOf = h => y0 - (h / hMax) * span;
    const y1 = yOf(sc.h1), y2 = yOf(sc.h2);

    const scaleTicks = [];
    for (let h = 0; h <= hMax; h += 2) {
      const ty = yOf(h);
      scaleTicks.push(`<line x1="154" y1="${ty}" x2="160" y2="${ty}" class="hl-ruler-tick"/>`);
      scaleTicks.push(`<text x="150" y="${ty + 5}" text-anchor="end" class="sv-small fl-dim">${h}</text>`);
    }

    let b1Y = Math.min(338, Math.max(40, Math.round(y1 - 19)));
    let b2Y = Math.min(338, Math.max(40, Math.round(y2 - 19)));
    if (Math.abs(b1Y - b2Y) < 46) b2Y = Math.max(24, b1Y - 46);

    return wrapSVG('Elevator rising between floors', `
      <rect x="172" y="34" width="142" height="342" rx="10" class="fl-box"/>
      <line x1="24" y1="${y0}" x2="616" y2="${y0}" stroke="var(--border-color)" stroke-width="4"/>
      <line x1="160" y1="${yOf(hMax)}" x2="160" y2="${y0}" class="fl-axis"/>
      <text x="150" y="${yOf(hMax) - 10}" text-anchor="end" class="sv-small fl-dim">m</text>
      ${scaleTicks.join('')}
      <rect x="195" y="${y1 - cabH}" width="96" height="${cabH}" rx="8" fill="var(--bg-subcard)" stroke="var(--border-color)" stroke-width="2" stroke-dasharray="5 4"/>
      <text x="243" y="${y1 - cabH / 2 + 5}" text-anchor="middle" class="sv-small fl-dim">Start</text>
      <rect x="195" y="${y2 - cabH}" width="96" height="${cabH}" rx="8" fill="var(--c-g)" stroke="var(--text-main)" stroke-width="2.5"/>
      <text x="243" y="${y2 - cabH / 2 + 6}" text-anchor="middle" class="sv-text" style="fill:#fff">${fmt(sc.m)} kg</text>
      <line x1="160" y1="${y1}" x2="344" y2="${y1}" stroke="var(--c-h)" stroke-width="2.5" stroke-dasharray="6 4"/>
      <line x1="160" y1="${y2}" x2="344" y2="${y2}" stroke="var(--c-h)" stroke-width="2.5" stroke-dasharray="6 4"/>
      <line x1="338" y1="${y1}" x2="350" y2="${y1}" stroke="var(--c-h)" stroke-width="2.5"/>
      <line x1="344" y1="${y1}" x2="344" y2="${y2 + 8}" stroke="var(--c-h)" stroke-width="3"/>
      <polygon points="344,${y2} 339,${y2 + 10} 349,${y2 + 10}" fill="var(--c-h)"/>
      ${badge(16, b1Y, 112, 38, `h_i = ${fmt(sc.h1)} m`, 'hl-h-text')}
      ${badge(16, b2Y, 112, 38, `h_f = ${fmt(sc.h2)} m`, 'hl-h-text')}
      ${badge(385, 96, 215, 42, 'g = 10 m/s²', 'hl-g-text')}
      ${solved.dh ? badge(385, 175, 215, 42, `Δh = ${fmt(sc.dh)} m`, 'hl-h-text') : badge(385, 175, 215, 42, 'Δh = ? m', 'hl-h-text')}
      ${badge(385, 250, 215, 44, solved.dpe ? `ΔPE_g = ${fmt(sc.dpe)} J` : 'ΔPE_g = ? J', 'hl-g-text')}
    `);
  }

  function coasterScene(sc, solved = {}) {
    return wrapSVG('Roller coaster hill', `
      <line x1="30" y1="365" x2="610" y2="365" stroke="var(--border-color)" stroke-width="4"/>
      <path d="M 40 365 Q 190 360 270 140 Q 340 60 410 175 Q 500 320 600 365" fill="none" stroke="var(--text-main)" stroke-width="6"/>
      <rect x="292" y="72" width="66" height="36" rx="8" fill="var(--c-h)" stroke="var(--text-main)" stroke-width="2.5"/>
      <text x="325" y="96" text-anchor="middle" class="sv-text sv-small" style="fill:#fff">${fmt(sc.m)} kg</text>
      <line x1="325" y1="112" x2="325" y2="365" stroke="var(--c-h)" stroke-width="3.5" stroke-dasharray="6 4"/>
      ${badge(346, 224, 150, 42, solved.h ? `h = ${fmt(sc.h)} m` : 'h = ? m', 'hl-h-text')}
      ${badge(38, 42, 220, 44, `PE_g = ${fmt(sc.pe)} J`, 'hl-g-text')}
      ${badge(38, 98, 220, 42, 'g = 10 m/s²', 'hl-g-text')}
    `);
  }

  function ziplineScene(sc) {
    return wrapSVG('Zip-line platform tower', `
      <line x1="30" y1="370" x2="610" y2="370" stroke="var(--border-color)" stroke-width="4"/>
      <rect x="115" y="135" width="76" height="235" fill="var(--bg-card)" stroke="var(--text-main)" stroke-width="2.5"/>
      <line x1="191" y1="145" x2="580" y2="345" stroke="var(--text-main)" stroke-width="4"/>
      <circle cx="220" cy="160" r="22" fill="var(--c-h)" stroke="var(--text-main)" stroke-width="2.5"/>
      <text x="220" y="166" text-anchor="middle" class="sv-text sv-small" style="fill:#fff">${fmt(sc.m)} kg</text>
      <line x1="220" y1="186" x2="220" y2="370" stroke="var(--c-h)" stroke-width="3.5" stroke-dasharray="6 4"/>
      ${badge(240, 260, 155, 42, `h = ${fmt(sc.h)} m`, 'hl-h-text')}
      ${badge(380, 46, 215, 42, 'g = 10 m/s²', 'hl-g-text')}
      ${badge(380, 100, 215, 44, 'PE_g = ? J', 'hl-g-text')}
    `);
  }

  function diverScene(sc, solved = {}) {
    const y0 = 220, scale = 24;
    const y1 = y0 - sc.h1 * scale;
    const y2 = y0 - sc.h2 * scale;
    return wrapSVG('Diver climbing from below water', `
      <rect x="0" y="${y0}" width="640" height="${420 - y0}" fill="rgba(2,132,199,0.2)"/>
      <line x1="30" y1="${y0}" x2="610" y2="${y0}" stroke="var(--c-g)" stroke-width="3.5"/>
      <line x1="120" y1="${y1}" x2="310" y2="${y1}" stroke="var(--text-main)" stroke-width="4"/>
      <line x1="250" y1="${y2}" x2="430" y2="${y2}" stroke="var(--text-main)" stroke-width="4"/>
      <line x1="340" y1="${y1}" x2="340" y2="${y2 + 8}" stroke="var(--c-h)" stroke-width="3" stroke-dasharray="6 4"/>
      <polygon points="340,${y2} 335,${y2 + 10} 345,${y2 + 10}" fill="var(--c-h)"/>
      <circle cx="340" cy="${y2 - 24}" r="22" fill="var(--c-h)" stroke="var(--text-main)" stroke-width="2.5"/>
      <text x="340" y="${y2 - 18}" text-anchor="middle" class="sv-text sv-small" style="fill:#fff">${fmt(sc.m)} kg</text>
      ${badge(38, y0 - 19, 130, 38, 'h = 0 m', 'hl-g-text')}
      ${badge(42, Math.min(358, y1 - 19), 150, 40, `h_i = ${fmt(sc.h1)} m`, 'hl-h-text')}
      ${badge(435, Math.max(24, y2 - 20), 175, 40, `h_f = +${fmt(sc.h2)} m`, 'hl-h-text')}
      ${badge(410, 240, 200, 42, solved.dh ? `Δh = ${fmt(sc.dh)} m` : 'Δh = ? m', 'hl-h-text')}
      ${badge(410, 294, 200, 44, 'g = 10 m/s²', 'hl-g-text')}
    `);
  }

  function slingshotScene(sc, solved = {}) {
    const isCm = sc.scene === 'slingshot_cm' || sc.scene === 'bungee_cm' || sc.scene === 'trampoline_cm' || sc.scene === 'day7_band';
    const maxR = isCm ? 60 : 0.6;
    const xVal = isCm ? sc.xCm : sc.x;
    const unit = isCm ? 'cm' : 'm';
    const x0 = 160;
    const pxLen = 360;
    const hideRuler = (sc.scene === 'slingshot_solve_x' || sc.scene === 'bungee_solve_x' || sc.solveX) && !solved.x;
    const pullX = hideRuler ? 360 : x0 + Math.min(1, xVal / maxR) * pxLen;
    const xText = sc.scene === 'slingshot_solve_x' || sc.scene === 'bungee_solve_x'
      ? (solved.x ? `x = ${fmt(sc.x)} m` : 'x = ? m')
      : isCm ? (solved.xm ? `x = ${fmt(sc.x)} m (${fmt(sc.xCm)} cm)` : `x = ${fmt(sc.xCm)} cm`) : `x = ${fmt(sc.x)} m`;

    const topPlate = sc.gen === 's_eq_find_k'
      ? `k = ? N/m   |   PE_s = ${fmt(sc.pe)} J`
      : sc.gen === 'q_callback'
        ? `k = ${fmt(sc.k)} N/m   |   F = ? N`
        : sc.solveX || sc.gen === 's_eq_find_x_h'
          ? `k = ${fmt(sc.k)} N/m   |   PE_s = ${fmt(sc.pe)} J`
          : `k = ${fmt(sc.k)} N/m`;

    const measureSVG = hideRuler
      ? `<line x1="${x0}" y1="266" x2="${pullX}" y2="266" stroke="var(--c-h)" stroke-width="3"/>
         <polygon points="${pullX},266 ${pullX - 9},261 ${pullX - 9},271" fill="var(--c-h)"/>
         <text x="${(x0 + pullX) / 2}" y="294" text-anchor="middle" class="sv-text hl-h-text">x = ? m</text>`
      : ruler(x0, 272, pxLen, maxR, xVal, unit);

    return wrapSVG('Elastic spring stretch setup', `
      <rect x="45" y="338" width="550" height="24" rx="6" fill="var(--border-color)"/>
      <rect x="64" y="135" width="30" height="203" rx="6" fill="#475569"/>
      <line x1="${x0}" y1="175" x2="${x0}" y2="272" stroke="var(--border-color)" stroke-width="2" stroke-dasharray="4 4"/>
      <line x1="${pullX}" y1="224" x2="${pullX}" y2="${hideRuler ? 266 : 262}" stroke="var(--c-h)" stroke-width="2" stroke-dasharray="4 3"/>
      <path d="${springPath(94, 205, pullX, 11, 18)}" fill="none" stroke="var(--c-s)" stroke-width="5.5" stroke-linejoin="round"/>
      <circle cx="${pullX}" cy="205" r="19" fill="var(--c-h)" stroke="var(--bg-card)" stroke-width="3"/>
      ${measureSVG}
      ${badge(46, 36, 330, 44, topPlate, 'hl-k-text')}
      ${badge(395, 36, 210, 44, xText, 'hl-h-text')}
      ${sc.pe !== undefined && !sc.solveX && sc.gen !== 's_eq_find_k' && sc.gen !== 's_eq_find_x_h'
        ? badge(395, 92, 210, 42, solved.pe ? `PE_s = ${fmt(sc.pe)} J` : 'PE_s = ? J', 'hl-s-text') : ''}
    `);
  }

  function popupScene(sc, solved = {}) {
    return wrapSVG('Spring pop-up launcher', `
      <rect x="60" y="362" width="520" height="24" rx="6" fill="var(--border-color)"/>
      <path d="M 180 362 L 164 344 L 196 326 L 164 308 L 196 290 L 180 274" fill="none" stroke="var(--c-s)" stroke-width="5"/>
      <circle cx="180" cy="252" r="20" fill="var(--c-h)" stroke="var(--text-main)" stroke-width="2.5"/>
      <text x="180" y="258" text-anchor="middle" class="sv-text sv-small" style="fill:#fff">${fmt(sc.m)} kg</text>
      <path d="M 215 245 Q 290 95 360 120" fill="none" stroke="var(--accent)" stroke-width="3" stroke-dasharray="7 5"/>
      <circle cx="360" cy="120" r="20" fill="var(--c-g)" stroke="var(--text-main)" stroke-width="2.5"/>
      <line x1="360" y1="142" x2="360" y2="362" stroke="var(--c-h)" stroke-width="3.5" stroke-dasharray="6 4"/>
      ${badge(46, 38, 250, 42, `k = ${fmt(sc.k)} N/m  |  g = 10 m/s²`, 'hl-k-text')}
      ${badge(46, 92, 250, 42, sc.gen === 'm_transfer_h' ? (solved.x ? `x = ${fmt(sc.x)} m` : 'x = ? m') : `x = ${fmt(sc.x)} m`, 'hl-s-text')}
      ${badge(395, 224, 185, 42, sc.gen === 'm_transfer_h' ? `h = ${fmt(sc.h)} m` : (solved.h ? `h = ${fmt(sc.h)} m` : 'h = ? m'), 'hl-h-text')}
      ${solved.pe ? badge(395, 42, 185, 42, `PE = ${fmt(sc.pe)} J`, 'hl-g-text') : ''}
    `);
  }

  function forScenario(sc, solved = {}) {
    if (!sc) return predictStretch(1, true);
    switch (sc.scene) {
      case 'crane': return craneScene(sc, solved);
      case 'lander': return landerScene(sc, solved);
      case 'elevator': return elevatorScene(sc, solved);
      case 'coaster': return coasterScene(sc, solved);
      case 'zipline': return ziplineScene(sc, solved);
      case 'diver': return diverScene(sc, solved);
      case 'popup':
      case 'popup_h': return popupScene(sc, solved);
      default: return slingshotScene(sc, solved);
    }
  }

  window.Scene = { wrapSVG, badge, predictStretch, forScenario };
})();
