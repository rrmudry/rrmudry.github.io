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

    // Jump scene next to vertical meter stick (0 to 1.6 m mapped to y=300..60)
    const maxM = Math.max(1.5, h_m * 1.15, h_pred * 1.15);
    const yOf = m => 300 - (Math.min(m, maxM) / maxM) * 230;
    const peakY = h_m > 0 ? yOf(h_m) : yOf(maxM * 0.65);
    const predY = h_pred > 0 ? yOf(h_pred) : null;

    let ticks = '';
    const step = maxM <= 1.6 ? 0.2 : 0.5;
    for (let m = 0; m <= maxM + 0.001; m += step) {
      const y = yOf(m);
      ticks += `<line x1="118" y1="${y}" x2="132" y2="${y}" stroke="#0f172a" stroke-width="2"/>`;
      ticks += `<text x="110" y="${y + 5}" text-anchor="end" class="svg-tick">${JL.fmt(m, 1)} m</text>`;
    }

    return `<svg viewBox="0 0 600 360" class="scene-svg" role="img" aria-label="Jumpee vertical launch beside a meter stick showing PEs at bottom, KE during launch, and PEg at peak height">
      <rect x="0" y="0" width="600" height="360" rx="14" class="svg-bg"/>
      <text x="320" y="32" text-anchor="middle" class="svg-title">${esc(label || 'Vertical Launch Next to Meter Stick')}</text>

      <!-- Desk -->
      <line x1="60" y1="300" x2="540" y2="300" stroke="#0f172a" stroke-width="3"/>
      <rect x="60" y="300" width="480" height="14" fill="#e2e8f0"/>

      <!-- Vertical Meter Stick -->
      <rect x="122" y="62" width="16" height="238" rx="3" fill="#fef08a" stroke="#0f172a" stroke-width="2"/>
      ${ticks}

      <!-- Launch trajectory arrow -->
      <line x1="290" y1="265" x2="290" y2="${peakY + 26}" stroke="#0284c7" stroke-width="3" stroke-dasharray="7 5"/>
      <polygon points="290,${peakY + 18} 283,${peakY + 32} 297,${peakY + 32}" fill="#0284c7"/>

      <!-- Compressed Jumpee at desk -->
      ${drawJumpee(220, 300, 48, masses, true)}
      <text x="220" y="336" text-anchor="middle" class="svg-sub">1. Compressed (PEs)</text>

      <!-- Peak Jumpee -->
      ${drawJumpee(290, peakY + 20, 68, masses, false)}
      ${h_m > 0 ? `<line x1="138" y1="${peakY}" x2="365" y2="${peakY}" stroke="#7c3aed" stroke-width="2.2" stroke-dasharray="5 4"/>
        <rect x="370" y="${peakY - 14}" width="155" height="28" rx="7" fill="#f5f3ff" stroke="#7c3aed" stroke-width="1.8"/>
        <text x="447" y="${peakY + 5}" text-anchor="middle" class="svg-accent-purple">Peak h = ${JL.fmt(h_m, 2)} m</text>` : ''}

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

  // Mastery Check problem card scene
  function quizProblem(it) {
    return `<svg viewBox="0 0 600 360" class="scene-svg" role="img" aria-label="Mastery Check physics diagram">
      <rect x="0" y="0" width="600" height="360" rx="14" class="svg-bg"/>
      <text x="300" y="42" text-anchor="middle" class="svg-title">Mastery Check · Energy Conservation</text>
      <rect x="60" y="74" width="480" height="220" rx="14" fill="#f8fafc" stroke="#cbd5e1" stroke-width="2"/>
      ${drawJumpee(160, 260, 74, it.mult ? Math.min(3, it.mult - 1) : 1, false)}
      <text x="240" y="130" class="svg-accent-purple">PEs = ½ · k · x²</text>
      <text x="240" y="168" class="svg-accent-cyan">KE = ½ · m · v²</text>
      <text x="240" y="206" class="svg-accent-teal">PEg = m · g · h  (g = 10 m/s²)</text>
      <text x="240" y="248" class="svg-sub">PEs (bottom) = KE (launch) = PEg (peak)</text>
    </svg>`;
  }

  window.Scene = Object.assign(window.Scene || {}, { benchScene, quizProblem, drawJumpee });
})();
