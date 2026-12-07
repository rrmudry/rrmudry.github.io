// Jumpeez Pop-Up Energy Lab — crisp high-contrast SVG bench apparatus scenes (Jumpee + vertical meter stick).
(function () {
  const JL = window.JL;
  const esc = s => String(s === null || s === undefined ? '' : s).replace(/[&<>"]/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]));

  // Draw a cute, high-contrast mesh Jumpee at (cx, bottomY) with given height hPx and added masses count
  function drawJumpee(cx, bottomY, hPx, masses = 0, compressed = false) {
    const topY = bottomY - hPx;
    const w = compressed ? 34 : 26;
    const meshColor = '#0f766e';
    const headColor = '#f59e0b';
    let out = '';
    // Base ring
    out += `<ellipse cx="${cx}" cy="${bottomY - 3}" rx="${w * 0.6}" ry="5" fill="#1e293b"/>`;
    // Mesh criss-cross body
    out += `<path d="M ${cx - w / 2} ${bottomY - 4} Q ${cx - w * 0.65} ${(bottomY + topY) / 2} ${cx - 12} ${topY + 14} L ${cx + 12} ${topY + 14} Q ${cx + w * 0.65} ${(bottomY + topY) / 2} ${cx + w / 2} ${bottomY - 4} Z" fill="#ccfbf1" stroke="${meshColor}" stroke-width="2.5"/>`;
    const bands = 4;
    for (let i = 1; i < bands; i++) {
      const y = topY + 16 + (i / bands) * (hPx - 20);
      out += `<line x1="${cx - w * 0.45}" y1="${y}" x2="${cx + w * 0.45}" y2="${y}" stroke="${meshColor}" stroke-width="1.4" stroke-dasharray="4 3"/>`;
    }
    // Foam head
    out += `<circle cx="${cx}" cy="${topY + 10}" r="14" fill="${headColor}" stroke="#0f172a" stroke-width="2"/>`;
    out += `<circle cx="${cx - 4.5}" cy="${topY + 8}" r="2.2" fill="#0f172a"/><circle cx="${cx + 4.5}" cy="${topY + 8}" r="2.2" fill="#0f172a"/>`;
    out += `<path d="M ${cx - 5} ${topY + 14} Q ${cx} ${topY + 18} ${cx + 5} ${topY + 14}" fill="none" stroke="#0f172a" stroke-width="1.8" stroke-linecap="round"/>`;
    // Taped added masses on head
    for (let m = 0; m < masses; m++) {
      const my = topY - 6 - m * 7;
      out += `<rect x="${cx - 12}" y="${my}" width="24" height="6" rx="2" fill="#64748b" stroke="#0f172a" stroke-width="1.4"/>`;
    }
    return out;
  }

  // Bench scene: compression (setup) OR vertical jump next to meter stick (measure / predict)
  function benchScene(opts = {}) {
    const mode = opts.mode || 'jump';
    const masses = opts.masses || 0;
    const h_m = opts.h_m || 0;
    const h_pred = opts.h_pred || 0;
    const L0 = opts.L0 || 9.0;
    const Lc = opts.Lc || 4.0;
    const label = opts.label || '';

    if (mode === 'compress') {
      return `<svg viewBox="0 0 600 360" class="scene-svg" role="img" aria-label="Diagram comparing resting Jumpee height L0 and compressed height Lc to measure compression x">
        <rect x="0" y="0" width="600" height="360" rx="14" class="svg-bg"/>
        <text x="300" y="34" text-anchor="middle" class="svg-title">Measure Compression: x = L₀ − Lc</text>
        <!-- Desk line -->
        <line x1="40" y1="290" x2="560" y2="290" stroke="#0f172a" stroke-width="3"/>
        <rect x="40" y="290" width="520" height="16" fill="#e2e8f0"/>

        <!-- Left: Resting Jumpee (L0) -->
        ${drawJumpee(180, 290, 120, 0, false)}
        <line x1="120" y1="170" x2="120" y2="290" stroke="#0284c7" stroke-width="2.5"/>
        <line x1="112" y1="170" x2="128" y2="170" stroke="#0284c7" stroke-width="2.5"/>
        <line x1="112" y1="290" x2="128" y2="290" stroke="#0284c7" stroke-width="2.5"/>
        <text x="104" y="234" text-anchor="end" class="svg-accent-cyan">L₀ (${JL.fmt(L0)} cm)</text>
        <text x="180" y="330" text-anchor="middle" class="svg-sub">1. Resting (0 N)</text>

        <!-- Right: Compressed Jumpee (Lc) -->
        ${drawJumpee(410, 290, 56, 0, true)}
        <!-- Dashed L0 reference -->
        <line x1="340" y1="170" x2="480" y2="170" stroke="#94a3b8" stroke-width="2" stroke-dasharray="6 4"/>
        <!-- x bracket -->
        <line x1="472" y1="170" x2="472" y2="234" stroke="#7c3aed" stroke-width="3"/>
        <line x1="464" y1="170" x2="480" y2="170" stroke="#7c3aed" stroke-width="3"/>
        <line x1="464" y1="234" x2="480" y2="234" stroke="#7c3aed" stroke-width="3"/>
        <text x="488" y="207" class="svg-accent-purple">x = L₀ − Lc</text>
        <!-- Lc bracket -->
        <line x1="350" y1="234" x2="350" y2="290" stroke="#0f766e" stroke-width="2.5"/>
        <text x="340" y="266" text-anchor="end" class="svg-sub">Lc (${JL.fmt(Lc)} cm)</text>
        <text x="410" y="330" text-anchor="middle" class="svg-sub">2. Pressed Flat (PEs stored)</text>
      </svg>`;
    }

    // Jump scene next to 2 vertically stacked meter sticks (0 to 2.0 m mapped to y=300..62)
    const maxM = Math.max(2.0, h_m * 1.15, h_pred * 1.15);
    const yOf = m => 300 - (Math.min(m, maxM) / maxM) * 238;
    const peakY = h_m > 0 ? yOf(h_m) : yOf(maxM * 0.6);
    const predY = h_pred > 0 ? yOf(h_pred) : null;
    const seamY = yOf(1.0);

    let ticks = '';
    const step = maxM <= 2.1 ? 0.5 : 0.5;
    for (let m = 0; m <= maxM + 0.001; m += step) {
      const y = yOf(m);
      ticks += `<line x1="118" y1="${y}" x2="132" y2="${y}" stroke="#0f172a" stroke-width="2"/>`;
      ticks += `<text x="110" y="${y + 5}" text-anchor="end" class="svg-tick">${Math.round(m * 100)} cm</text>`;
    }

    return `<svg viewBox="0 0 600 360" class="scene-svg" role="img" aria-label="Jumpee vertical launch beside 2 stacked meter sticks showing PEs at bottom, KE during launch, and PEg at peak height">
      <rect x="0" y="0" width="600" height="360" rx="14" class="svg-bg"/>
      <text x="320" y="32" text-anchor="middle" class="svg-title">${esc(label || 'Vertical Launch Next to 2 Stacked Meter Sticks')}</text>

      <!-- Desk -->
      <line x1="116" y1="300" x2="540" y2="300" stroke="#0f172a" stroke-width="3"/>
      <rect x="116" y="300" width="424" height="14" fill="#e2e8f0"/>

      <!-- 2 Stacked Vertical Meter Sticks (0–1.0 m bottom, 1.0–2.0 m top) -->
      <rect x="122" y="${seamY}" width="16" height="${300 - seamY}" rx="2" fill="#fef08a" stroke="#0f172a" stroke-width="2"/>
      <rect x="122" y="62" width="16" height="${seamY - 62}" rx="2" fill="#fde047" stroke="#0f172a" stroke-width="2"/>
      <line x1="119" y1="${seamY}" x2="141" y2="${seamY}" stroke="#0f172a" stroke-width="3"/>
      ${ticks}

      <!-- Launch trajectory arrow -->
      ${peakY + 84 < 265 ? `<line x1="290" y1="265" x2="290" y2="${peakY + 84}" stroke="#0284c7" stroke-width="3" stroke-dasharray="7 5"/>
      <polygon points="290,${peakY + 74} 283,${peakY + 88} 297,${peakY + 88}" fill="#0284c7"/>` : ''}

      <!-- Compressed Jumpee at desk -->
      ${drawJumpee(220, 300, 48, masses, true)}
      <text x="220" y="336" text-anchor="middle" class="svg-sub">1. Compressed (PEs)</text>

      <!-- Peak Jumpee (top of foam head aligned to peakY) -->
      ${drawJumpee(290, peakY + 72, 68, masses, false)}
      ${h_m > 0 ? `<line x1="138" y1="${peakY}" x2="355" y2="${peakY}" stroke="#7c3aed" stroke-width="2.2" stroke-dasharray="5 4"/>
        <rect x="360" y="${peakY - 14}" width="210" height="28" rx="7" fill="#f5f3ff" stroke="#7c3aed" stroke-width="1.8"/>
        <text x="465" y="${peakY + 5}" text-anchor="middle" class="svg-accent-purple">Peak h = ${Math.round(h_m * 100)} cm (${JL.fmt(h_m, 2)} m)</text>` : ''}

      ${predY !== null ? `<line x1="138" y1="${predY}" x2="365" y2="${predY}" stroke="#d97706" stroke-width="2.5" stroke-dasharray="6 4"/>
        <rect x="370" y="${predY - 14}" width="175" height="28" rx="7" fill="#fffbeb" stroke="#d97706" stroke-width="1.8"/>
        <text x="457" y="${predY + 5}" text-anchor="middle" class="svg-accent-amber">Predicted h = ${JL.fmt(h_pred, 2)} m</text>` : ''}

      <!-- Energy Stage Legend -->
      <rect x="378" y="214" width="188" height="72" rx="10" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.5"/>
      <text x="392" y="236" class="svg-sub">1. Pressed: max PEs</text>
      <text x="392" y="256" class="svg-accent-cyan">2. Launch: max KE</text>
      <text x="392" y="276" class="svg-accent-purple">3. Peak: max PEg = m·g·h</text>
    </svg>`;
  }

  // Mastery Check problem card scene — tailored visual diagram per question
  function quizProblem(it) {
    if (it && it.id === 'q_subtract') {
      const b = it.baseG || 12, t = it.totG || 23;
      return `<svg viewBox="0 0 600 360" class="scene-svg" role="img" aria-label="Diagram showing Jumpee plus screw base mass plus mystery object equals total mass">
        <rect x="0" y="0" width="600" height="360" rx="14" class="svg-bg"/>
        <text x="300" y="34" text-anchor="middle" class="svg-title">Isolating the Attached Mystery Object Mass</text>

        <!-- Box 1: Jumpee + Screw (Base) -->
        <rect x="30" y="62" width="146" height="196" rx="12" fill="#f0fdfa" stroke="#0f766e" stroke-width="2"/>
        ${drawJumpee(103, 198, 72, 0, false)}
        <rect x="99" y="106" width="8" height="14" rx="2" fill="#475569" stroke="#0f172a" stroke-width="1.2"/>
        <text x="103" y="222" text-anchor="middle" class="svg-accent-teal">Jumpee + Screw</text>
        <text x="103" y="244" text-anchor="middle" class="svg-title" style="font-size:16px;">${b} g</text>

        <!-- Plus -->
        <text x="197" y="168" text-anchor="middle" class="svg-title" style="font-size:28px;">+</text>

        <!-- Box 2: Mystery Object (?) -->
        <rect x="218" y="62" width="146" height="196" rx="12" fill="#fffbeb" stroke="#d97706" stroke-width="2.5" stroke-dasharray="6 4"/>
        <rect x="266" y="114" width="50" height="50" rx="10" fill="#fef3c7" stroke="#d97706" stroke-width="2.5"/>
        <text x="291" y="149" text-anchor="middle" class="svg-accent-amber" style="font-size:28px;">?</text>
        <text x="291" y="222" text-anchor="middle" class="svg-accent-amber">Mystery Object</text>
        <text x="291" y="244" text-anchor="middle" class="svg-title" style="font-size:16px;">? g</text>

        <!-- Equals -->
        <text x="385" y="168" text-anchor="middle" class="svg-title" style="font-size:28px;">=</text>

        <!-- Box 3: Total from Trendline -->
        <rect x="406" y="62" width="164" height="196" rx="12" fill="#f5f3ff" stroke="#7c3aed" stroke-width="2.2"/>
        ${drawJumpee(488, 204, 72, 0, false)}
        <rect x="470" y="104" width="36" height="22" rx="5" fill="#fef3c7" stroke="#d97706" stroke-width="2"/>
        <text x="488" y="119" text-anchor="middle" font-size="12" font-weight="800" fill="#b45309">?</text>
        <text x="488" y="224" text-anchor="middle" class="svg-accent-purple">Total (Trendline)</text>
        <text x="488" y="246" text-anchor="middle" class="svg-title" style="font-size:16px;">${t} g</text>

        <!-- Bottom visual subtraction bar -->
        <rect x="70" y="280" width="460" height="54" rx="10" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.8"/>
        <text x="300" y="303" text-anchor="middle" class="svg-sub">To find the Mystery Object alone, subtract the Base from the Total:</text>
        <text x="300" y="324" text-anchor="middle" class="svg-accent-purple">Total (${t} g)  −  Base (${b} g)  =  Mystery Object (? g)</text>
      </svg>`;
    }

    if (it && it.id === 'q_scale') {
      const mult = it.mult || 2, hB = it.hBase || 1.2;
      return `<svg viewBox="0 0 600 360" class="scene-svg" role="img" aria-label="Comparing jump height for original mass versus heavier mass with the same stored energy">
        <rect x="0" y="0" width="600" height="360" rx="14" class="svg-bg"/>
        <text x="300" y="34" text-anchor="middle" class="svg-title">Same Stored Energy · ${mult}× More Mass</text>
        <line x1="60" y1="300" x2="540" y2="300" stroke="#0f172a" stroke-width="3"/>
        <rect x="60" y="300" width="480" height="12" fill="#e2e8f0"/>

        <!-- Left: 1x Mass -->
        ${drawJumpee(180, 146, 68, 0, false)}
        <line x1="120" y1="74" x2="240" y2="74" stroke="#0284c7" stroke-width="2.4" stroke-dasharray="5 4"/>
        <text x="180" y="64" text-anchor="middle" class="svg-accent-cyan">h = ${JL.fmt(hB, 2)} m</text>
        <text x="180" y="334" text-anchor="middle" class="svg-sub">Original Mass (1×)</text>

        <!-- Right: mult x Mass -->
        ${drawJumpee(410, 240, 68, Math.min(4, mult), false)}
        <line x1="350" y1="168" x2="470" y2="168" stroke="#7c3aed" stroke-width="2.4" stroke-dasharray="5 4"/>
        <text x="410" y="${160 - Math.min(4, mult) * 7 - 10}" text-anchor="middle" class="svg-accent-purple">New height = ? m</text>
        <text x="410" y="334" text-anchor="middle" class="svg-accent-purple">${mult}× Heavier (Same Spring!)</text>
      </svg>`;
    }

    if (it && it.id === 'q_energy') {
      const mG = it.mG || 25, h = it.h || 0.6;
      return `<svg viewBox="0 0 600 360" class="scene-svg" role="img" aria-label="Jumpee at peak height showing mass in grams, height in meters, and PEg formula">
        <rect x="0" y="0" width="600" height="360" rx="14" class="svg-bg"/>
        <text x="300" y="34" text-anchor="middle" class="svg-title">Peak Gravitational Potential Energy (PEg)</text>
        <line x1="70" y1="296" x2="260" y2="296" stroke="#0f172a" stroke-width="3"/>
        ${drawJumpee(165, 168, 68, 2, false)}
        <line x1="110" y1="96" x2="220" y2="96" stroke="#7c3aed" stroke-width="2.2" stroke-dasharray="5 4"/>
        <line x1="115" y1="96" x2="115" y2="296" stroke="#0284c7" stroke-width="2.2"/>
        <text x="104" y="200" text-anchor="end" class="svg-accent-cyan">h = ${JL.fmt(h, 2)} m</text>
        <text x="165" y="68" text-anchor="middle" class="svg-accent-teal">m = ${mG} g</text>

        <rect x="285" y="80" width="275" height="205" rx="12" fill="#f8fafc" stroke="#cbd5e1" stroke-width="2"/>
        <text x="305" y="114" class="svg-accent-teal">1. Convert mass to kg:</text>
        <text x="320" y="140" class="svg-sub">m = ${mG} g ÷ 1,000</text>
        <text x="305" y="178" class="svg-accent-purple">2. Use g = 10 m/s²:</text>
        <text x="320" y="206" class="svg-accent-purple">PEg = m × 10 × ${JL.fmt(h, 2)}</text>
        <text x="305" y="252" class="svg-sub">Units: kg · (m/s²) · m = Joules (J)</text>
      </svg>`;
    }

    return `<svg viewBox="0 0 600 360" class="scene-svg" role="img" aria-label="Comparing ideal predicted jump height versus real measured jump height">
      <rect x="0" y="0" width="600" height="360" rx="14" class="svg-bg"/>
      <text x="300" y="34" text-anchor="middle" class="svg-title">Ideal vs. Real-World Jump Height</text>
      <line x1="70" y1="300" x2="530" y2="300" stroke="#0f172a" stroke-width="3"/>
      <rect x="70" y="300" width="460" height="12" fill="#e2e8f0"/>
      <line x1="110" y1="100" x2="490" y2="100" stroke="#7c3aed" stroke-width="2.5" stroke-dasharray="6 4"/>
      <text x="485" y="90" text-anchor="end" class="svg-accent-purple">Ideal Predicted: 0.60 m</text>
      <line x1="110" y1="138" x2="490" y2="138" stroke="#0f766e" stroke-width="2.5"/>
      <text x="485" y="160" text-anchor="end" class="svg-accent-teal">Actual Measured: 0.54 m</text>
      ${drawJumpee(240, 210, 68, 2, false)}
      <text x="300" y="336" text-anchor="middle" class="svg-sub">Where did the missing 0.06 m of energy go?</text>
    </svg>`;
  }

  window.Scene = Object.assign(window.Scene || {}, { benchScene, quizProblem, drawJumpee });
})();
