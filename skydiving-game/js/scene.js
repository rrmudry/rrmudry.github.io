// Terminal Velocity Lab — Unified SVG Stage: Drop Chamber, Side-by-Side FBD, & CAST Analog Instruments with 2.5x Loupes

(function () {
  const P = () => window.TVPhys;
  const sub = (base, s) => `${base}<tspan dy="3.5" font-size="0.72em">${s}</tspan><tspan dy="-3.5"> </tspan>`;

  function drawSkydiver(cx, cy, posture, t) {
    const sway = Math.sin(t * 4) * 1.4;
    if (posture === 'chute') {
      // Continuous 7-cell ram-air canopy wing + upright jumper holding steering toggles
      const xs = [-68, -49, -30, -10, 10, 30, 49, 68];
      const topY = x => -108 + 0.0032 * x * x;
      const botY = x => -78 + 0.0022 * x * x;
      const colors = ['#dc2626', '#f8fafc', '#f59e0b', '#dc2626', '#f59e0b', '#f8fafc', '#dc2626'];
      const canopy = colors.map((fill, idx) => {
        const x0 = xs[idx], x1 = xs[idx + 1], xm = (x0 + x1) / 2;
        const yt0 = topY(x0), ytm = topY(xm) - 3, yt1 = topY(x1);
        const yb0 = botY(x0), ybm = botY(xm) - 2, yb1 = botY(x1);
        return `
          <path d="M ${x0} ${yb0.toFixed(1)} L ${x0} ${yt0.toFixed(1)} Q ${xm} ${ytm.toFixed(1)} ${x1} ${yt1.toFixed(1)} L ${x1} ${yb1.toFixed(1)} Q ${xm} ${ybm.toFixed(1)} ${x0} ${yb0.toFixed(1)} Z" fill="${fill}" stroke="#0f172a" stroke-width="1.6" stroke-linejoin="round"/>
          <path d="M ${(x0 + 1.5).toFixed(1)} ${yb0.toFixed(1)} Q ${xm} ${(ybm + 4).toFixed(1)} ${(x1 - 1.5).toFixed(1)} ${yb1.toFixed(1)} Q ${xm} ${(ybm - 1).toFixed(1)} ${(x0 + 1.5).toFixed(1)} ${yb0.toFixed(1)} Z" fill="#1e293b"/>`;
      }).join('');
      const lines = [-64, -40, -18, 0, 18, 40, 64].map(lx => {
        const rx = lx < 0 ? -9 : lx > 0 ? 9 : 0;
        const yB = botY(lx) + 3;
        return `<line x1="${lx}" y1="${yB.toFixed(1)}" x2="${rx}" y2="-24" stroke="#334155" stroke-width="1.25" opacity="0.85"/>`;
      }).join('');
      return `
        <g transform="translate(${cx},${cy})">
          ${lines}
          ${canopy}
          <!-- Left & right risers + yellow steering toggles -->
          <line x1="-9" y1="-24" x2="-6" y2="-4" stroke="#0f172a" stroke-width="2.4"/>
          <line x1="9" y1="-24" x2="6" y2="-4" stroke="#0f172a" stroke-width="2.4"/>
          <circle cx="-11" cy="-16" r="2.6" fill="#facc15" stroke="#0f172a" stroke-width="1"/>
          <circle cx="11" cy="-16" r="2.6" fill="#facc15" stroke="#0f172a" stroke-width="1"/>
          <!-- Raised arms holding toggles -->
          <path d="M -7 -5 L -12 -15 M 7 -5 L 12 -15" stroke="#0284c7" stroke-width="4.5" stroke-linecap="round"/>
          <path d="M -7 -5 L -12 -15 M 7 -5 L 12 -15" stroke="#0f172a" stroke-width="1.2" stroke-linecap="round"/>
          <circle cx="-12" cy="-16" r="2.5" fill="#1e293b"/>
          <circle cx="12" cy="-16" r="2.5" fill="#1e293b"/>
          <!-- Upright jumpsuit torso & harness -->
          <rect x="-8" y="-8" width="16" height="24" rx="5" fill="#0284c7" stroke="#0f172a" stroke-width="1.8"/>
          <path d="M -5 -8 L -3 16 M 5 -8 L 3 16 M -7 6 L 7 6" stroke="#1e293b" stroke-width="1.8"/>
          <rect x="-6" y="-5" width="12" height="7" rx="2" fill="#f97316" opacity="0.9"/>
          <!-- Upright legs & boots -->
          <path d="M -4 15 L -6 33 M 4 15 L 6 33" stroke="#0369a1" stroke-width="6" stroke-linecap="round"/>
          <path d="M -4 15 L -6 33 M 4 15 L 6 33" stroke="#0f172a" stroke-width="1.4" stroke-linecap="round"/>
          <ellipse cx="-6.5" cy="36" rx="4" ry="2.6" fill="#1e293b"/>
          <ellipse cx="6.5" cy="36" rx="4" ry="2.6" fill="#1e293b"/>
          <!-- White helmet + dark visor -->
          <circle cx="0" cy="-17" r="7.5" fill="#f8fafc" stroke="#0f172a" stroke-width="1.8"/>
          <path d="M -4.5 -18 Q 0 -14 4.5 -18 L 4 -15 Q 0 -12 -4 -15 Z" fill="#1e293b"/>
        </g>`;
    }

    if (posture === 'pencil') {
      return `
        <g transform="translate(${cx},${cy + sway * 0.4})">
          <!-- Legs pressed straight together pointing UP -->
          <path d="M -3.5 -40 L -3.5 -12 M 3.5 -40 L 3.5 -12" stroke="#0369a1" stroke-width="6.5" stroke-linecap="round"/>
          <path d="M -3.5 -40 L -3.5 -12 M 3.5 -40 L 3.5 -12" stroke="#0f172a" stroke-width="1.3" stroke-linecap="round"/>
          <rect x="-7" y="-44" width="6" height="6" rx="2" fill="#1e293b"/>
          <rect x="1" y="-44" width="6" height="6" rx="2" fill="#1e293b"/>
          <!-- Orange parachute rig on back -->
          <rect x="-11" y="-12" width="7" height="20" rx="3" fill="#f97316" stroke="#0f172a" stroke-width="1.5"/>
          <!-- Streamlined vertical torso -->
          <rect x="-7.5" y="-14" width="15" height="28" rx="6" fill="#0284c7" stroke="#0f172a" stroke-width="1.8"/>
          <path d="M -7 -2 L 7 -2 M -7 6 L 7 6" stroke="#1e293b" stroke-width="1.6"/>
          <!-- Arms tucked tightly along sides -->
          <path d="M -8.5 11 L -9 -9 M 8.5 11 L 9 -9" stroke="#0369a1" stroke-width="4.5" stroke-linecap="round"/>
          <path d="M -8.5 11 L -9 -9 M 8.5 11 L 9 -9" stroke="#0f172a" stroke-width="1.2" stroke-linecap="round"/>
          <circle cx="-9" cy="-10" r="2.4" fill="#1e293b"/>
          <circle cx="9" cy="-10" r="2.4" fill="#1e293b"/>
          <!-- Helmet pointing straight DOWN -->
          <circle cx="0" cy="23" r="8.5" fill="#f8fafc" stroke="#0f172a" stroke-width="1.8"/>
          <path d="M -5 25 Q 0 30 5 25 L 4 28 Q 0 32 -4 28 Z" fill="#1e293b"/>
        </g>`;
    }

    if (posture === 'spread') {
      return `
        <g transform="translate(${cx},${cy + sway})">
          <!-- Wind cupping arcs underneath -->
          <path d="M -38 20 Q -20 26 -6 22 M 6 22 Q 20 26 38 20" fill="none" stroke="var(--blue)" stroke-width="1.6" opacity="0.45" stroke-linecap="round"/>
          <!-- Wide spread legs (behind/outward, boots catching wind) -->
          <path d="M -12 4 L -26 12 L -36 18 M 12 4 L 26 12 L 36 18" fill="none" stroke="#0369a1" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="M -12 4 L -26 12 L -36 18 M 12 4 L 26 12 L 36 18" fill="none" stroke="#0f172a" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/>
          <circle cx="-38" cy="19" r="3.4" fill="#1e293b"/>
          <circle cx="38" cy="19" r="3.4" fill="#1e293b"/>
          <!-- Wide spread arms -->
          <path d="M -15 -5 L -31 -11 L -44 -16 M 15 -5 L 31 -11 L 44 -16" fill="none" stroke="#0284c7" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="M -15 -5 L -31 -11 L -44 -16 M 15 -5 L 31 -11 L 44 -16" fill="none" stroke="#0f172a" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/>
          <circle cx="-46" cy="-17" r="3" fill="#1e293b"/>
          <circle cx="46" cy="-17" r="3" fill="#1e293b"/>
          <!-- Orange rig peeking behind shoulders -->
          <rect x="-11" y="-16" width="22" height="14" rx="4" fill="#f97316" stroke="#0f172a" stroke-width="1.6"/>
          <!-- Wide belly-down torso -->
          <ellipse cx="0" cy="0" rx="18" ry="10" fill="#0284c7" stroke="#0f172a" stroke-width="1.8"/>
          <path d="M -10 -7 L -6 8 M 10 -7 L 6 8" stroke="#1e293b" stroke-width="1.8"/>
          <!-- Helmeted head lifted forward -->
          <circle cx="0" cy="-14" r="8.5" fill="#f8fafc" stroke="#0f172a" stroke-width="1.8"/>
          <path d="M -5.5 -14 Q 0 -10 5.5 -14 L 5 -10.5 Q 0 -7 -5 -10.5 Z" fill="#1e293b"/>
        </g>`;
    }

    // belly arch (side profile, facing right, belly-down convex-downward arch)
    return `
      <g transform="translate(${cx},${cy + sway})">
        <!-- Far arm & leg (slightly darker for depth) -->
        <path d="M 15 3 L 28 -2 L 36 -11" fill="none" stroke="#0369a1" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
        <circle cx="37" cy="-12" r="2.6" fill="#1e293b"/>
        <path d="M -17 4 L -31 3 L -40 -11" fill="none" stroke="#0369a1" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
        <ellipse cx="-41" cy="-13" rx="4" ry="2.5" transform="rotate(-35 -41 -13)" fill="#1e293b"/>

        <!-- Torso arched belly-down (convex downward!) -->
        <path d="M -20 1 Q 0 16 20 1 L 17 -6 Q 0 5 -17 -6 Z" fill="#0284c7" stroke="#0f172a" stroke-width="1.8" stroke-linejoin="round"/>

        <!-- Orange parachute rig backpack on upper back -->
        <rect x="-15" y="-11" width="21" height="11" rx="4" fill="#f97316" stroke="#0f172a" stroke-width="1.6"/>
        <path d="M -2 -11 L -2 5 M 4 -10 L 6 6" stroke="#1e293b" stroke-width="1.8"/>

        <!-- Near leg kicking up into wind -->
        <path d="M -18 3 L -34 1 L -44 -16" fill="none" stroke="#0284c7" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M -18 3 L -34 1 L -44 -16" fill="none" stroke="#0f172a" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/>
        <ellipse cx="-45" cy="-18" rx="4.5" ry="2.6" transform="rotate(-40 -45 -18)" fill="#1e293b"/>

        <!-- Near arm reaching forward into wind -->
        <path d="M 14 2 L 26 0 L 35 -10" fill="none" stroke="#0284c7" stroke-width="5.2" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M 14 2 L 26 0 L 35 -10" fill="none" stroke="#0f172a" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/>
        <circle cx="36" cy="-11" r="2.8" fill="#1e293b"/>

        <!-- White helmet + dark visor goggles looking forward/down -->
        <circle cx="24" cy="-6" r="8.5" fill="#f8fafc" stroke="#0f172a" stroke-width="1.8"/>
        <path d="M 26 -9 L 32.5 -7 L 31.5 -2.5 L 25.5 -4.5 Z" fill="#1e293b"/>
      </g>`;
  }

  function arrow(x1, y1, x2, y2, color, id) {
    const len = Math.hypot(x2 - x1, y2 - y1);
    if (len < 6) return '';
    const ang = Math.atan2(y2 - y1, x2 - x1);
    const hx = x2 - 9 * Math.cos(ang), hy = y2 - 9 * Math.sin(ang);
    const px = 5.5 * Math.sin(ang), py = -5.5 * Math.cos(ang);
    return `
      <line x1="${x1}" y1="${y1}" x2="${hx.toFixed(1)}" y2="${hy.toFixed(1)}" stroke="${color}" stroke-width="4.2" stroke-linecap="round"/>
      <polygon points="${x2},${y2} ${(hx + px).toFixed(1)},${(hy + py).toFixed(1)} ${(hx - px).toFixed(1)},${(hy - py).toFixed(1)}" fill="${color}"/>`;
  }

  // Semicircular Airspeed Dial (0..100 m/s) + 2.5x Magnifying Loupe
  function drawAirspeedGauge(ox, oy, w, h, v, latched, showDigital) {
    const cx = ox + w / 2, cy = oy + 96, r = 68;
    const vmax = 100;
    const clamped = Math.max(0, Math.min(vmax, v));
    const angFor = val => Math.PI + (val / vmax) * Math.PI; // 180 deg -> 360 deg (left to right top arc)

    let g = `<rect x="${ox}" y="${oy}" width="${w}" height="${h}" rx="10" class="sv-plate"/>`;
    g += `<text x="${cx}" y="${oy + 18}" text-anchor="middle" class="sv-text" font-size="13">Airspeed Dial (m/s)</text>`;
    g += `<path d="M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy} Z" class="sv-dial"/>`;

    // Dial ticks
    for (let s = 0; s <= vmax; s += 5) {
      const a = angFor(s);
      const major = s % 20 === 0, mid = s % 10 === 0;
      const rIn = major ? r - 12 : mid ? r - 8 : r - 5;
      const x1 = cx + rIn * Math.cos(a), y1 = cy + rIn * Math.sin(a);
      const x2 = cx + r * Math.cos(a), y2 = cy + r * Math.sin(a);
      g += `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="var(--ink)" stroke-width="${major ? 2 : 1.1}"/>`;
      if (major) {
        const lx = cx + (r - 22) * Math.cos(a), ly = cy + (r - 22) * Math.sin(a) + 4;
        g += `<text x="${lx.toFixed(1)}" y="${ly.toFixed(1)}" text-anchor="middle" class="sv-text" font-size="10.5">${s}</text>`;
      }
    }

    // Needle
    const na = angFor(clamped);
    g += `<line x1="${cx}" y1="${cy}" x2="${(cx + (r - 8) * Math.cos(na)).toFixed(1)}" y2="${(cy + (r - 8) * Math.sin(na)).toFixed(1)}" stroke="#0284c7" stroke-width="3" stroke-linecap="round"/>`;
    g += `<circle cx="${cx}" cy="${cy}" r="5" fill="#0f172a"/>`;

    // 2.5x Magnifying Loupe centered at current speed
    const lx = ox + 12, ly = oy + 112, lw = w - 24, lh = 52;
    const span = 12; // ±6 m/s
    const vMin = Math.max(0, Math.min(vmax - span, clamped - span / 2));
    const vMax = vMin + span;
    const clipId = 'clip-v-loupe';
    g += `<defs><clipPath id="${clipId}"><rect x="${lx}" y="${ly}" width="${lw}" height="${lh}" rx="8"/></clipPath></defs>`;
    g += `<rect x="${lx}" y="${ly}" width="${lw}" height="${lh}" rx="8" class="sv-dial" stroke="#0284c7" stroke-width="2"/>`;
    g += `<g clip-path="url(#${clipId})">`;
    const scaleY = ly + 32;
    g += `<line x1="${lx}" y1="${scaleY}" x2="${lx + lw}" y2="${scaleY}" stroke="var(--ink)" stroke-width="1.5"/>`;
    for (let t = Math.ceil(vMin); t <= Math.floor(vMax); t++) {
      const tx = lx + ((t - vMin) / span) * lw;
      const big = t % 5 === 0;
      g += `<line x1="${tx.toFixed(1)}" y1="${scaleY}" x2="${tx.toFixed(1)}" y2="${scaleY - (big ? 13 : 7)}" stroke="var(--ink)" stroke-width="${big ? 2 : 1.1}"/>`;
      if (big) {
        g += `<text x="${tx.toFixed(1)}" y="${scaleY - 16}" text-anchor="middle" class="sv-text" font-size="11">${t}</text>`;
      }
    }
    const px = lx + ((clamped - vMin) / span) * lw;
    g += `<line x1="${px.toFixed(1)}" y1="${ly}" x2="${px.toFixed(1)}" y2="${ly + lh}" stroke="#dc2626" stroke-width="2.2"/>`;
    g += `</g>`;
    g += `<text x="${lx + 5}" y="${ly + lh - 4}" class="sv-muted" font-size="9.5">2.5× loupe (1 m/s marks)</text>`;

    // Digital readout only for Conceptual (Periods 1-3) once latched
    if (showDigital && latched) {
      g += `<rect x="${cx - 46}" y="${oy + h - 24}" width="92" height="20" rx="5" class="sv-lcd"/>`;
      g += `<text x="${cx}" y="${oy + h - 10}" text-anchor="middle" class="sv-lcd-text" font-size="12">${v.toFixed(1)} m/s</text>`;
    }
    return g;
  }

  // Drag Force Gauge (0..1800 N) + 2.5x Loupe (10 N ticks, 50 N labels)
  function drawDragGauge(ox, oy, w, h, fDrag, latched, showDigital) {
    const cx = ox + w / 2, fMax = 1800;
    const clamped = Math.max(0, Math.min(fMax, fDrag));
    const overflow = fDrag > fMax;

    let g = `<rect x="${ox}" y="${oy}" width="${w}" height="${h}" rx="10" class="sv-plate"/>`;
    g += `<text x="${cx}" y="${oy + 18}" text-anchor="middle" class="sv-text" font-size="13">${sub('F', 'drag')}Gauge (N)</text>`;

    // Horizontal full-range bar (0..1800 N)
    const bx = ox + 14, by = oy + 42, bw = w - 28;
    g += `<rect x="${bx}" y="${by - 6}" width="${bw}" height="12" rx="4" fill="var(--subcard)" stroke="var(--line-2)"/>`;
    const fillW = (clamped / fMax) * bw;
    g += `<rect x="${bx}" y="${by - 6}" width="${fillW.toFixed(1)}" height="12" rx="4" fill="#059669" opacity="0.85"/>`;
    for (let f = 0; f <= fMax; f += 300) {
      const fx = bx + (f / fMax) * bw;
      g += `<line x1="${fx.toFixed(1)}" y1="${by + 6}" x2="${fx.toFixed(1)}" y2="${by + 11}" stroke="var(--ink)" stroke-width="1.3"/>`;
      if (f % 600 === 0) g += `<text x="${fx.toFixed(1)}" y="${by + 21}" text-anchor="middle" class="sv-text" font-size="9.5">${f}</text>`;
    }
    const mx = bx + fillW;
    g += `<polygon points="${mx.toFixed(1)},${by - 8} ${(mx - 4).toFixed(1)},${by - 14} ${(mx + 4).toFixed(1)},${by - 14}" fill="#dc2626"/>`;
    if (overflow) {
      g += `<text x="${ox + w - 12}" y="${oy + 31}" text-anchor="end" fill="#dc2626" font-weight="800" font-size="10">SPIKE &gt;1800 N!</text>`;
    }

    // 2.5x Magnifying Loupe centered at current F_drag
    const lx = ox + 12, ly = oy + 72, lw = w - 24, lh = 52;
    const span = 180; // ±90 N
    const fMin = Math.max(0, Math.min(fMax - span, clamped - span / 2));
    const fTop = fMin + span;
    const clipId = 'clip-f-loupe';
    g += `<defs><clipPath id="${clipId}"><rect x="${lx}" y="${ly}" width="${lw}" height="${lh}" rx="8"/></clipPath></defs>`;
    g += `<rect x="${lx}" y="${ly}" width="${lw}" height="${lh}" rx="8" class="sv-dial" stroke="#059669" stroke-width="2"/>`;
    g += `<g clip-path="url(#${clipId})">`;
    const scaleY = ly + 32;
    g += `<line x1="${lx}" y1="${scaleY}" x2="${lx + lw}" y2="${scaleY}" stroke="var(--ink)" stroke-width="1.5"/>`;
    const firstTick = Math.ceil(fMin / 10) * 10;
    for (let f = firstTick; f <= fTop; f += 10) {
      const fx = lx + ((f - fMin) / span) * lw;
      const big = f % 50 === 0;
      g += `<line x1="${fx.toFixed(1)}" y1="${scaleY}" x2="${fx.toFixed(1)}" y2="${scaleY - (big ? 13 : 7)}" stroke="var(--ink)" stroke-width="${big ? 2 : 1.1}"/>`;
      if (big) {
        g += `<text x="${fx.toFixed(1)}" y="${scaleY - 16}" text-anchor="middle" class="sv-text" font-size="10.5">${f}</text>`;
      }
    }
    const pfx = lx + ((clamped - fMin) / span) * lw;
    g += `<line x1="${pfx.toFixed(1)}" y1="${ly}" x2="${pfx.toFixed(1)}" y2="${ly + lh}" stroke="#dc2626" stroke-width="2.2"/>`;
    g += `</g>`;
    g += `<text x="${lx + 5}" y="${ly + lh - 4}" class="sv-muted" font-size="9.5">2.5× loupe (10 N marks)</text>`;

    if (showDigital && latched) {
      g += `<rect x="${cx - 46}" y="${oy + h - 23}" width="92" height="19" rx="5" class="sv-lcd"/>`;
      g += `<text x="${cx}" y="${oy + h - 10}" text-anchor="middle" class="sv-lcd-text" font-size="11.5">${Math.round(fDrag)} N</text>`;
    }
    return g;
  }

  function render(container, opts) {
    const { sim, rig, showDigital } = opts;
    const Phys = P();
    const pos = Phys.POSTURES[sim.posture] || Phys.POSTURES.belly;

    // 1. Drop Chamber (0..440)
    const chamberX = 8, chamberY = 8, chamberW = 436, chamberH = 404;
    let svg = `<defs>
      <linearGradient id="skyGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="var(--sky-top)"/>
        <stop offset="100%" stop-color="var(--sky-bot)"/>
      </linearGradient>
      <clipPath id="clipChamber"><rect x="${chamberX}" y="${chamberY}" width="${chamberW}" height="${chamberH}" rx="10"/></clipPath>
    </defs>`;

    svg += `<rect x="${chamberX}" y="${chamberY}" width="${chamberW}" height="${chamberH}" rx="10" fill="url(#skyGrad)" stroke="var(--line)" stroke-width="1.5"/>`;
    svg += `<g clip-path="url(#clipChamber)">`;

    // Parallax clouds & speed lines based on distance fallen
    const fallen = Phys.START_ALT - sim.alt;
    const cloudOffsets = [
      { x: 115, y: 90, s: 1.0 },
      { x: 350, y: 185, s: 0.85 },
      { x: 185, y: 300, s: 1.1 },
      { x: 385, y: 370, s: 0.75 }
    ];
    cloudOffsets.forEach(c => {
      const cy = ((c.y - fallen * 1.4) % 460 + 460) % 460 - 30;
      svg += `<g transform="translate(${c.x},${cy.toFixed(1)}) scale(${c.s})" opacity="0.48">
        <ellipse cx="0" cy="0" rx="34" ry="13" fill="#ffffff"/>
        <ellipse cx="-16" cy="-5" rx="18" ry="11" fill="#ffffff"/>
        <ellipse cx="14" cy="-4" rx="20" ry="10" fill="#ffffff"/>
      </g>`;
    });

    // Wind streaks proportional to speed
    if (sim.v > 2) {
      const streakLen = Math.min(48, 8 + sim.v * 0.45);
      for (let i = 0; i < 9; i++) {
        const sx = 95 + i * 38;
        const sy = ((i * 67 - fallen * 3.2) % 420 + 420) % 420;
        svg += `<line x1="${sx}" y1="${sy.toFixed(1)}" x2="${sx}" y2="${(sy + streakLen).toFixed(1)}" stroke="var(--blue)" stroke-width="1.4" opacity="0.28" stroke-linecap="round"/>`;
      }
    }

    // Ground if close to 0 m
    if (sim.alt < 120) {
      const gy = chamberY + chamberH - Math.max(0, (120 - sim.alt) * 0.7);
      svg += `<rect x="${chamberX}" y="${gy.toFixed(1)}" width="${chamberW}" height="120" fill="#22c55e" opacity="0.45"/>`;
    }

    // Altitude Ruler on left of chamber
    svg += `<rect x="${chamberX}" y="${chamberY}" width="60" height="${chamberH}" fill="var(--card)" opacity="0.88"/>`;
    svg += `<line x1="${chamberX + 60}" y1="${chamberY}" x2="${chamberX + 60}" y2="${chamberY + chamberH}" stroke="var(--line-2)" stroke-width="1.5"/>`;
    const pxPerM = 0.6;
    const altTop = sim.alt + 320, altBot = sim.alt - 320;
    const startTick = Math.floor(altBot / 100) * 100;
    for (let a = startTick; a <= altTop; a += 100) {
      if (a < 0) continue;
      const ty = 210 - (a - sim.alt) * pxPerM;
      if (ty < chamberY + 12 || ty > chamberY + chamberH - 10) continue;
      const major = a % 500 === 0;
      svg += `<line x1="${chamberX + 60}" y1="${ty.toFixed(1)}" x2="${chamberX + (major ? 44 : 52)}" y2="${ty.toFixed(1)}" stroke="var(--ink)" stroke-width="${major ? 1.8 : 1}"/>`;
      if (major) {
        svg += `<text x="${chamberX + 41}" y="${(ty + 4).toFixed(1)}" text-anchor="end" class="sv-text" font-size="10.5">${a}</text>`;
      }
    }
    svg += `<text x="${chamberX + 26}" y="${chamberY + 16}" text-anchor="middle" class="sv-muted" font-size="10">alt (m)</text>`;

    // Skydiver + Pictorial Force Vectors (per-posture anchors so arrows never slice through jumper or canopy)
    const anchors = {
      belly:  { y: 212, up: 24, dn: 24, maxFd: 130 },
      spread: { y: 212, up: 26, dn: 26, maxFd: 130 },
      pencil: { y: 212, up: 48, dn: 44, maxFd: 120 },
      chute:  { y: 250, up: 112, dn: 46, maxFd: 110 }
    };
    const anc = anchors[sim.posture] || anchors.belly;
    const divX = 252, divY = anc.y;
    const fScale = 105 / 1600; // 1600 N -> 105 px
    const fgLen = Math.max(16, Math.min(115, sim.Fg * fScale));
    const fdLen = Math.min(anc.maxFd, sim.Fdrag * fScale);

    svg += drawSkydiver(divX, divY, sim.posture, sim.t);

    // Pictorial F_g (down) and F_drag (up)
    svg += arrow(divX, divY + anc.dn, divX, divY + anc.dn + fgLen, '#dc2626', 'pFg');
    svg += `<text x="${divX + 10}" y="${(divY + anc.dn + 8 + fgLen * 0.65).toFixed(1)}" fill="#dc2626" font-weight="800" font-size="13">${sub('F', 'g')}</text>`;
    if (fdLen >= 6) {
      svg += arrow(divX, divY - anc.up, divX, divY - anc.up - fdLen, '#0284c7', 'pFd');
      svg += `<text x="${divX + 10}" y="${(divY - anc.up - 2 - fdLen * 0.55).toFixed(1)}" fill="#0284c7" font-weight="800" font-size="13">${sub('F', 'drag')}</text>`;
    }

    // Apparatus badges on picture (numbers live on apparatus!)
    svg += `<rect x="78" y="18" width="198" height="44" rx="7" class="sv-plate"/>`;
    svg += `<text x="88" y="36" class="sv-text" font-size="12.5">Mass: ${sim.mass} kg · ${pos.label}</text>`;
    svg += `<text x="88" y="53" class="sv-muted" font-size="11.5">Drag Area C<tspan dy="3" font-size="9">d</tspan><tspan dy="-3">·A = ${sim.cdA.toFixed(2)} m²</tspan></text>`;

    svg += `</g>`;

    // 2. Side-by-Side Free-Body Diagram (452..620)
    const fbdX = 452, fbdY = 8, fbdW = 166, fbdH = 404;
    const fbdCx = fbdX + fbdW / 2, fbdCy = 196;
    const fbdScale = 120 / 1600;
    const bFg = Math.max(18, Math.min(135, sim.Fg * fbdScale));
    const bFd = Math.min(148, sim.Fdrag * fbdScale);
    const balanced = sim.latched || (sim.t > 0.5 && Math.abs(sim.Fnet) < 4);

    svg += `<rect x="${fbdX}" y="${fbdY}" width="${fbdW}" height="${fbdH}" rx="10" class="sv-plate"/>`;
    svg += `<text x="${fbdCx}" y="${fbdY + 22}" text-anchor="middle" class="sv-text" font-size="13.5">Free-Body Diagram</text>`;
    svg += `<line x1="${fbdX + 16}" y1="${fbdY + 32}" x2="${fbdX + fbdW - 16}" y2="${fbdY + 32}" stroke="var(--line)" stroke-width="1"/>`;

    svg += arrow(fbdCx, fbdCy, fbdCx, fbdCy + bFg, '#dc2626', 'fFg');
    svg += `<text x="${fbdCx + 10}" y="${(fbdCy + bFg * 0.65).toFixed(1)}" fill="#dc2626" font-weight="800" font-size="13.5">${sub('F', 'g')}</text>`;
    if (bFd >= 6) {
      svg += arrow(fbdCx, fbdCy, fbdCx, fbdCy - bFd, '#0284c7', 'fFd');
      svg += `<text x="${fbdCx + 10}" y="${(fbdCy - bFd * 0.55).toFixed(1)}" fill="#0284c7" font-weight="800" font-size="13.5">${sub('F', 'drag')}</text>`;
    }
    svg += `<circle cx="${fbdCx}" cy="${fbdCy}" r="6.5" fill="var(--ink)"/>`;

    // Congruence tick marks when balanced
    if (balanced) {
      const mUp = fbdCy - bFd * 0.5, mDn = fbdCy + bFg * 0.5;
      svg += `<line x1="${fbdCx - 7}" y1="${mUp - 2}" x2="${fbdCx + 7}" y2="${mUp - 2}" stroke="#059669" stroke-width="2.2"/>`;
      svg += `<line x1="${fbdCx - 7}" y1="${mUp + 2}" x2="${fbdCx + 7}" y2="${mUp + 2}" stroke="#059669" stroke-width="2.2"/>`;
      svg += `<line x1="${fbdCx - 7}" y1="${mDn - 2}" x2="${fbdCx + 7}" y2="${mDn - 2}" stroke="#059669" stroke-width="2.2"/>`;
      svg += `<line x1="${fbdCx - 7}" y1="${mDn + 2}" x2="${fbdCx + 7}" y2="${mDn + 2}" stroke="#059669" stroke-width="2.2"/>`;
    }

    // Net force & acceleration status box at bottom of FBD
    const netDir = Math.abs(sim.Fnet) < 4 ? '0 N (Balanced!)' : sim.Fnet > 0 ? `${Math.round(sim.Fnet)} N ↓` : `${Math.round(Math.abs(sim.Fnet))} N ↑`;
    svg += `<rect x="${fbdX + 10}" y="${fbdY + fbdH - 64}" width="${fbdW - 20}" height="54" rx="7" fill="${balanced ? 'var(--green-soft)' : 'var(--subcard)'}" stroke="${balanced ? 'var(--green)' : 'var(--line)'}"/>`;
    svg += `<text x="${fbdCx}" y="${fbdY + fbdH - 42}" text-anchor="middle" class="sv-text" font-size="12">${sub('F', 'net')}= ${netDir}</text>`;
    svg += `<text x="${fbdCx}" y="${fbdY + fbdH - 22}" text-anchor="middle" class="sv-muted" font-size="11.5">a = ${sim.a.toFixed(1)} m/s²</text>`;

    // 3. Analog Instruments (626..812)
    svg += drawAirspeedGauge(626, 8, 186, 192, sim.v, sim.latched, showDigital);
    svg += drawDragGauge(626, 206, 186, 152, sim.Fdrag, sim.latched, showDigital);

    // Timer & Altitude pills
    svg += `<rect x="626" y="364" width="90" height="48" rx="8" class="sv-plate"/>`;
    svg += `<text x="671" y="381" text-anchor="middle" class="sv-muted" font-size="10.5">Time (t)</text>`;
    svg += `<text x="671" y="401" text-anchor="middle" class="sv-text" font-size="14">${sim.t.toFixed(1)} s</text>`;

    svg += `<rect x="722" y="364" width="90" height="48" rx="8" class="sv-plate"/>`;
    svg += `<text x="767" y="381" text-anchor="middle" class="sv-muted" font-size="10.5">Altitude</text>`;
    svg += `<text x="767" y="401" text-anchor="middle" class="sv-text" font-size="14">${Math.round(sim.alt)} m</text>`;

    container.innerHTML = `<svg viewBox="0 0 820 420" class="scene-svg" role="img" aria-label="Skydiver simulation, free-body diagram, and analog gauges">${svg}</svg>`;
  }

  window.TVScene = { render };
})();
