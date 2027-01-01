/* Robot Walk Lab: points and the 5-question Mastery Check.
   No DOM code here, so Jest can test it directly.
   10 points total: 6.0 for the guided steps (growing step by step) + 4.0 for the best Mastery Check. */
(function (root) {
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const r1 = n => Math.round(n * 10) / 10;

  /* ---------- points ---------- */
  function guided(s) {
    if (!s) return 0;
    if (s.step >= 5) return 6;
    const t0 = [0, 0.5, 1.0][Math.min(2, (s.t0 || []).length)];
    const t1 = Math.min(1.5, ((s.t1Pred ? 0.5 : 0) + ((s.t1Done || []).length) * 0.5));
    const t2 = Math.min(1.0, ((s.bDone || 0)) * 0.5);
    const t3 = Math.min(1.5, ((s.t3Done || []).length) * 0.5);
    const t4 = [0, 0.3, 0.6, 1.0][Math.min(3, (s.mRun || 0))];
    return Math.min(6, r1(t0 + t1 + t2 + t3 + t4));
  }

  const newRec = () => ({ guided: 0, best: 0, attempts: [], last: null, lock: 0, tries: {}, time: {} });

  function mergeRec(a, b) {
    if (!a || !b) return { ...newRec(), ...(a || b || {}) };
    const more = (a.attempts || []).length >= (b.attempts || []).length ? a : b;
    return {
      ...newRec(),
      ...more,
      guided: Math.max(a.guided || 0, b.guided || 0),
      best: Math.max(a.best || 0, b.best || 0)
    };
  }

  function score(rec, s) {
    const t = Object.values(rec.tries || {});
    const g = r1(rec.guided || 0);
    const pts = Math.min(10, r1((rec.guided || 0) + (rec.best || 0) / 100 * 4));
    const sec = {};
    Object.entries(rec.time || {}).forEach(([k, v]) => { sec['step' + k] = Math.round(v); });
    return {
      points: pts,
      percentage: Math.round(pts * 10),
      guided: g,
      quizBest: rec.best || 0,
      attempts: rec.attempts || [],
      seconds: sec,
      tries: rec.tries || {},
      minutes: r1(Object.values(rec.time || {}).reduce((a, b) => a + b, 0) / 60),
      firstTry: t.length ? Math.round(t.filter(x => x.first).length / t.length * 100) : 0,
      done: {
        straight: (s.step || 0) > 0,
        turnaround: (s.step || 0) > 1,
        patterns: (s.step || 0) > 2,
        grid2d: (s.step || 0) > 3,
        missions: (s.step || 0) > 4,
        quiz: (rec.best || 0) >= 75
      }
    };
  }

  /* ---------- Mastery Check questions ---------- */
  // Guaranteed distinct displacements AND displacement order !== distance order
  const RANK_SETS = [
    // [legs for A], [legs for B], [legs for C]
    [[[4, -4]], [[3, 0]], [[5, -3]]],           // d: 8,3,8  |disp|: 0,3,2 -> disp order A,C,B
    [[[5, -4]], [[6, -1]], [[4, -4]]],          // d: 9,7,8  |disp|: 1,5,0 -> disp order C,A,B
    [[[6, -3]], [[4, -4]], [[2, 0]]],           // d: 9,8,2  |disp|: 3,0,2 -> disp order B,C,A
    [[[7, -4]], [[5, -5]], [[4, 1]]],           // d: 11,10,5 |disp|: 3,0,5 -> disp order B,A,C
    [[[5, -5]], [[6, -1]], [[5, -3]]],          // d: 10,7,8 |disp|: 0,5,2 -> disp order A,C,B; dist order B,C,A
    [[[6, -4]], [[4, -3]], [[5, -5]]]           // d: 10,7,10 |disp|: 2,1,0 -> disp order C,B,A
  ];

  function build(tier = 'standard') {
    const isHonors = tier === 'honors';
    // 1. Odometer: total distance on an out-and-back walk
    const [o1, o2] = pick([[6, -4], [7, -3], [5, -6], [8, -3], [6, -5], [7, -5]]);
    const oDist = Math.abs(o1) + Math.abs(o2);
    const oEnd = o1 + o2;
    const q1 = {
      id: 'odometer',
      title: 'Odometer Reading',
      ask: 'Slide to the total distance the robot walked along the blue path.',
      min: 0, max: 18, unit: 'm',
      d: [o1, o2],
      ans: oDist, tol: 0,
      why: 'Distance counts every meter walked, forward and back.',
      right: [`Distance = ${Math.abs(o1)} m + ${Math.abs(o2)} m = ${oDist} m`, `(Displacement is only ${Math.abs(oEnd)} m ${oEnd >= 0 ? 'East' : 'West'}.)`]
    };

    // 2. Net arrow: displacement on a different out-and-back walk (-8 to +8 m)
    const [n1, n2] = pick([[6, -2], [3, -7], [5, -8], [2, -6], [7, -4], [-5, 8], [-6, 2]]);
    const nDisp = n1 + n2;
    const q2 = {
      id: 'net_arrow',
      title: 'Net Displacement Arrow',
      ask: 'Slide the orange arrow tip to the robot’s net displacement from 0 m.',
      min: -8, max: 8, unit: 'm', signed: true,
      d: [n1, n2],
      ans: nDisp, tol: 0,
      why: 'Displacement is where you finish relative to where you started (East +, West −).',
      right: [`Δx = ${n1 >= 0 ? '+' : '−'}${Math.abs(n1)} m ${n2 >= 0 ? '+' : '−'} ${Math.abs(n2)} m = ${nDisp === 0 ? '0 m' : (nDisp > 0 ? '+' : '−') + Math.abs(nDisp) + ' m (' + (nDisp > 0 ? 'East' : 'West') + ')'}`]
    };

    // 3. Closed loop: rectangle returning to START
    const [la, lb] = pick([[3, 5], [4, 2], [4, 6], [5, 2], [3, 4], [6, 3]]);
    const q3 = {
      id: 'loop_zero',
      title: 'Delivery Loop',
      ask: 'The robot drove around the whole block and came back to START. Set its net displacement.',
      min: 0, max: 20, unit: 'm',
      d: [la, lb],
      ans: 0, tol: 0,
      why: 'Distance is the whole loop, but starting and ending at the same spot makes displacement 0 m.',
      right: [`Distance = ${2 * (la + lb)} m`, 'Net displacement = 0 m']
    };

    // 4. 2D right triangle (3-4-5 or 6-8-10): ruler for Standard, Pythagorean theorem for Honors
    const [a, b, c, sx, sy] = pick([
      [3, 4, 5, 1, 1],
      [4, 3, 5, 1, 1],
      [3, 4, 5, -1, 1],
      [6, 8, 10, 1, 1],
      [8, 6, 10, -1, 1],
      [6, 8, 10, 1, -1]
    ]);
    const q4 = {
      id: 'diag_2d',
      title: 'Across the Yard',
      ruler: !isHonors,
      ask: isHonors
        ? 'Stretch the orange diagonal arrow to match the straight-line displacement from START.'
        : 'Read the CAD meter scale between the extension lines, then set the slider.',
      min: 0, max: 16, unit: 'm',
      d: [a, b, c, sx, sy],
      ans: c, tol: 0,
      why: isHonors
        ? 'Use the Pythagorean theorem on the two perpendicular legs: a² + b² = c².'
        : 'Read the meter marks along the CAD dimension line between START and FINISH.',
      right: isHonors
        ? [`${a}² + ${b}² = ${a * a} + ${b * b} = ${c * c}`, `c = √${c * c} = ${c} m`]
        : [`Straight-line displacement = ${c} m`]
    };

    // 5. Rank 3 robots from smallest to largest displacement magnitude
    const raw = pick(RANK_SETS).map(x => x[0]);
    const bots = raw.map(legs => ({ legs, disp: Math.abs(legs[0] + legs[1]), dist: Math.abs(legs[0]) + Math.abs(legs[1]) }));
    // Shuffle deterministically-safe until order is valid
    for (let i = bots.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [bots[i], bots[j]] = [bots[j], bots[i]];
    }
    const order = [0, 1, 2].sort((i, j) => bots[i].disp - bots[j].disp);
    const q5 = {
      id: 'rank_disp',
      title: 'Smallest to Largest Displacement',
      ask: 'Tap the robots in order from smallest displacement size to largest.',
      order: 1,
      d: bots.map(b => b.legs),
      ans: order.join(''),
      why: 'Compare how far each robot ends from 0 m — not how far it walked in total.',
      right: order.map(i => `Bot ${'ABC'[i]}: finished ${bots[i].disp} m from 0 m (walked ${bots[i].dist} m)`)
    };

    return [q1, q2, q3, q4, q5];
  }

  const ok = (q, a) => {
    if (a === null || a === undefined) return false;
    return q.order ? String(a) === q.ans : Math.abs(Number(a) - q.ans) <= q.tol;
  };

  const fmtVal = (q, a) => {
    if (a === null || a === undefined) return 'nothing';
    if (q.order) return [...String(a)].map(i => 'ABC'[i]).join(', ');
    if (q.signed) {
      if (a === 0) return '0 m';
      return `${a > 0 ? '+' : '−'}${Math.abs(a)} m (${a > 0 ? 'East' : 'West'})`;
    }
    return `${a} ${q.unit}`;
  };

  function grade(items, ans) {
    const rows = items.map((q, i) => ({
      id: q.id,
      title: q.title,
      ok: ok(q, ans[i]),
      said: fmtVal(q, ans[i]),
      right: q.right,
      why: q.why
    }));
    const n = rows.filter(r => r.ok).length;
    return { score: n, total: rows.length, pct: Math.round(n / rows.length * 100), rows };
  }

  /* ---------- SVG question diagrams (Kit Manual palette) ---------- */
  function palette(dark) {
    return dark
      ? { bg: '#161816', card: '#1f221f', ink: '#f3f2ec', muted: '#b5b4ac', grid: '#343831', blue: '#4eb3ff', orange: '#ff6442', green: '#34d399', axis: '#d6d4cb' }
      : { bg: '#f3f2ec', card: '#e9e6db', ink: '#1f221e', muted: '#55584f', grid: '#c8c6bd', blue: '#145da0', orange: '#ee4b2a', green: '#1c7c54', axis: '#1f221e' };
  }

  const tx = (x, y, s, t, o = '') => `<text x="${x}" y="${y}" font-size="${s}" font-weight="700" font-family="Manrope,system-ui,sans-serif" ${o}>${t}</text>`;

  function arrowLine(x1, y1, x2, y2, col, w = 8, dash = '') {
    const dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy);
    if (len < 4) return '';
    const ux = dx / len, uy = dy / len;
    const head = Math.min(20, len * 0.45);
    const bx = x2 - ux * head, by = y2 - uy * head;
    const px = -uy * (head * 0.55), py = ux * (head * 0.55);
    return `<line x1="${x1}" y1="${y1}" x2="${bx}" y2="${by}" stroke="${col}" stroke-width="${w}" stroke-linecap="round"${dash ? ` stroke-dasharray="${dash}"` : ''}/>` +
      `<polygon points="${x2},${y2} ${bx + px},${by + py} ${bx - px},${by - py}" fill="${col}"/>`;
  }

  function numberLine(y, c, min = -8, max = 8) {
    const X = m => 70 + (m - min) / (max - min) * 660;
    let h = `<line x1="56" y1="${y}" x2="744" y2="${y}" stroke="${c.axis}" stroke-width="3.5"/>`;
    for (let m = min; m <= max; m++) {
      const major = m === 0 || m % 2 === 0;
      const x = X(m);
      h += `<line x1="${x}" y1="${y - (major ? 12 : 6)}" x2="${x}" y2="${y + (major ? 12 : 6)}" stroke="${m === 0 ? c.green : c.axis}" stroke-width="${m === 0 ? 4 : 2}"/>`;
      if (major) h += tx(x, y + 36, 20, m > 0 ? '+' + m : String(m).replace('-', '−'), `text-anchor="middle" fill="${m === 0 ? c.green : c.ink}"`);
    }
    h += tx(54, y + 62, 18, 'WEST (−)', `fill="${c.muted}"`);
    h += tx(746, y + 62, 18, 'EAST (+)', `text-anchor="end" fill="${c.muted}"`);
    return { h, X };
  }

  function draw(q, v, dark = false) {
    const c = palette(dark);
    let h = `<rect width="800" height="540" fill="${c.bg}"/>`;

    if (q.id === 'odometer') {
      const [l1, l2] = q.d;
      const { h: nl, X } = numberLine(360, c);
      h += nl;
      h += tx(400, 62, 28, 'Robot Walk Path (Blue)', `text-anchor="middle" fill="${c.blue}"`);
      const x0 = X(0), x1 = X(l1), x2 = X(l1 + l2);
      h += arrowLine(x0, 225, x1, 225, c.blue, 10);
      h += tx((x0 + x1) / 2, 198, 26, `Leg 1: ${Math.abs(l1)} m ${l1 > 0 ? 'E' : 'W'}`, `text-anchor="middle" fill="${c.blue}"`);
      h += `<path d="M${x1} 225 Q${x1 + (l1 > 0 ? 22 : -22)} 255 ${x1} 285" fill="none" stroke="${c.blue}" stroke-width="5" stroke-dasharray="6 5"/>`;
      h += arrowLine(x1, 285, x2, 285, c.blue, 10);
      h += tx((x1 + x2) / 2, 322, 26, `Leg 2: ${Math.abs(l2)} m ${l2 > 0 ? 'E' : 'W'}`, `text-anchor="middle" fill="${c.blue}"`);
      h += `<circle cx="${x0}" cy="360" r="10" fill="${c.green}" stroke="${c.bg}" stroke-width="3"/>`;
      h += tx(x0, 444, 20, 'START', `text-anchor="middle" fill="${c.green}"`);
      h += `<circle cx="${x2}" cy="360" r="10" fill="${c.orange}" stroke="${c.bg}" stroke-width="3"/>`;
      h += tx(x2, 474, 20, 'FINISH', `text-anchor="middle" fill="${c.orange}"`);
      h += tx(400, 514, 26, v === null ? 'Move the slider to enter total distance' : `Your distance: ${v} m`, `text-anchor="middle" fill="${c.ink}"`);
    }

    if (q.id === 'net_arrow') {
      const [l1, l2] = q.d;
      const { h: nl, X } = numberLine(330, c);
      h += nl;
      h += tx(400, 58, 28, 'Set the Orange Displacement Arrow', `text-anchor="middle" fill="${c.orange}"`);
      const x0 = X(0), x1 = X(l1), x2 = X(l1 + l2);
      h += arrowLine(x0, 175, x1, 175, c.blue, 9);
      h += tx((x0 + x1) / 2, 150, 24, `Leg 1: ${Math.abs(l1)} m ${l1 > 0 ? 'E' : 'W'}`, `text-anchor="middle" fill="${c.blue}"`);
      h += `<path d="M${x1} 175 Q${x1 + (l1 > 0 ? 18 : -18)} 203 ${x1} 230" fill="none" stroke="${c.blue}" stroke-width="4.5" stroke-dasharray="6 5"/>`;
      h += arrowLine(x1, 230, x2, 230, c.blue, 9);
      h += tx((x1 + x2) / 2, 264, 24, `Leg 2: ${Math.abs(l2)} m ${l2 > 0 ? 'E' : 'W'}`, `text-anchor="middle" fill="${c.blue}"`);
      h += `<circle cx="${x0}" cy="330" r="11" fill="${c.green}" stroke="${c.bg}" stroke-width="3"/>`;
      h += `<circle cx="${x2}" cy="330" r="11" fill="${c.blue}" stroke="${c.bg}" stroke-width="3"/>`;
      h += tx(x2, 418, 20, 'ROBOT', `text-anchor="middle" fill="${c.blue}"`);
      const pickX = X(v ?? 0);
      if (v !== null) {
        if (v === 0) {
          h += `<circle cx="${x0}" cy="462" r="16" fill="none" stroke="${c.orange}" stroke-width="6"/>`;
        } else {
          h += arrowLine(x0, 462, pickX, 462, c.orange, 12);
        }
        const label = v === 0 ? '0 m' : `${v > 0 ? '+' : '−'}${Math.abs(v)} m (${v > 0 ? 'East' : 'West'})`;
        h += tx(400, 514, 28, `Your displacement: ${label}`, `text-anchor="middle" fill="${c.orange}"`);
      } else {
        h += tx(400, 485, 26, 'Move the slider to draw the orange arrow', `text-anchor="middle" fill="${c.muted}"`);
      }
    }

    if (q.id === 'loop_zero') {
      const [a, b] = q.d;
      h += tx(400, 62, 28, 'Closed Delivery Loop', `text-anchor="middle" fill="${c.ink}"`);
      const xL = 210, xR = 590, yT = 135, yB = 375;
      h += arrowLine(xL, yB, xR, yB, c.blue, 10);
      h += arrowLine(xR, yB, xR, yT, c.blue, 10);
      h += arrowLine(xR, yT, xL, yT, c.blue, 10);
      h += arrowLine(xL, yT, xL, yB, c.blue, 10);
      h += tx((xL + xR) / 2, yB + 36, 26, `${a} m East`, `text-anchor="middle" fill="${c.blue}"`);
      h += tx(xR + 24, (yT + yB) / 2 + 8, 26, `${b} m N`, `fill="${c.blue}"`);
      h += tx((xL + xR) / 2, yT - 20, 26, `${a} m West`, `text-anchor="middle" fill="${c.blue}"`);
      h += tx(xL - 24, (yT + yB) / 2 + 8, 26, `${b} m S`, `text-anchor="end" fill="${c.blue}"`);
      h += `<circle cx="${xL}" cy="${yB}" r="18" fill="${c.green}" stroke="${c.bg}" stroke-width="4"/>`;
      h += tx(xL, yB + 62, 24, 'START & FINISH', `text-anchor="middle" fill="${c.green}"`);
      h += tx(400, 502, 28, v === null ? 'Move the slider to enter net displacement' : `Your net displacement: ${v} m`, `text-anchor="middle" fill="${c.orange}"`);
    }

    if (q.id === 'diag_2d') {
      const [a, b, cVal, sx, sy] = q.d;
      const ox = sx > 0 ? 220 : 580;
      const oy = sy > 0 ? 395 : 145;
      const scale = Math.max(a, b) > 5 ? 36 : 58;
      const ex = ox + sx * a * scale;
      const ey = oy - sy * b * scale;
      h += tx(400, 56, 28, q.ruler ? '2D Compass Walk — Read the CAD Scale' : '2D Compass Walk (a² + b² = c²)', `text-anchor="middle" fill="${c.ink}"`);
      // Grid lines
      for (let gx = 100; gx <= 700; gx += 40) h += `<line x1="${gx}" y1="86" x2="${gx}" y2="440" stroke="${c.grid}" stroke-width="1"/>`;
      for (let gy = 100; gy <= 420; gy += 40) h += `<line x1="100" y1="${gy}" x2="700" y2="${gy}" stroke="${c.grid}" stroke-width="1"/>`;
      // Legs
      h += arrowLine(ox, oy, ex, oy, c.blue, 10);
      h += arrowLine(ex, oy, ex, ey, c.blue, 10);
      // Right angle box
      const ra = 18;
      h += `<path d="M${ex - sx * ra} ${oy}v${-sy * ra}h${sx * ra}" fill="none" stroke="${c.ink}" stroke-width="3"/>`;
      // Labels
      h += tx((ox + ex) / 2, oy + (sy > 0 ? 36 : -18), 26, `${a} m ${sx > 0 ? 'E' : 'W'}`, `text-anchor="middle" fill="${c.blue}"`);
      h += tx(ex + (sx > 0 ? 20 : -20), (oy + ey) / 2 + 8, 26, `${b} m ${sy > 0 ? 'N' : 'S'}`, `${sx > 0 ? '' : 'text-anchor="end" '}fill="${c.blue}"`);

      if (q.ruler) {
        // Kit Manual CAD extension lines + offset graduated meter scale (clear of triangle & robot!)
        const dx = ex - ox, dy = ey - oy;
        const lenPx = cVal * scale;
        const ux = dx / lenPx, uy = dy / lenPx;
        // Normal pointing AWAY from the right-angle corner (ex, oy) so the scale sits in clear open space
        let nx = -uy, ny = ux;
        const midX = (ox + ex) / 2, midY = (oy + ey) / 2;
        if ((midX + nx * 10 - ex) ** 2 + (midY + ny * 10 - oy) ** 2 < (midX - nx * 10 - ex) ** 2 + (midY - ny * 10 - oy) ** 2) {
          nx = -nx; ny = -ny;
        }
        const off = 48, gap = 10, over = 14;
        const ax = ox + nx * off, ay = oy + ny * off;
        const bx = ex + nx * off, by = ey + ny * off;
        const deg = Math.atan2(dy, dx) * 180 / Math.PI;
        const flip = Math.abs(deg) > 90;
        const stepLbl = cVal > 6 ? 2 : 1;

        h += arrowLine(ox, oy, ex, ey, c.orange, 5, '9 6');
        // Hairline CAD extension (witness) lines
        h += `<line data-cad="1" x1="${ox + nx * gap}" y1="${oy + ny * gap}" x2="${ox + nx * (off + over)}" y2="${oy + ny * (off + over)}" stroke="${c.ink}" stroke-width="2"/>`;
        h += `<line x1="${ex + nx * gap}" y1="${ey + ny * gap}" x2="${ex + nx * (off + over)}" y2="${ey + ny * (off + over)}" stroke="${c.ink}" stroke-width="2"/>`;
        // Double-headed CAD dimension line
        h += `<line x1="${ax}" y1="${ay}" x2="${bx}" y2="${by}" stroke="${c.ink}" stroke-width="2.5"/>`;
        h += `<polygon points="${ax},${ay} ${ax + ux * 14 - nx * 5},${ay + uy * 14 - ny * 5} ${ax + ux * 14 + nx * 5},${ay + uy * 14 + ny * 5}" fill="${c.ink}"/>`;
        h += `<polygon points="${bx},${by} ${bx - ux * 14 - nx * 5},${by - uy * 14 - ny * 5} ${bx - ux * 14 + nx * 5},${by - uy * 14 + ny * 5}" fill="${c.ink}"/>`;
        // Graduated 1 m & 0.5 m CAD ticks + upright labels along the offset scale
        h += `<g transform="translate(${ax.toFixed(1)},${ay.toFixed(1)}) rotate(${deg.toFixed(2)})">`;
        const tickDir = (nx * -Math.sin(deg * Math.PI / 180) + ny * Math.cos(deg * Math.PI / 180)) >= 0 ? 1 : -1;
        for (let m = 0; m <= cVal * 2; m++) {
          const val = m / 2;
          const x = val * scale;
          const major = m % 2 === 0;
          const tLen = major ? 12 : 6;
          h += `<line x1="${x}" y1="0" x2="${x}" y2="${tickDir * tLen}" stroke="${c.ink}" stroke-width="${major ? 2.2 : 1.3}"/>`;
          if (major && (val % stepLbl === 0 || val === cVal)) {
            const ly = tickDir * 28;
            if (flip) {
              h += `<text x="${x}" y="${ly}" font-size="16" font-weight="700" font-family="JetBrains Mono,monospace" text-anchor="middle" dominant-baseline="middle" fill="${c.ink}" transform="rotate(180 ${x} ${ly})">${val}</text>`;
            } else {
              h += `<text x="${x}" y="${ly}" font-size="16" font-weight="700" font-family="JetBrains Mono,monospace" text-anchor="middle" dominant-baseline="middle" fill="${c.ink}">${val}</text>`;
            }
          }
        }
        h += `</g>`;
      } else {
        // Honors: orange diagonal preview scaled by student's slider
        const diagLen = Math.hypot(ex - ox, ey - oy);
        if (v !== null && v > 0) {
          const ux = (ex - ox) / diagLen, uy = (ey - oy) / diagLen;
          const px = ox + ux * v * scale, py = oy + uy * v * scale;
          h += arrowLine(ox, oy, px, py, c.orange, 10, '');
          h += `<circle cx="${px}" cy="${py}" r="8" fill="${c.orange}" stroke="${c.bg}" stroke-width="2"/>`;
        } else {
          h += arrowLine(ox, oy, ex, ey, c.orange, 5, '10 8');
        }
      }
      h += `<circle cx="${ox}" cy="${oy}" r="11" fill="${c.green}" stroke="${c.bg}" stroke-width="3"/>`;
      h += `<circle cx="${ex}" cy="${ey}" r="11" fill="${c.blue}" stroke="${c.bg}" stroke-width="3"/>`;
      h += tx(ox, oy + (sy > 0 ? 36 : -22), 18, 'START', `text-anchor="middle" fill="${c.green}"`);
      h += tx(400, 502, 28, v === null ? (q.ruler ? 'Read the CAD meter scale and slide' : 'Slide to match the orange diagonal') : (q.ruler ? `Your reading: ${v} m` : `Your diagonal: ${v} m`), `text-anchor="middle" fill="${c.orange}"`);
    }

    if (q.id === 'rank_disp') {
      const miniBot = (cx, footY, scale = 1) => {
        const s = scale;
        return `<g transform="translate(${cx},${footY}) scale(${s})">` +
          `<rect x="-9" y="-12" width="6" height="11" rx="1" fill="${c.ink}"/>` +
          `<rect x="3" y="-12" width="6" height="11" rx="1" fill="${c.ink}"/>` +
          `<rect x="-11" y="-29" width="22" height="18" rx="2" fill="${c.bg}" stroke="${c.ink}" stroke-width="2.2"/>` +
          `<rect x="-16" y="-27" width="5" height="14" rx="1" fill="${c.bg}" stroke="${c.ink}" stroke-width="2"/>` +
          `<rect x="11" y="-27" width="5" height="14" rx="1" fill="${c.bg}" stroke="${c.ink}" stroke-width="2"/>` +
          `<rect x="-9" y="-44" width="18" height="13" rx="2" fill="${c.bg}" stroke="${c.ink}" stroke-width="2.2"/>` +
          `<rect x="-6" y="-40" width="12" height="5" rx="1" fill="${c.orange}"/>` +
          `</g>`;
      };
      h += tx(400, 48, 26, 'Tap the Robots: Smallest → Largest Displacement', `text-anchor="middle" fill="${c.ink}"`);
      q.d.forEach((legs, i) => {
        const y = 132 + i * 145;
        const [l1, l2] = legs;
        const X = m => 148 + m * 68;
        const finX = X(l1 + l2);
        const badge = v && String(v).includes(String(i)) ? String(v).indexOf(String(i)) + 1 : '';
        h += `<g data-pick-row="${i}" style="cursor:pointer">`;
        h += `<rect x="24" y="${y - 56}" width="752" height="126" rx="3" fill="${c.card}" stroke="${badge ? c.orange : c.ink}" stroke-width="${badge ? 4 : 2}"/>`;
        // Left Filamech bot badge
        h += miniBot(72, y + 6, 0.96);
        h += tx(72, y + 32, 18, `BOT ${'ABC'[i]}`, `text-anchor="middle" fill="${c.ink}"`);
        // Track & meter ticks
        h += `<line x1="126" y1="${y + 38}" x2="674" y2="${y + 38}" stroke="${c.axis}" stroke-width="2.5"/>`;
        for (let m = 0; m <= 7; m++) {
          const x = X(m);
          h += `<line x1="${x}" y1="${y + 32}" x2="${x}" y2="${y + 44}" stroke="${c.axis}" stroke-width="2"/>`;
          h += tx(x, y + 61, 15, m, `text-anchor="middle" fill="${c.muted}"`);
        }
        // Leg 1 & Leg 2 blueprint arrows (clean spacing so short 1 m labels never touch arrowheads)
        h += arrowLine(X(0), y - 24, X(l1), y - 24, c.blue, 7);
        h += tx((X(0) + X(l1)) / 2, y - 36, 17, `${Math.abs(l1)} m ${l1 > 0 ? 'E' : 'W'}`, `text-anchor="middle" fill="${c.blue}"`);
        if (l2 !== 0) {
          h += arrowLine(X(l1), y - 2, X(l1 + l2), y - 2, c.blue, 7);
          h += tx((X(l1) + X(l1 + l2)) / 2, y + 22, 16, `${Math.abs(l2)} m ${l2 > 0 ? 'E' : 'W'}`, `text-anchor="middle" fill="${c.blue}"`);
        }
        // Start marker + Finish robot marker
        h += `<circle cx="${X(0)}" cy="${y + 38}" r="7" fill="${c.green}"/>`;
        h += `<circle cx="${finX}" cy="${y + 38}" r="7" fill="${c.orange}"/>`;
        h += miniBot(finX, y + 32, 0.56);
        if (badge) {
          h += `<circle cx="728" cy="${y + 7}" r="26" fill="${c.orange}" stroke="${c.ink}" stroke-width="2.5"/>`;
          h += tx(728, y + 17, 30, badge, `text-anchor="middle" fill="#1f221e"`);
        }
        h += `</g>`;
      });
    }

    return h;
  }

  root.DDCheck = { guided, newRec, mergeRec, score, build, ok, grade, draw, RANK_SETS };
  if (typeof module !== 'undefined') module.exports = root.DDCheck;
})(typeof window !== 'undefined' ? window : globalThis);
