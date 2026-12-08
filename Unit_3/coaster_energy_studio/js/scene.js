// Roller Coaster Energy Lab — Live SVG Energy HUD overlay + Quiz visual diagrams.
(function () {
  const CE = window.CE;
  const esc = s => String(s === null || s === undefined ? '' : s).replace(/[&<>"]/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]));

  function nearestStation(u) {
    let best = null, minD = 0.045;
    for (const [k, su] of Object.entries(CE.STATION_U)) {
      const d = Math.abs(u - su);
      if (d < minD) { minD = d; best = k; }
    }
    return best;
  }

  // Crisp see-through SVG HUD layered over the 3D WebGL canvas
  function hudOverlay(st, label = '') {
    const eTot = Math.max(1, st.eTotal || 1);
    const barH = 112;
    const hPE = Math.round((st.pe / eTot) * barH);
    const hKE = Math.round((st.ke / eTot) * barH);
    const hTh = Math.round(((st.eThermal || 0) / eTot) * barH);
    const station = nearestStation(st.u);
    const badge = st.stalled ? '⚠ STALLED (Rolling Back!)' : (station ? `Station ${station}` : (st.rolling ? 'Rolling…' : 'Ready'));
    const badgeCol = st.stalled ? '#be123c' : (station ? '#7c3aed' : '#0284c7');

    const colBar = (x, h, color, title, val) => `
      <rect x="${x}" y="38" width="42" height="${barH}" rx="4" fill="#e2e8f0" fill-opacity="0.7" stroke="#94a3b8" stroke-width="1"/>
      <rect x="${x}" y="${38 + barH - h}" width="42" height="${h}" rx="4" fill="${color}"/>
      <text x="${x + 21}" y="166" text-anchor="middle" font-family="Outfit,sans-serif" font-size="11.5" font-weight="800" fill="${color}">${title}</text>
      <text x="${x + 21}" y="180" text-anchor="middle" font-family="Outfit,sans-serif" font-size="11" font-weight="800" fill="#0f172a">${CE.fmt(val / 1000, 1)}kJ</text>`;

    return `<svg viewBox="0 0 760 500" class="scene-svg" aria-hidden="true">
      <!-- Top-left Live Telemetry Panel -->
      <rect x="14" y="12" width="248" height="106" rx="10" fill="#ffffff" fill-opacity="0.9" stroke="#cbd5e1" stroke-width="1.8"/>
      <rect x="24" y="20" width="150" height="22" rx="6" fill="${badgeCol}"/>
      <text x="99" y="35" text-anchor="middle" font-family="Outfit,sans-serif" font-size="12" font-weight="800" fill="#ffffff">${esc(badge)}</text>
      <text x="24" y="61" font-family="Outfit,sans-serif" font-size="14" font-weight="800" fill="#7c3aed">Height h = ${CE.fmt(st.h, 1)} m</text>
      <text x="24" y="83" font-family="Outfit,sans-serif" font-size="14" font-weight="800" fill="#0284c7">Speed v = ${CE.fmt(st.v, 1)} m/s</text>
      <text x="24" y="105" font-family="Outfit,sans-serif" font-size="13" font-weight="700" fill="#0f766e">Mass m = ${CE.fmtInt(st.m)} kg  |  Friction: ${st.friction ? 'ON' : 'OFF'}</text>

      <!-- Top-right Live Energy Bar Chart -->
      <rect x="492" y="12" width="254" height="176" rx="10" fill="#ffffff" fill-opacity="0.92" stroke="#cbd5e1" stroke-width="1.8"/>
      <text x="619" y="30" text-anchor="middle" font-family="Outfit,sans-serif" font-size="12.5" font-weight="800" fill="#0f172a">LIVE ENERGY BAR CHART</text>
      ${colBar(506, hPE, '#7c3aed', 'PEg', st.pe)}
      ${colBar(560, hKE, '#0284c7', 'KE', st.ke)}
      ${colBar(614, hTh, '#ea580c', 'Heat', st.eThermal || 0)}
      ${colBar(668, barH, '#0f766e', 'Total', eTot)}

      ${label ? `<rect x="210" y="12" width="268" height="28" rx="8" fill="#0f172a" fill-opacity="0.82"/>
        <text x="344" y="31" text-anchor="middle" font-family="Outfit,sans-serif" font-size="13" font-weight="800" fill="#ffffff">${esc(label)}</text>` : ''}
    </svg>`;
  }

  // Dedicated high-contrast diagrams for Mastery Check Q1..Q5
  function quizScene(it) {
    if (!it) return '';
    if (it.id === 'q_bar_sum' || it.id === 'q_friction') {
      const eT = it.eTotal || it.eStart || 100000;
      const pe = it.pe || it.peEnd || 40000;
      const ke = it.id === 'q_bar_sum' ? 0 : (it.keEnd || 15000);
      const barH = 160;
      const hp = Math.round((pe / eT) * barH);
      const hk = Math.round((ke / eT) * barH);
      return `<svg viewBox="0 0 600 360" class="scene-svg" role="img" aria-label="Roller coaster energy bar chart">
        <rect width="600" height="360" rx="14" fill="#f8fafc"/>
        <text x="300" y="36" text-anchor="middle" font-family="Outfit,sans-serif" font-size="19" font-weight="800" fill="#0f172a">${it.id === 'q_bar_sum' ? 'Conservation of Energy Bar Chart' : 'Energy Accounting With Track Friction'}</text>
        <line x1="80" y1="255" x2="520" y2="255" stroke="#0f172a" stroke-width="2.5"/>
        <!-- E_total -->
        <rect x="115" y="${255 - barH}" width="72" height="${barH}" rx="6" fill="#0f766e"/>
        <text x="151" y="280" text-anchor="middle" font-family="Outfit,sans-serif" font-size="14" font-weight="800" fill="#0f766e">Etotal</text>
        <text x="151" y="300" text-anchor="middle" font-family="Outfit,sans-serif" font-size="14" font-weight="800" fill="#0f172a">${CE.fmtInt(eT)} J</text>
        <!-- PE_g -->
        <rect x="235" y="${255 - hp}" width="72" height="${hp}" rx="6" fill="#7c3aed"/>
        <text x="271" y="280" text-anchor="middle" font-family="Outfit,sans-serif" font-size="14" font-weight="800" fill="#7c3aed">PEg</text>
        <text x="271" y="300" text-anchor="middle" font-family="Outfit,sans-serif" font-size="14" font-weight="800" fill="#0f172a">${CE.fmtInt(pe)} J</text>
        <!-- KE -->
        <rect x="345" y="${it.id === 'q_bar_sum' ? 255 - 90 : 255 - hk}" width="72" height="${it.id === 'q_bar_sum' ? 90 : hk}" rx="6" fill="${it.id === 'q_bar_sum' ? '#e0f2fe' : '#0284c7'}" stroke="#0284c7" stroke-width="2.5" ${it.id === 'q_bar_sum' ? 'stroke-dasharray="6 4"' : ''}/>
        <text x="381" y="280" text-anchor="middle" font-family="Outfit,sans-serif" font-size="14" font-weight="800" fill="#0284c7">KE</text>
        <text x="381" y="300" text-anchor="middle" font-family="Outfit,sans-serif" font-size="14" font-weight="800" fill="#0f172a">${it.id === 'q_bar_sum' ? '? J' : CE.fmtInt(ke) + ' J'}</text>
        ${it.id === 'q_friction' ? `
          <rect x="445" y="${255 - 65}" width="65" height="65" rx="6" fill="#ffedd5" stroke="#ea580c" stroke-width="2.5" stroke-dasharray="6 4"/>
          <text x="477" y="280" text-anchor="middle" font-family="Outfit,sans-serif" font-size="14" font-weight="800" fill="#ea580c">Heat</text>
          <text x="477" y="300" text-anchor="middle" font-family="Outfit,sans-serif" font-size="14" font-weight="800" fill="#0f172a">? J</text>
        ` : ''}
      </svg>`;
    }

    if (it.id === 'q_mid_hill') {
      return `<svg viewBox="0 0 600 360" class="scene-svg" role="img" aria-label="Coaster hill C energy calculation">
        <rect width="600" height="360" rx="14" fill="#f8fafc"/>
        <text x="300" y="34" text-anchor="middle" font-family="Outfit,sans-serif" font-size="19" font-weight="800" fill="#0f172a">Hill A (${it.hStart} m) → Valley → Hill C (${it.hMid} m)</text>
        <path d="M 60 110 Q 150 280 260 280 Q 380 280 480 185 L 540 215" fill="none" stroke="#0284c7" stroke-width="6" stroke-linecap="round"/>
        <line x1="50" y1="285" x2="550" y2="285" stroke="#0f172a" stroke-width="3"/>
        <circle cx="80" cy="112" r="11" fill="#7c3aed"/>
        <text x="85" y="92" font-family="Outfit,sans-serif" font-size="14" font-weight="800" fill="#7c3aed">Start hA = ${it.hStart} m (m = ${it.m} kg)</text>
        <circle cx="480" cy="185" r="11" fill="#0f766e"/>
        <text x="475" y="164" text-anchor="middle" font-family="Outfit,sans-serif" font-size="14" font-weight="800" fill="#0f766e">Hill C: hC = ${it.hMid} m</text>
      </svg>`;
    }

    if (it.id === 'q_max_hill') {
      return `<svg viewBox="0 0 600 360" class="scene-svg" role="img" aria-label="Can a coaster climb a taller hill without an engine">
        <rect width="600" height="360" rx="14" fill="#f8fafc"/>
        <text x="300" y="34" text-anchor="middle" font-family="Outfit,sans-serif" font-size="19" font-weight="800" fill="#0f172a">Can a Coaster Climb a Taller Hill (${it.hTall} m)?</text>
        <path d="M 70 130 Q 180 290 300 290 Q 410 290 500 85" fill="none" stroke="#0284c7" stroke-width="6" stroke-linecap="round"/>
        <line x1="60" y1="130" x2="530" y2="130" stroke="#7c3aed" stroke-width="2.5" stroke-dasharray="7 5"/>
        <text x="120" y="114" font-family="Outfit,sans-serif" font-size="14" font-weight="800" fill="#7c3aed">Start h = ${it.hStart} m (Max Energy Level)</text>
        <text x="500" y="72" text-anchor="middle" font-family="Outfit,sans-serif" font-size="14" font-weight="800" fill="#be123c">Target ${it.hTall} m</text>
        <circle cx="80" cy="128" r="11" fill="#ef4444"/>
      </svg>`;
    }

    return `<svg viewBox="0 0 600 360" class="scene-svg" role="img" aria-label="Comparing two different coaster masses on the same hill">
      <rect width="600" height="360" rx="14" fill="#f8fafc"/>
      <text x="300" y="36" text-anchor="middle" font-family="Outfit,sans-serif" font-size="19" font-weight="800" fill="#0f172a">Same Drop Height · Empty vs. Full Coaster (2× Mass)</text>
      <path d="M 70 95 Q 240 280 510 280" fill="none" stroke="#0284c7" stroke-width="6"/>
      <rect x="65" y="74" width="38" height="18" rx="4" fill="#0f766e"/>
      <text x="120" y="88" font-family="Outfit,sans-serif" font-size="14" font-weight="800" fill="#0f766e">Empty (500 kg) vs. Loaded (1,000 kg)</text>
      <text x="300" y="210" text-anchor="middle" font-family="Outfit,sans-serif" font-size="17" font-weight="800" fill="#7c3aed">m · g · h = ½ · m · v²</text>
      <text x="300" y="318" text-anchor="middle" font-family="Outfit,sans-serif" font-size="14" font-weight="700" fill="#334155">What happens to KE and bottom speed v when mass doubles?</text>
    </svg>`;
  }

  window.Scene = { hudOverlay, quizScene };
})();
