#!/usr/bin/env node
/**
 * Generates 19 high-contrast SVG reference diagrams and graphs for
 * THE_PROCTOR "Potential Energy & Hooke's Law Quiz" (`unit3_potential_energy_quiz`).
 *
 * Output directory: assets/images/proctor_pe_quiz/
 * All graphics follow WCAG AAA light-mode contrast, g = 10 m/s², real subscripts, and zero LaTeX.
 */

const fs = require('fs');
const path = require('path');

const OUT_DIR = path.join(__dirname, '..', 'assets', 'images', 'proctor_pe_quiz');
fs.mkdirSync(OUT_DIR, { recursive: true });

const FONT = 'system-ui, -apple-system, Segoe UI, Arial, sans-serif';
const INK = '#0f172a';
const MUTED = '#334155';
const GRID = '#cbd5e1';
const SUBGRID = '#e2e8f0';
const CYAN = '#0284c7';
const PURPLE = '#7c3aed';
const TEAL = '#0f766e';
const AMBER = '#b45309';
const RED = '#dc2626';

function wrapSvg(body, ariaLabel) {
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="560" height="310" viewBox="0 0 560 310" role="img" aria-label="${ariaLabel}" style="font-family:${FONT};background:#ffffff;">
  <rect x="0" y="0" width="560" height="310" fill="#ffffff"/>
  ${body}
</svg>
`;
}

function subLabel(main, sub) {
  return `${main}<tspan baseline-shift="sub" font-size="0.72em">${sub}</tspan>`;
}

function makeAxes({
  x0 = 86, x1 = 500, y0 = 248, y1 = 44,
  xMin = 0, xMax = 4, xTicks = [0, 1, 2, 3, 4], xLabel = '',
  yMin = 0, yMax = 120, yTicks = [0, 30, 60, 90, 120], yLabel = '',
  title = '', formatX = v => String(v), formatY = v => String(v)
}) {
  const px = x => x0 + ((x - xMin) / (xMax - xMin)) * (x1 - x0);
  const py = y => y0 - ((y - yMin) / (yMax - yMin)) * (y0 - y1);

  let out = '';
  if (title) {
    out += `<text x="${(x0 + x1) / 2}" y="24" text-anchor="middle" font-size="16" font-weight="800" fill="${INK}">${title}</text>`;
  }

  for (const xt of xTicks) {
    const x = px(xt);
    out += `<line x1="${x.toFixed(1)}" y1="${y1}" x2="${x.toFixed(1)}" y2="${y0}" stroke="${GRID}" stroke-width="1.2"/>`;
    out += `<text x="${x.toFixed(1)}" y="${y0 + 20}" text-anchor="middle" font-size="13" font-weight="700" fill="${INK}">${formatX(xt)}</text>`;
  }

  for (const yt of yTicks) {
    const y = py(yt);
    out += `<line x1="${x0}" y1="${y.toFixed(1)}" x2="${x1}" y2="${y.toFixed(1)}" stroke="${GRID}" stroke-width="1.2"/>`;
    out += `<text x="${x0 - 10}" y="${(y + 4.5).toFixed(1)}" text-anchor="end" font-size="13" font-weight="700" fill="${INK}">${formatY(yt)}</text>`;
  }

  out += `<line x1="${x0}" y1="${y1 - 6}" x2="${x0}" y2="${y0}" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>`;
  out += `<line x1="${x0}" y1="${y0}" x2="${x1 + 8}" y2="${y0}" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>`;

  if (xLabel) {
    out += `<text x="${(x0 + x1) / 2}" y="294" text-anchor="middle" font-size="15" font-weight="800" fill="${INK}">${xLabel}</text>`;
  }
  if (yLabel) {
    out += `<text x="24" y="${(y0 + y1) / 2}" text-anchor="middle" transform="rotate(-90 24 ${(y0 + y1) / 2})" font-size="15" font-weight="800" fill="${INK}">${yLabel}</text>`;
  }

  return { svg: out, px, py };
}

function sampleCurvePoints(fn, xStart, xEnd, steps, px, py) {
  const pts = [];
  for (let i = 0; i <= steps; i++) {
    const x = xStart + (xEnd - xStart) * (i / steps);
    const y = fn(x);
    pts.push(`${px(x).toFixed(1)},${py(y).toFixed(1)}`);
  }
  return pts.join(' ');
}

const files = {};

// 1. peg_hoist_crate_conceptual.svg
files['peg_hoist_crate_conceptual.svg'] = wrapSvg(`
  <text x="280" y="26" text-anchor="middle" font-size="16" font-weight="800" fill="${INK}">Crate Lifted Above Floor</text>
  <!-- Overhead beam and pulley -->
  <rect x="80" y="38" width="400" height="14" rx="3" fill="#e2e8f0" stroke="${INK}" stroke-width="2"/>
  <circle cx="250" cy="68" r="14" fill="#ffffff" stroke="${INK}" stroke-width="2.5"/>
  <circle cx="250" cy="68" r="3.5" fill="${INK}"/>
  <line x1="250" y1="52" x2="250" y2="68" stroke="${INK}" stroke-width="2.5"/>
  <line x1="250" y1="82" x2="250" y2="114" stroke="${INK}" stroke-width="2.6"/>

  <!-- 4 kg crate -->
  <rect x="200" y="114" width="100" height="64" rx="6" fill="#e0f2fe" stroke="${CYAN}" stroke-width="2.8"/>
  <line x1="204" y1="118" x2="296" y2="174" stroke="#7dd3fc" stroke-width="1.5" stroke-dasharray="5 4"/>
  <text x="250" y="153" text-anchor="middle" font-size="20" font-weight="800" fill="${INK}">4 kg</text>

  <!-- Floor -->
  <line x1="60" y1="264" x2="500" y2="264" stroke="${INK}" stroke-width="3.2"/>
  ${[70,110,150,190,230,270,310,350,390,430,470].map(x => `<line x1="${x}" y1="264" x2="${x-10}" y2="276" stroke="${INK}" stroke-width="1.5"/>`).join('')}
  <text x="250" y="295" text-anchor="middle" font-size="14" font-weight="800" fill="${INK}">Floor (h = 0 m)</text>

  <!-- Height dimension arrow -->
  <line x1="300" y1="178" x2="345" y2="178" stroke="${INK}" stroke-width="1.5" stroke-dasharray="4 3"/>
  <line x1="334" y1="181" x2="334" y2="261" stroke="${INK}" stroke-width="2.2"/>
  <polygon points="334,178 329,189 339,189" fill="${INK}"/>
  <polygon points="334,264 329,253 339,253" fill="${INK}"/>
  <rect x="348" y="203" width="96" height="32" rx="6" fill="#ffffff" stroke="${INK}" stroke-width="2"/>
  <text x="396" y="224" text-anchor="middle" font-size="15" font-weight="800" fill="${INK}">h = 3 m</text>

  <!-- g badge -->
  <rect x="74" y="188" width="106" height="44" rx="8" fill="#f8fafc" stroke="${INK}" stroke-width="1.8"/>
  <text x="127" y="208" text-anchor="middle" font-size="13.5" font-weight="800" fill="${INK}">g = 10 m/s² ↓</text>
  <text x="127" y="224" text-anchor="middle" font-size="11.5" font-weight="700" fill="${MUTED}">PE<tspan baseline-shift="sub" font-size="8.5">g</tspan> = m × g × h</text>
`, '4 kg crate lifted 3 m above floor with g = 10 m/s²');

// 2. peg_ref_shelf_floor.svg
files['peg_ref_shelf_floor.svg'] = wrapSvg(`
  <text x="280" y="25" text-anchor="middle" font-size="16" font-weight="800" fill="${INK}">Reference Heights: Desk vs. Floor</text>

  <!-- Wall / Shelf -->
  <line x1="90" y1="45" x2="90" y2="268" stroke="${INK}" stroke-width="3"/>
  <rect x="90" y="108" width="160" height="10" fill="#cbd5e1" stroke="${INK}" stroke-width="2"/>
  <polygon points="90,118 118,118 90,140" fill="#94a3b8" stroke="${INK}" stroke-width="1.5"/>

  <!-- 2 kg book on shelf -->
  <rect x="135" y="70" width="76" height="38" rx="4" fill="#e0f2fe" stroke="${CYAN}" stroke-width="2.5"/>
  <text x="173" y="94" text-anchor="middle" font-size="15" font-weight="800" fill="${INK}">2 kg</text>
  <text x="173" y="61" text-anchor="middle" font-size="12.5" font-weight="700" fill="${CYAN}">Textbook on Shelf</text>

  <!-- Desk -->
  <rect x="120" y="182" width="210" height="12" rx="2" fill="#ede9fe" stroke="${PURPLE}" stroke-width="2"/>
  <rect x="132" y="194" width="10" height="74" fill="#cbd5e1" stroke="${INK}" stroke-width="1.5"/>
  <rect x="308" y="194" width="10" height="74" fill="#cbd5e1" stroke="${INK}" stroke-width="1.5"/>
  <text x="225" y="214" text-anchor="middle" font-size="13" font-weight="800" fill="${PURPLE}">Desk Surface</text>

  <!-- Floor -->
  <line x1="60" y1="268" x2="505" y2="268" stroke="${INK}" stroke-width="3.2"/>
  <text x="225" y="290" text-anchor="middle" font-size="13.5" font-weight="800" fill="${INK}">Classroom Floor</text>

  <!-- Reference dashed lines -->
  <line x1="250" y1="108" x2="465" y2="108" stroke="${CYAN}" stroke-width="1.6" stroke-dasharray="5 4"/>
  <line x1="330" y1="182" x2="465" y2="182" stroke="${PURPLE}" stroke-width="1.6" stroke-dasharray="5 4"/>

  <!-- 1 m (Shelf to Desk) -->
  <line x1="370" y1="112" x2="370" y2="178" stroke="${INK}" stroke-width="2"/>
  <polygon points="370,108 366,118 374,118" fill="${INK}"/>
  <polygon points="370,182 366,172 374,172" fill="${INK}"/>
  <rect x="380" y="133" width="52" height="22" rx="4" fill="#fff" stroke="${INK}" stroke-width="1.5"/>
  <text x="406" y="148" text-anchor="middle" font-size="13" font-weight="800" fill="${INK}">1 m</text>

  <!-- 1 m (Desk to Floor) -->
  <line x1="370" y1="186" x2="370" y2="264" stroke="${INK}" stroke-width="2"/>
  <polygon points="370,182 366,192 374,192" fill="${INK}"/>
  <polygon points="370,268 366,258 374,258" fill="${INK}"/>
  <rect x="380" y="213" width="52" height="22" rx="4" fill="#fff" stroke="${INK}" stroke-width="1.5"/>
  <text x="406" y="228" text-anchor="middle" font-size="13" font-weight="800" fill="${INK}">1 m</text>

  <!-- 2 m Total -->
  <line x1="452" y1="112" x2="452" y2="264" stroke="${TEAL}" stroke-width="2.2"/>
  <polygon points="452,108 448,118 456,118" fill="${TEAL}"/>
  <polygon points="452,268 448,258 456,258" fill="${TEAL}"/>
  <rect x="462" y="175" width="76" height="26" rx="5" fill="#f0fdfa" stroke="${TEAL}" stroke-width="1.8"/>
  <text x="500" y="193" text-anchor="middle" font-size="13" font-weight="800" fill="${TEAL}">2 m total</text>

  <!-- g badge -->
  <rect x="400" y="54" width="128" height="32" rx="6" fill="#f8fafc" stroke="${INK}" stroke-width="1.8"/>
  <text x="464" y="75" text-anchor="middle" font-size="13.5" font-weight="800" fill="${INK}">g = 10 m/s² ↓</text>
`, '2 kg textbook 1 m above desk and 2 m above floor');

// 3. peg_ref_elevator_neg.svg
files['peg_ref_elevator_neg.svg'] = wrapSvg(`
  <text x="280" y="24" text-anchor="middle" font-size="16" font-weight="800" fill="${INK}">Elevator Shaft — Negative Reference Height</text>

  <!-- Building Shaft -->
  <rect x="195" y="42" width="130" height="242" fill="#f8fafc" stroke="${INK}" stroke-width="2.4"/>

  <!-- 2nd Floor h = +5 m -->
  <line x1="85" y1="68" x2="450" y2="68" stroke="${CYAN}" stroke-width="2" stroke-dasharray="6 4"/>
  <text x="90" y="61" font-size="13" font-weight="800" fill="${CYAN}">2nd Floor</text>
  <text x="90" y="84" font-size="13" font-weight="800" fill="${CYAN}">h = +5 m</text>

  <!-- Street Level h = 0 m -->
  <line x1="85" y1="188" x2="450" y2="188" stroke="${INK}" stroke-width="2.5"/>
  <text x="90" y="180" font-size="13" font-weight="800" fill="${INK}">Street Level</text>
  <text x="90" y="204" font-size="13" font-weight="800" fill="${INK}">h = 0 m</text>

  <!-- Basement h = -3 m -->
  <line x1="85" y1="260" x2="450" y2="260" stroke="${PURPLE}" stroke-width="2" stroke-dasharray="6 4"/>
  <text x="90" y="253" font-size="13" font-weight="800" fill="${PURPLE}">Basement</text>
  <text x="90" y="276" font-size="13" font-weight="800" fill="${PURPLE}">h = −3 m</text>

  <!-- Cart at bottom and top (ghost + lifted) -->
  <rect x="225" y="218" width="70" height="42" rx="4" fill="#ffffff" stroke="${PURPLE}" stroke-width="2" stroke-dasharray="4 3"/>
  <text x="260" y="244" text-anchor="middle" font-size="12" font-weight="700" fill="${PURPLE}">Start</text>

  <rect x="225" y="68" width="70" height="42" rx="4" fill="#e0f2fe" stroke="${CYAN}" stroke-width="2.6"/>
  <text x="260" y="94" text-anchor="middle" font-size="14" font-weight="800" fill="${INK}">6 kg</text>

  <!-- Upward Lift Arrow -->
  <line x1="355" y1="256" x2="355" y2="74" stroke="${TEAL}" stroke-width="3.2"/>
  <polygon points="355,68 349,82 361,82" fill="${TEAL}"/>
  <rect x="370" y="138" width="150" height="46" rx="8" fill="#f0fdfa" stroke="${TEAL}" stroke-width="2"/>
  <text x="445" y="158" text-anchor="middle" font-size="13.5" font-weight="800" fill="${TEAL}">Lifted: −3 m → +5 m</text>
  <text x="445" y="175" text-anchor="middle" font-size="12.5" font-weight="700" fill="${INK}">g = 10 m/s² ↓</text>
`, '6 kg supply cart lifted from basement h = -3 m to 2nd floor h = +5 m');

// 4. graph_peg_vs_h_3kg.svg
{
  const ax = makeAxes({
    xMax: 5, xTicks: [0, 1, 2, 3, 4, 5], xLabel: 'Height, h (m)',
    yMax: 150, yTicks: [0, 30, 60, 90, 120, 150], yLabel: `${subLabel('PE', 'g')} (J)`,
    title: 'Gravitational Potential Energy vs. Height'
  });
  const pts = [[0, 0], [1, 30], [2, 60], [3, 90], [4, 120]];
  const dots = pts.map(([x, y]) =>
    `<circle cx="${ax.px(x).toFixed(1)}" cy="${ax.py(y).toFixed(1)}" r="5.5" fill="${CYAN}" stroke="#ffffff" stroke-width="2"/>`
  ).join('');
  files['graph_peg_vs_h_3kg.svg'] = wrapSvg(`
    ${ax.svg}
    <line x1="${ax.px(0)}" y1="${ax.py(0)}" x2="${ax.px(4)}" y2="${ax.py(120)}" stroke="${CYAN}" stroke-width="3.2"/>
    <line x1="${ax.px(4)}" y1="${ax.py(120)}" x2="${ax.px(5)}" y2="${ax.py(150)}" stroke="${CYAN}" stroke-width="2.6" stroke-dasharray="7 5"/>
    ${dots}
    <circle cx="${ax.px(5)}" cy="${ax.py(150)}" r="9" fill="#fef3c7" stroke="${AMBER}" stroke-width="2.2" stroke-dasharray="3 2"/>
    <text x="${ax.px(5)}" y="${ax.py(150) + 4.5}" text-anchor="middle" font-size="13" font-weight="800" fill="${AMBER}">?</text>
  `, 'Linear graph of PEg vs Height with points at (1,30), (2,60), (3,90), (4,120) and ? at h=5 m');
}

// 5. graph_peg_vs_h_6kg.svg
{
  const ax = makeAxes({
    xMax: 4, xTicks: [0, 1, 2, 3, 4], xLabel: 'Height, h (m)',
    yMax: 240, yTicks: [0, 60, 120, 180, 240], yLabel: `${subLabel('PE', 'g')} (J)`,
    title: `${subLabel('PE', 'g')} vs. Height (Earth: g = 10 m/s²)`
  });
  const pts = [[0, 0], [1, 60], [2, 120], [3, 180], [4, 240]];
  const dots = pts.map(([x, y]) =>
    `<circle cx="${ax.px(x).toFixed(1)}" cy="${ax.py(y).toFixed(1)}" r="5.5" fill="${CYAN}" stroke="#ffffff" stroke-width="2"/>`
  ).join('');
  files['graph_peg_vs_h_6kg.svg'] = wrapSvg(`
    ${ax.svg}
    <line x1="${ax.px(0)}" y1="${ax.py(0)}" x2="${ax.px(4)}" y2="${ax.py(240)}" stroke="${CYAN}" stroke-width="3.2"/>
    ${dots}
    <rect x="${ax.px(2) - 48}" y="${ax.py(120) - 32}" width="96" height="22" rx="4" fill="#ffffff" stroke="${CYAN}" stroke-width="1.6"/>
    <text x="${ax.px(2)}" y="${ax.py(120) - 16}" text-anchor="middle" font-size="12.5" font-weight="800" fill="${INK}">(2 m, 120 J)</text>
    <rect x="${ax.px(4) - 96}" y="${ax.py(240) + 8}" width="96" height="22" rx="4" fill="#ffffff" stroke="${CYAN}" stroke-width="1.6"/>
    <text x="${ax.px(4) - 48}" y="${ax.py(240) + 23}" text-anchor="middle" font-size="12.5" font-weight="800" fill="${INK}">(4 m, 240 J)</text>
  `, 'Linear graph of PEg vs Height passing through (2 m, 120 J) and (4 m, 240 J)');
}

// 6. graph_peg_vs_h_mystery_planet.svg
{
  const ax = makeAxes({
    xMax: 4, xTicks: [0, 1, 2, 3, 4], xLabel: 'Height, h (m)',
    yMax: 160, yTicks: [0, 40, 80, 120, 160], yLabel: `${subLabel('PE', 'g')} (J)`,
    title: '10 kg Lander Crate — Unknown Planet'
  });
  files['graph_peg_vs_h_mystery_planet.svg'] = wrapSvg(`
    ${ax.svg}
    <line x1="${ax.px(0)}" y1="${ax.py(0)}" x2="${ax.px(4)}" y2="${ax.py(148)}" stroke="${PURPLE}" stroke-width="3.2"/>
    <circle cx="${ax.px(0)}" cy="${ax.py(0)}" r="5" fill="${PURPLE}" stroke="#fff" stroke-width="2"/>
    <circle cx="${ax.px(2)}" cy="${ax.py(74)}" r="6" fill="${PURPLE}" stroke="#fff" stroke-width="2"/>
    <circle cx="${ax.px(4)}" cy="${ax.py(148)}" r="6" fill="${PURPLE}" stroke="#fff" stroke-width="2"/>
    <rect x="${ax.px(2) - 46}" y="${ax.py(74) - 32}" width="92" height="22" rx="4" fill="#ffffff" stroke="${PURPLE}" stroke-width="1.6"/>
    <text x="${ax.px(2)}" y="${ax.py(74) - 16}" text-anchor="middle" font-size="12.5" font-weight="800" fill="${INK}">(2 m, 74 J)</text>
    <rect x="${ax.px(4) - 96}" y="${ax.py(148) + 10}" width="96" height="22" rx="4" fill="#ffffff" stroke="${PURPLE}" stroke-width="1.6"/>
    <text x="${ax.px(4) - 48}" y="${ax.py(148) + 25}" text-anchor="middle" font-size="12.5" font-weight="800" fill="${INK}">(4 m, 148 J)</text>
  `, '10 kg lander crate PEg vs Height on unknown planet with points (2 m, 74 J) and (4 m, 148 J)');
}

// 7. graph_peg_vs_pes_shapes.svg
{
  const panels = [
    { label: 'Graph A', x: 35,  y: 38,  color: CYAN,   shape: (x0, y0, w, h) => `<line x1="${x0}" y1="${y0 + h}" x2="${x0 + w}" y2="${y0}" stroke="${CYAN}" stroke-width="3.2"/>` },
    { label: 'Graph B', x: 163, y: 38,  color: PURPLE, shape: (x0, y0, w, h) => `<path d="M ${x0},${y0 + h} Q ${x0 + w * 0.58},${y0 + h} ${x0 + w},${y0}" fill="none" stroke="${PURPLE}" stroke-width="3.2"/>` },
    { label: 'Graph C', x: 291, y: 38,  color: TEAL,   shape: (x0, y0, w, h) => `<line x1="${x0}" y1="${y0 + h * 0.45}" x2="${x0 + w}" y2="${y0 + h * 0.45}" stroke="${TEAL}" stroke-width="3.2"/>` },
    { label: 'Graph D', x: 419, y: 38,  color: RED,    shape: (x0, y0, w, h) => `<line x1="${x0}" y1="${y0 + 6}" x2="${x0 + w}" y2="${y0 + h - 4}" stroke="${RED}" stroke-width="3.2"/>` }
  ];
  const body = panels.map(p => {
    const x0 = p.x + 22, y0 = p.y + 32, w = 82, h = 158;
    return `
      <rect x="${p.x}" y="${p.y}" width="118" height="232" rx="10" fill="#f8fafc" stroke="${GRID}" stroke-width="1.6"/>
      <text x="${p.x + 59}" y="${p.y + 21}" text-anchor="middle" font-size="14" font-weight="800" fill="${INK}">${p.label}</text>
      <line x1="${x0}" y1="${y0}" x2="${x0}" y2="${y0 + h}" stroke="${INK}" stroke-width="2.2"/>
      <line x1="${x0}" y1="${y0 + h}" x2="${x0 + w}" y2="${y0 + h}" stroke="${INK}" stroke-width="2.2"/>
      ${p.shape(x0, y0, w, h)}
      <text x="${x0 + w / 2}" y="${y0 + h + 20}" text-anchor="middle" font-size="11" font-weight="700" fill="${MUTED}">Distance (m)</text>
      <text x="${p.x + 12}" y="${y0 + h / 2}" text-anchor="middle" transform="rotate(-90 ${p.x + 12} ${y0 + h / 2})" font-size="11" font-weight="700" fill="${MUTED}">Energy (J)</text>
    `;
  }).join('');
  files['graph_peg_vs_pes_shapes.svg'] = wrapSvg(`
    <text x="280" y="23" text-anchor="middle" font-size="16" font-weight="800" fill="${INK}">Compare Energy Graph Shapes</text>
    ${body}
  `, 'Four Energy vs Distance graph shapes A linear up, B upward curve, C flat, D downward line');
}

// 8. hookes_ruler_stretch.svg
{
  const rx = xCm => 70 + xCm * 17.5; // 0 cm -> 70, 25 cm -> 507.5
  let ticks = '';
  for (let cm = 0; cm <= 25; cm++) {
    const x = rx(cm);
    const major = cm % 5 === 0;
    const h = major ? 15 : 8;
    ticks += `<line x1="${x}" y1="226" x2="${x}" y2="${226 + h}" stroke="${INK}" stroke-width="${major ? 1.8 : 1}"/>`;
    if (major) {
      ticks += `<text x="${x}" y="258" text-anchor="middle" font-size="12.5" font-weight="800" fill="${INK}">${cm}</text>`;
    }
  }
  files['hookes_ruler_stretch.svg'] = wrapSvg(`
    <text x="280" y="24" text-anchor="middle" font-size="16" font-weight="800" fill="${INK}">Rubber Band Stretch on Centimeter Ruler</text>

    <!-- Anchor post on left -->
    <rect x="58" y="54" width="12" height="170" fill="#cbd5e1" stroke="${INK}" stroke-width="2"/>

    <!-- Top scene: At Rest (0 N), L0 = 8 cm -->
    <text x="80" y="56" font-size="13.5" font-weight="800" fill="${MUTED}">At Rest (0 N) — Resting Length L<tspan baseline-shift="sub" font-size="9.5">0</tspan> = 8 cm</text>
    <rect x="${rx(0)}" y="68" width="${rx(8) - rx(0)}" height="16" rx="8" fill="#e2e8f0" stroke="${INK}" stroke-width="2.2"/>
    <line x1="${rx(8)}" y1="84" x2="${rx(8)}" y2="226" stroke="${MUTED}" stroke-width="1.5" stroke-dasharray="4 3"/>
    <text x="${rx(8)}" y="102" text-anchor="middle" font-size="12" font-weight="800" fill="${MUTED}">8 cm</text>

    <!-- Bottom scene: Pulled (3.0 N), L = 23 cm -->
    <text x="80" y="138" font-size="13.5" font-weight="800" fill="${CYAN}">Pulled with 3.0 N — Total Length L = 23 cm</text>
    <rect x="${rx(0)}" y="150" width="${rx(23) - rx(0)}" height="16" rx="8" fill="#bae6fd" stroke="${CYAN}" stroke-width="2.4"/>
    <line x1="${rx(23)}" y1="166" x2="${rx(23)}" y2="226" stroke="${CYAN}" stroke-width="1.6" stroke-dasharray="4 3"/>
    <text x="${rx(23)}" y="184" text-anchor="middle" font-size="12.5" font-weight="800" fill="${CYAN}">23 cm</text>

    <!-- Force pull arrow + spring scale pill -->
    <line x1="${rx(23)}" y1="158" x2="508" y2="158" stroke="${RED}" stroke-width="2.8"/>
    <polygon points="516,158 504,152 504,164" fill="${RED}"/>
    <rect x="444" y="122" width="76" height="24" rx="5" fill="#fef2f2" stroke="${RED}" stroke-width="1.8"/>
    <text x="482" y="139" text-anchor="middle" font-size="13" font-weight="800" fill="${RED}">F = 3.0 N</text>

    <!-- Ruler -->
    <rect x="64" y="226" width="460" height="44" rx="4" fill="#fef9c3" stroke="${INK}" stroke-width="2"/>
    ${ticks}
    <text x="288" y="290" text-anchor="middle" font-size="13.5" font-weight="800" fill="${INK}">Centimeter Ruler (cm)</text>
  `, 'Rubber band at rest L0 = 8 cm and pulled with 3.0 N to L = 23 cm on a cm ruler');
}

// 9. graph_fx_two_springs.svg
{
  const ax = makeAxes({
    xMax: 0.40, xTicks: [0, 0.10, 0.20, 0.30, 0.40], xLabel: 'Stretch, x (m)',
    yMax: 50, yTicks: [0, 10, 20, 30, 40, 50], yLabel: 'Force, F (N)',
    title: 'Force vs. Stretch — Spring A &amp; Spring B',
    formatX: v => v === 0 ? '0' : v.toFixed(2)
  });
  files['graph_fx_two_springs.svg'] = wrapSvg(`
    ${ax.svg}
    <!-- Spring A: k = 200 N/m -> (0.25, 50) -->
    <line x1="${ax.px(0)}" y1="${ax.py(0)}" x2="${ax.px(0.25)}" y2="${ax.py(50)}" stroke="${CYAN}" stroke-width="3.2"/>
    <circle cx="${ax.px(0.20)}" cy="${ax.py(40)}" r="5.8" fill="${CYAN}" stroke="#fff" stroke-width="2"/>
    <rect x="${ax.px(0.20) - 95}" y="${ax.py(40) - 14}" width="86" height="22" rx="4" fill="#fff" stroke="${CYAN}" stroke-width="1.6"/>
    <text x="${ax.px(0.20) - 52}" y="${ax.py(40) + 1}" text-anchor="middle" font-size="12" font-weight="800" fill="${CYAN}">(0.20, 40)</text>
    <text x="${ax.px(0.26)}" y="${ax.py(46)}" font-size="14" font-weight="800" fill="${CYAN}">Spring A</text>

    <!-- Spring B: k = 50 N/m -> (0.40, 20) -->
    <line x1="${ax.px(0)}" y1="${ax.py(0)}" x2="${ax.px(0.40)}" y2="${ax.py(20)}" stroke="${PURPLE}" stroke-width="3.2" stroke-dasharray="7 4"/>
    <circle cx="${ax.px(0.20)}" cy="${ax.py(10)}" r="5.5" fill="${PURPLE}" stroke="#fff" stroke-width="2"/>
    <circle cx="${ax.px(0.40)}" cy="${ax.py(20)}" r="5.8" fill="${PURPLE}" stroke="#fff" stroke-width="2"/>
    <rect x="${ax.px(0.20) - 42}" y="${ax.py(10) - 30}" width="84" height="21" rx="4" fill="#fff" stroke="${PURPLE}" stroke-width="1.6"/>
    <text x="${ax.px(0.20)}" y="${ax.py(10) - 15}" text-anchor="middle" font-size="12" font-weight="800" fill="${PURPLE}">(0.20, 10)</text>
    <rect x="${ax.px(0.40) - 88}" y="${ax.py(20) - 30}" width="84" height="21" rx="4" fill="#fff" stroke="${PURPLE}" stroke-width="1.6"/>
    <text x="${ax.px(0.40) - 46}" y="${ax.py(20) - 15}" text-anchor="middle" font-size="12" font-weight="800" fill="${PURPLE}">(0.40, 20)</text>
    <text x="${ax.px(0.35)}" y="${ax.py(24)}" text-anchor="middle" font-size="14" font-weight="800" fill="${PURPLE}">Spring B</text>
  `, 'Force vs Stretch graph comparing Spring A through (0.20 m, 40 N) and Spring B through (0.40 m, 20 N)');
}

// 10. graph_fx_triangle_area.svg
{
  const ax = makeAxes({
    xMax: 0.40, xTicks: [0, 0.10, 0.20, 0.30, 0.40], xLabel: 'Stretch, x (m)',
    yMax: 80, yTicks: [0, 20, 40, 60, 80], yLabel: 'Force, F (N)',
    title: 'Force vs. Stretch — Shaded Triangle Area',
    formatX: v => v === 0 ? '0' : v.toFixed(2)
  });
  files['graph_fx_triangle_area.svg'] = wrapSvg(`
    ${ax.svg}
    <polygon points="${ax.px(0)},${ax.py(0)} ${ax.px(0.30)},${ax.py(0)} ${ax.px(0.30)},${ax.py(60)}" fill="#bae6fd" fill-opacity="0.72" stroke="none"/>
    <line x1="${ax.px(0.30)}" y1="${ax.py(60)}" x2="${ax.px(0.30)}" y2="${ax.py(0)}" stroke="${CYAN}" stroke-width="2" stroke-dasharray="5 4"/>
    <line x1="${ax.px(0)}" y1="${ax.py(60)}" x2="${ax.px(0.30)}" y2="${ax.py(60)}" stroke="${CYAN}" stroke-width="2" stroke-dasharray="5 4"/>
    <line x1="${ax.px(0)}" y1="${ax.py(0)}" x2="${ax.px(0.40)}" y2="${ax.py(80)}" stroke="${INK}" stroke-width="3"/>
    <circle cx="${ax.px(0.30)}" cy="${ax.py(60)}" r="6" fill="${CYAN}" stroke="#fff" stroke-width="2"/>
    <rect x="${ax.px(0.30) - 52}" y="${ax.py(60) - 32}" width="104" height="22" rx="4" fill="#fff" stroke="${CYAN}" stroke-width="1.6"/>
    <text x="${ax.px(0.30)}" y="${ax.py(60) - 16}" text-anchor="middle" font-size="12.5" font-weight="800" fill="${INK}">(0.30 m, 60 N)</text>
    <text x="${ax.px(0.21)}" y="${ax.py(18)}" text-anchor="middle" font-size="14" font-weight="800" fill="${INK}">Area = ${subLabel('PE', 's')}</text>
  `, 'Force vs Stretch graph with shaded triangle up to (0.30 m, 60 N)');
}

// 11. graph_fx_series_parallel.svg
{
  const ax = makeAxes({
    x0: 255, x1: 530, y0: 245, y1: 50,
    xMax: 0.20, xTicks: [0, 0.10, 0.20], xLabel: 'Stretch, x (m)',
    yMax: 16, yTicks: [0, 4, 8, 12, 16], yLabel: '',
    formatX: v => v === 0 ? '0' : v.toFixed(2)
  });
  files['graph_fx_series_parallel.svg'] = wrapSvg(`
    <text x="280" y="24" text-anchor="middle" font-size="15.5" font-weight="800" fill="${INK}">Rubber Band Arrangements (1 Band k = 40 N/m)</text>
    <text x="205" y="148" text-anchor="middle" transform="rotate(-90 205 148)" font-size="14" font-weight="800" fill="${INK}">Force, F (N)</text>

    <!-- Left schematic panel -->
    <rect x="16" y="42" width="166" height="226" rx="10" fill="#f8fafc" stroke="${GRID}" stroke-width="1.6"/>
    <text x="99" y="64" text-anchor="middle" font-size="12.5" font-weight="800" fill="${INK}">1 Band (k = 40 N/m)</text>
    <rect x="44" y="74" width="110" height="12" rx="6" fill="#cbd5e1" stroke="${INK}" stroke-width="1.8"/>

    <text x="99" y="114" text-anchor="middle" font-size="12.5" font-weight="800" fill="${CYAN}">2 Parallel (Side-by-Side)</text>
    <rect x="44" y="122" width="110" height="10" rx="5" fill="#bae6fd" stroke="${CYAN}" stroke-width="1.8"/>
    <rect x="44" y="136" width="110" height="10" rx="5" fill="#bae6fd" stroke="${CYAN}" stroke-width="1.8"/>

    <text x="99" y="176" text-anchor="middle" font-size="12.5" font-weight="800" fill="${PURPLE}">2 Series (End-to-End)</text>
    <rect x="28" y="186" width="68" height="11" rx="5.5" fill="#ede9fe" stroke="${PURPLE}" stroke-width="1.8"/>
    <rect x="100" y="186" width="68" height="11" rx="5.5" fill="#ede9fe" stroke="${PURPLE}" stroke-width="1.8"/>
    <text x="99" y="224" text-anchor="middle" font-size="11.5" font-weight="700" fill="${MUTED}">Compare the 3 lines</text>
    <text x="99" y="240" text-anchor="middle" font-size="11.5" font-weight="700" fill="${MUTED}">at x = 0.20 m →</text>

    ${ax.svg}
    <!-- Line 1: 80 N/m (parallel) -> (0.20, 16) -->
    <line x1="${ax.px(0)}" y1="${ax.py(0)}" x2="${ax.px(0.20)}" y2="${ax.py(16)}" stroke="${CYAN}" stroke-width="3"/>
    <circle cx="${ax.px(0.20)}" cy="${ax.py(16)}" r="5" fill="${CYAN}" stroke="#fff" stroke-width="1.5"/>
    <text x="${ax.px(0.145)}" y="${ax.py(13.6)}" text-anchor="end" font-size="12" font-weight="800" fill="${CYAN}">Line 1 (16 N)</text>

    <!-- Line 2: 40 N/m (1 band) -> (0.20, 8) -->
    <line x1="${ax.px(0)}" y1="${ax.py(0)}" x2="${ax.px(0.20)}" y2="${ax.py(8)}" stroke="${INK}" stroke-width="3"/>
    <circle cx="${ax.px(0.20)}" cy="${ax.py(8)}" r="5" fill="${INK}" stroke="#fff" stroke-width="1.5"/>
    <text x="${ax.px(0.18)}" y="${ax.py(9.2)}" text-anchor="end" font-size="12" font-weight="800" fill="${INK}">Line 2: 1 Band (8 N)</text>

    <!-- Line 3: 20 N/m (series) -> (0.20, 4) -->
    <line x1="${ax.px(0)}" y1="${ax.py(0)}" x2="${ax.px(0.20)}" y2="${ax.py(4)}" stroke="${PURPLE}" stroke-width="3" stroke-dasharray="6 4"/>
    <circle cx="${ax.px(0.20)}" cy="${ax.py(4)}" r="5" fill="${PURPLE}" stroke="#fff" stroke-width="1.5"/>
    <text x="${ax.px(0.19)}" y="${ax.py(1.8)}" text-anchor="end" font-size="12" font-weight="800" fill="${PURPLE}">Line 3 (4 N)</text>
  `, 'Force vs Stretch graph showing Line 1 (80 N/m), Line 2 (1 band, 40 N/m), and Line 3 (20 N/m)');
}

// 12. graph_pes_parabola_read.svg
{
  const ax = makeAxes({
    xMax: 0.4, xTicks: [0, 0.1, 0.2, 0.3, 0.4], xLabel: 'Stretch, x (m)',
    yMax: 16, yTicks: [0, 4, 8, 12, 16], yLabel: `${subLabel('PE', 's')} (J)`,
    title: `Elastic Potential Energy (${subLabel('PE', 's')}) vs. Stretch`
  });
  const ptsStr = sampleCurvePoints(x => 100 * x * x, 0, 0.4, 32, ax.px, ax.py);
  files['graph_pes_parabola_read.svg'] = wrapSvg(`
    ${ax.svg}
    <polyline points="${ptsStr}" fill="none" stroke="${PURPLE}" stroke-width="3.2" stroke-linecap="round"/>
    <circle cx="${ax.px(0)}" cy="${ax.py(0)}" r="4.5" fill="#fff" stroke="${PURPLE}" stroke-width="2.2"/>
    <circle cx="${ax.px(0.1)}" cy="${ax.py(1)}" r="4.5" fill="#fff" stroke="${PURPLE}" stroke-width="2.2"/>
    <circle cx="${ax.px(0.2)}" cy="${ax.py(4)}" r="6" fill="${PURPLE}" stroke="#fff" stroke-width="2"/>
    <circle cx="${ax.px(0.3)}" cy="${ax.py(9)}" r="4.5" fill="#fff" stroke="${PURPLE}" stroke-width="2.2"/>
    <circle cx="${ax.px(0.4)}" cy="${ax.py(16)}" r="6" fill="${PURPLE}" stroke="#fff" stroke-width="2"/>
    <rect x="${ax.px(0.2) - 44}" y="${ax.py(4) - 32}" width="88" height="22" rx="4" fill="#fff" stroke="${PURPLE}" stroke-width="1.6"/>
    <text x="${ax.px(0.2)}" y="${ax.py(4) - 16}" text-anchor="middle" font-size="12" font-weight="800" fill="${INK}">(0.2 m, 4 J)</text>
    <rect x="${ax.px(0.4) - 98}" y="${ax.py(16) + 8}" width="92" height="22" rx="4" fill="#fff" stroke="${PURPLE}" stroke-width="1.6"/>
    <text x="${ax.px(0.4) - 52}" y="${ax.py(16) + 23}" text-anchor="middle" font-size="12" font-weight="800" fill="${INK}">(0.4 m, 16 J)</text>
  `, 'PEs vs Stretch parabola passing through (0.2 m, 4 J) and (0.4 m, 16 J)');
}

// 13. graph_pes_two_curves.svg
{
  const ax = makeAxes({
    xMax: 0.30, xTicks: [0, 0.10, 0.20, 0.30], xLabel: 'Stretch, x (m)',
    yMax: 16, yTicks: [0, 4, 8, 12, 16], yLabel: `${subLabel('PE', 's')} (J)`,
    title: 'Comparing Two Springs: Spring X vs. Spring Y',
    formatX: v => v === 0 ? '0' : v.toFixed(2)
  });
  // Spring X: k = 600 N/m -> PEs = 300 x^2 -> at x=0.20, y=12; max y=16 at x=0.2309
  const xPts = sampleCurvePoints(x => 300 * x * x, 0, Math.sqrt(16 / 300), 28, ax.px, ax.py);
  // Spring Y: k = 150 N/m -> PEs = 75 x^2 -> at x=0.20, y=3; at x=0.30, y=6.75
  const yPts = sampleCurvePoints(x => 75 * x * x, 0, 0.30, 28, ax.px, ax.py);

  files['graph_pes_two_curves.svg'] = wrapSvg(`
    ${ax.svg}
    <line x1="${ax.px(0.20)}" y1="${ax.py(12)}" x2="${ax.px(0.20)}" y2="${ax.py(0)}" stroke="${MUTED}" stroke-width="1.6" stroke-dasharray="4 3"/>
    <polyline points="${xPts}" fill="none" stroke="${CYAN}" stroke-width="3.2" stroke-linecap="round"/>
    <polyline points="${yPts}" fill="none" stroke="${PURPLE}" stroke-width="3" stroke-dasharray="7 4" stroke-linecap="round"/>
    <circle cx="${ax.px(0.20)}" cy="${ax.py(12)}" r="6" fill="${CYAN}" stroke="#fff" stroke-width="2"/>
    <circle cx="${ax.px(0.20)}" cy="${ax.py(3)}" r="6" fill="${PURPLE}" stroke="#fff" stroke-width="2"/>
    <rect x="${ax.px(0.20) - 106}" y="${ax.py(12) - 12}" width="96" height="22" rx="4" fill="#fff" stroke="${CYAN}" stroke-width="1.6"/>
    <text x="${ax.px(0.20) - 58}" y="${ax.py(12) + 3}" text-anchor="middle" font-size="12" font-weight="800" fill="${CYAN}">(0.20, 12 J)</text>
    <text x="${ax.px(0.24)}" y="${ax.py(14.8)}" font-size="14" font-weight="800" fill="${CYAN}">Spring X</text>
    <rect x="${ax.px(0.20) + 12}" y="${ax.py(3) - 11}" width="88" height="22" rx="4" fill="#fff" stroke="${PURPLE}" stroke-width="1.6"/>
    <text x="${ax.px(0.20) + 56}" y="${ax.py(3) + 4}" text-anchor="middle" font-size="12" font-weight="800" fill="${PURPLE}">(0.20, 3 J)</text>
    <text x="${ax.px(0.28)}" y="${ax.py(7.6)}" text-anchor="end" font-size="14" font-weight="800" fill="${PURPLE}">Spring Y</text>
  `, 'PEs vs Stretch comparing Spring X at (0.20 m, 12 J) and Spring Y at (0.20 m, 3 J)');
}

// 14. graph_pes_vs_x2_linear_honors.svg
{
  const ax = makeAxes({
    xMax: 0.20, xTicks: [0, 0.05, 0.10, 0.15, 0.20], xLabel: 'Stretch Squared, x² (m²)',
    yMax: 60, yTicks: [0, 15, 30, 45, 60], yLabel: `${subLabel('PE', 's')} (J)`,
    title: `Linearized Graph: ${subLabel('PE', 's')} vs. x²`,
    formatX: v => v === 0 ? '0' : v.toFixed(2)
  });
  const pts = [[0, 0], [0.05, 15], [0.10, 30], [0.15, 45], [0.20, 60]];
  const dots = pts.map(([x, y]) =>
    `<circle cx="${ax.px(x).toFixed(1)}" cy="${ax.py(y).toFixed(1)}" r="5.5" fill="${TEAL}" stroke="#fff" stroke-width="2"/>`
  ).join('');
  files['graph_pes_vs_x2_linear_honors.svg'] = wrapSvg(`
    ${ax.svg}
    <line x1="${ax.px(0)}" y1="${ax.py(0)}" x2="${ax.px(0.20)}" y2="${ax.py(60)}" stroke="${TEAL}" stroke-width="3.2"/>
    ${dots}
    <rect x="${ax.px(0.20) - 118}" y="${ax.py(60) + 10}" width="112" height="22" rx="4" fill="#fff" stroke="${TEAL}" stroke-width="1.6"/>
    <text x="${ax.px(0.20) - 62}" y="${ax.py(60) + 25}" text-anchor="middle" font-size="12" font-weight="800" fill="${INK}">(0.20 m², 60 J)</text>
  `, 'Linearized PEs vs x² graph passing through (0, 0) and (0.20 m², 60 J)');
}

// 15. bars_pogo_midflight.svg
{
  function barPanel(px, title, bars) {
    const base = 248, maxH = 144; // 12 J = 144 px -> 12 px per J
    const cols = [
      { key: subLabel('PE', 's'), val: bars.pes, color: PURPLE },
      { key: subLabel('PE', 'g'), val: bars.peg, color: CYAN },
      { key: 'KE', val: bars.ke, color: AMBER }
    ];
    const barsHtml = cols.map((c, idx) => {
      const bx = px + 18 + idx * 44;
      const bw = 30;
      if (c.val === '?') {
        return `
          <rect x="${bx}" y="${base - 84}" width="${bw}" height="84" rx="4" fill="#fef3c7" stroke="${AMBER}" stroke-width="2.2" stroke-dasharray="5 3"/>
          <text x="${bx + bw / 2}" y="${base - 38}" text-anchor="middle" font-size="18" font-weight="800" fill="${AMBER}">?</text>
          <text x="${bx + bw / 2}" y="${base + 18}" text-anchor="middle" font-size="12" font-weight="800" fill="${INK}">${c.key}</text>
        `;
      }
      const bh = c.val * 12;
      return `
        ${bh > 0 ? `<rect x="${bx}" y="${base - bh}" width="${bw}" height="${bh}" rx="3" fill="${c.color}"/>` : ''}
        <text x="${bx + bw / 2}" y="${base - bh - 6}" text-anchor="middle" font-size="11.5" font-weight="800" fill="${INK}">${c.val} J</text>
        <text x="${bx + bw / 2}" y="${base + 18}" text-anchor="middle" font-size="12" font-weight="800" fill="${INK}">${c.key}</text>
      `;
    }).join('');
    return `
      <rect x="${px}" y="44" width="156" height="236" rx="10" fill="#f8fafc" stroke="${GRID}" stroke-width="1.6"/>
      <text x="${px + 78}" y="66" text-anchor="middle" font-size="13" font-weight="800" fill="${INK}">${title}</text>
      <line x1="${px + 10}" y1="${base - 144}" x2="${px + 146}" y2="${base - 144}" stroke="${RED}" stroke-width="1.6" stroke-dasharray="5 3"/>
      <text x="${px + 144}" y="${base - 150}" text-anchor="end" font-size="10.5" font-weight="800" fill="${RED}">Total = 12 J</text>
      <line x1="${px + 12}" y1="${base}" x2="${px + 144}" y2="${base}" stroke="${INK}" stroke-width="2.2"/>
      ${barsHtml}
    `;
  }
  files['bars_pogo_midflight.svg'] = wrapSvg(`
    <text x="280" y="25" text-anchor="middle" font-size="16" font-weight="800" fill="${INK}">Pogo Stick Launch — Energy Bar Charts (g = 10 m/s²)</text>
    ${barPanel(24,  '1. Pressed Down',   { pes: 12, peg: 0, ke: 0 })}
    ${barPanel(202, '2. Halfway Up',     { pes: 0,  peg: 5, ke: '?' })}
    ${barPanel(380, '3. At Peak Height', { pes: 0,  peg: 12, ke: 0 })}
  `, '3-snapshot pogo stick energy bar charts with Total = 12 J and Halfway Up PEg = 5 J, KE = ?');
}

// 16. bars_popup_transfer.svg
files['bars_popup_transfer.svg'] = wrapSvg(`
  <text x="280" y="24" text-anchor="middle" font-size="16" font-weight="800" fill="${INK}">Spring Pop-Up Toy Launch: ${subLabel('PE', 's')} → ${subLabel('PE', 'g')}</text>

  <!-- Left panel: Compressed on floor -->
  <rect x="26" y="42" width="220" height="214" rx="10" fill="#f8fafc" stroke="${GRID}" stroke-width="1.8"/>
  <text x="136" y="64" text-anchor="middle" font-size="14" font-weight="800" fill="${PURPLE}">Before Launch (Bottom)</text>
  <!-- Compressed spring icon -->
  <line x1="60" y1="158" x2="132" y2="158" stroke="${INK}" stroke-width="2.5"/>
  <polyline points="96,158 84,151 108,144 84,137 108,130 96,124" fill="none" stroke="${PURPLE}" stroke-width="2.8"/>
  <circle cx="96" cy="114" r="12" fill="${PURPLE}"/>
  <!-- Bars -->
  <line x1="152" y1="220" x2="232" y2="220" stroke="${INK}" stroke-width="2"/>
  <rect x="160" y="102" width="26" height="118" rx="3" fill="${PURPLE}"/>
  <text x="173" y="238" text-anchor="middle" font-size="12" font-weight="800" fill="${INK}">${subLabel('PE', 's')}</text>
  <text x="213" y="213" text-anchor="middle" font-size="11.5" font-weight="700" fill="${MUTED}">0</text>
  <text x="213" y="238" text-anchor="middle" font-size="12" font-weight="800" fill="${INK}">${subLabel('PE', 'g')}</text>

  <!-- Arrow -->
  <line x1="256" y1="146" x2="296" y2="146" stroke="${TEAL}" stroke-width="4"/>
  <polygon points="306,146 292,138 292,154" fill="${TEAL}"/>

  <!-- Right panel: Peak Height -->
  <rect x="314" y="42" width="220" height="214" rx="10" fill="#f8fafc" stroke="${GRID}" stroke-width="1.8"/>
  <text x="424" y="64" text-anchor="middle" font-size="14" font-weight="800" fill="${CYAN}">At Peak Height (h)</text>
  <!-- High toy icon -->
  <line x1="344" y1="210" x2="416" y2="210" stroke="${INK}" stroke-width="2.5"/>
  <circle cx="380" cy="102" r="12" fill="${CYAN}"/>
  <line x1="380" y1="118" x2="380" y2="206" stroke="${CYAN}" stroke-width="2" stroke-dasharray="4 3"/>
  <text x="364" y="164" text-anchor="end" font-size="13" font-weight="800" fill="${CYAN}">h</text>
  <!-- Bars -->
  <line x1="436" y1="220" x2="516" y2="220" stroke="${INK}" stroke-width="2"/>
  <text x="457" y="213" text-anchor="middle" font-size="11.5" font-weight="700" fill="${MUTED}">0</text>
  <text x="457" y="238" text-anchor="middle" font-size="12" font-weight="800" fill="${INK}">${subLabel('PE', 's')}</text>
  <rect x="484" y="102" width="26" height="118" rx="3" fill="${CYAN}"/>
  <text x="497" y="238" text-anchor="middle" font-size="12" font-weight="800" fill="${INK}">${subLabel('PE', 'g')}</text>

  <!-- Banner -->
  <rect x="66" y="268" width="428" height="30" rx="7" fill="#e0f2fe" stroke="${CYAN}" stroke-width="1.8"/>
  <text x="280" y="288" text-anchor="middle" font-size="13.5" font-weight="800" fill="${INK}">All ${subLabel('PE', 's')} converts to ${subLabel('PE', 'g')} at the peak &#160;•&#160; g = 10 m/s²</text>
`, 'Pop-up toy energy transfer before launch PEs to peak height PEg');

// 17. scatter_stiffest_spring.svg
{
  const ax = makeAxes({
    xMax: 0.50, xTicks: [0, 0.10, 0.20, 0.30, 0.40, 0.50], xLabel: 'Stretch, x (m)',
    yMax: 50, yTicks: [0, 10, 20, 30, 40, 50], yLabel: 'Force, F (N)',
    title: 'Spring Test Scatterplot — Which Spring Is Stiffest?',
    formatX: v => v === 0 ? '0' : v.toFixed(2)
  });
  const pts = [
    { name: 'Spring A', x: 0.10, y: 30, color: CYAN,   dx: 10,  dy: -10 },
    { name: 'Spring B', x: 0.20, y: 40, color: PURPLE, dx: 10,  dy: -10 },
    { name: 'Spring C', x: 0.40, y: 40, color: TEAL,   dx: -12, dy: -16 },
    { name: 'Spring D', x: 0.40, y: 10, color: AMBER,  dx: -12, dy: -16 }
  ];
  const marks = pts.map(p => `
    <circle cx="${ax.px(p.x)}" cy="${ax.py(p.y)}" r="7" fill="${p.color}" stroke="#ffffff" stroke-width="2.2"/>
    <text x="${ax.px(p.x) + p.dx}" y="${ax.py(p.y) + p.dy}" font-size="12.5" font-weight="800" fill="${p.color}">${p.name} (${p.x.toFixed(2)}, ${p.y})</text>
  `).join('');
  files['scatter_stiffest_spring.svg'] = wrapSvg(`
    ${ax.svg}
    ${marks}
  `, 'Force vs Stretch scatterplot showing Spring A (0.10, 30), B (0.20, 40), C (0.40, 40), D (0.40, 10)');
}

// 18. ref_peg_formula_scene.svg
files['ref_peg_formula_scene.svg'] = wrapSvg(`
  <text x="280" y="26" text-anchor="middle" font-size="16" font-weight="800" fill="${INK}">Gravitational Potential Energy Model</text>
  <rect x="85" y="42" width="390" height="14" rx="3" fill="#e2e8f0" stroke="${INK}" stroke-width="2"/>
  <circle cx="250" cy="70" r="13" fill="#ffffff" stroke="${INK}" stroke-width="2.4"/>
  <circle cx="250" cy="70" r="3" fill="${INK}"/>
  <line x1="250" y1="56" x2="250" y2="70" stroke="${INK}" stroke-width="2.4"/>
  <line x1="250" y1="83" x2="250" y2="114" stroke="${INK}" stroke-width="2.5"/>

  <!-- Crate labeled m -->
  <rect x="200" y="114" width="100" height="62" rx="6" fill="#e0f2fe" stroke="${CYAN}" stroke-width="2.8"/>
  <text x="250" y="152" text-anchor="middle" font-size="22" font-weight="800" fill="${INK}">m</text>

  <!-- Floor -->
  <line x1="60" y1="262" x2="500" y2="262" stroke="${INK}" stroke-width="3"/>
  <text x="250" y="290" text-anchor="middle" font-size="14" font-weight="800" fill="${INK}">Floor (h = 0 m)</text>

  <!-- Height arrow labeled h -->
  <line x1="300" y1="176" x2="352" y2="176" stroke="${INK}" stroke-width="1.5" stroke-dasharray="4 3"/>
  <line x1="338" y1="180" x2="338" y2="258" stroke="${INK}" stroke-width="2.2"/>
  <polygon points="338,176 333,187 343,187" fill="${INK}"/>
  <polygon points="338,262 333,251 343,251" fill="${INK}"/>
  <rect x="352" y="203" width="44" height="30" rx="6" fill="#fff" stroke="${INK}" stroke-width="2"/>
  <text x="374" y="224" text-anchor="middle" font-size="16" font-weight="800" fill="${INK}">h</text>

  <!-- Formula box -->
  <rect x="52" y="180" width="132" height="58" rx="8" fill="#f8fafc" stroke="${INK}" stroke-width="1.8"/>
  <text x="118" y="204" text-anchor="middle" font-size="14" font-weight="800" fill="${INK}">${subLabel('PE', 'g')} = m × g × h</text>
  <text x="118" y="225" text-anchor="middle" font-size="13" font-weight="700" fill="${MUTED}">Earth: g = 10 m/s²</text>
`, 'Symbolic crate mass m at height h above floor');

// 19. ref_pes_spring_scene.svg
files['ref_pes_spring_scene.svg'] = wrapSvg(`
  <text x="280" y="26" text-anchor="middle" font-size="16" font-weight="800" fill="${INK}">Elastic Potential Energy Model</text>

  <!-- Anchor wall -->
  <rect x="56" y="70" width="18" height="120" fill="#cbd5e1" stroke="${INK}" stroke-width="2.2"/>
  <line x1="205" y1="62" x2="205" y2="210" stroke="${MUTED}" stroke-width="1.8" stroke-dasharray="5 4"/>
  <text x="205" y="54" text-anchor="middle" font-size="13" font-weight="800" fill="${MUTED}">Rest (x = 0)</text>

  <!-- Spring zigzag -->
  <polyline points="74,130 96,130 112,108 136,152 160,108 184,152 208,108 232,152 256,108 280,152 304,108 328,152 344,130 370,130"
    fill="none" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
  <rect x="370" y="102" width="54" height="56" rx="6" fill="#ede9fe" stroke="${PURPLE}" stroke-width="2.6"/>
  <line x1="424" y1="130" x2="482" y2="130" stroke="${RED}" stroke-width="3"/>
  <polygon points="490,130 476,122 476,138" fill="${RED}"/>
  <text x="456" y="116" text-anchor="middle" font-size="15" font-weight="800" fill="${RED}">F</text>

  <!-- k label -->
  <rect x="118" y="64" width="128" height="28" rx="6" fill="#fff" stroke="${INK}" stroke-width="1.8"/>
  <text x="182" y="83" text-anchor="middle" font-size="14" font-weight="800" fill="${INK}">Stiffness k (N/m)</text>

  <!-- Stretch x arrow -->
  <line x1="370" y1="158" x2="370" y2="210" stroke="${PURPLE}" stroke-width="1.6" stroke-dasharray="4 3"/>
  <line x1="208" y1="194" x2="366" y2="194" stroke="${PURPLE}" stroke-width="2.6"/>
  <polygon points="205,194 217,188 217,200" fill="${PURPLE}"/>
  <polygon points="370,194 358,188 358,200" fill="${PURPLE}"/>
  <rect x="255" y="180" width="66" height="26" rx="5" fill="#fff" stroke="${PURPLE}" stroke-width="1.8"/>
  <text x="288" y="198" text-anchor="middle" font-size="14" font-weight="800" fill="${PURPLE}">x (m)</text>

  <!-- Bottom formula + conversion -->
  <rect x="64" y="236" width="432" height="44" rx="8" fill="#f8fafc" stroke="${INK}" stroke-width="1.8"/>
  <text x="280" y="256" text-anchor="middle" font-size="14" font-weight="800" fill="${INK}">${subLabel('PE', 's')} = 0.5 × k × x² &#160;&#160;|&#160;&#160; 100 cm = 1 m</text>
  <text x="280" y="273" text-anchor="middle" font-size="12" font-weight="700" fill="${MUTED}">Always convert cm → m before squaring x</text>
`, 'Symbolic horizontal spring stiffness k and stretch x with 100 cm = 1 m');

let count = 0;
for (const [name, svg] of Object.entries(files)) {
  const outPath = path.join(OUT_DIR, name);
  fs.writeFileSync(outPath, svg, 'utf8');
  count++;
}
console.log(`Generated ${count} SVG files in ${OUT_DIR}`);
