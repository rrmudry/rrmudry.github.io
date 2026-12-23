// Rubber Band Stretch Lab — Part 3: Graph & Stiffness (axes, point plotting, 1-band vs 2-band comparison, slopes, and triangle area).
(function () {
  const REAL = window.Site.virtual ? '' : 'real ', A = window.HLApp, { $ } = A, HL = window.HL, Scene = window.Scene;
  const T1 = () => A.state.table1 || [], T2 = () => A.state.table2 || [], TS = () => A.state.series || [];
  const G = () => A.state.graph;
  const spec = () => HL.graphSpec(A.state);
  const pts1 = n => T1().slice(0, n).map((r, i) => ({ x: r.x_m, y: r.F, i }));
  const pts2 = () => T2().map((r, i) => ({ x: r.x_m, y: r.F, i }));
  const ptsS = () => TS().map((r, i) => ({ x: r.x_m, y: r.F, i }));

  const fit1 = () => {
    if (A.tier !== 'conceptual' && G().pts && T1().length >= 5) {
      const p = pts1(5)[G().pts[0]], q = pts1(5)[G().pts[1]];
      if (p && q && Math.abs(q.x - p.x) > 1e-9) {
        const slope = HL.round((q.y - p.y) / (q.x - p.x), 2);
        const intercept = HL.round(p.y - slope * p.x, 3);
        return { slope, intercept };
      }
    }
    return HL.linFit(T1());
  };
  const fit2 = () => HL.linFit(T2());
  const fitS = () => HL.linFit(TS());

  A.graphScene = (o = {}) => {
    const n = o.n === undefined ? (G().n || 0) : o.n;
    const base = { spec: spec(), points: pts1(n) };
    if (o.fit !== false && n >= 5) {
      base.line = fit1();
    }
    return Scene.graph(Object.assign(base, o));
  };

  // ---------- 1. Drag labels onto axes ----------
  const CHIPS = {
    x: { label: 'stretch, x (m)', tag: 'horizontal axis (run)', cls: 'hl-x' },
    F: { label: 'force, F (N)', tag: 'vertical axis (rise)', cls: 'hl-F' }
  };
  const SLOT = { x: { x: 250, y: 482, w: 320, h: 38 }, y: { x: 8, y: 106, w: 40, h: 260 } };
  const HOME = { x: { x: 300, y: 196 }, F: { x: 520, y: 196 } };
  const chipSvg = (id, x, y) => {
    const c = CHIPS[id];
    return `<g class="hl-chip ${c.cls}-chip" data-chip="${id}" transform="translate(${x} ${y})"><rect x="-104" y="-22" width="208" height="44" rx="10" class="hl-chip-box"/>`
      + `<text x="0" y="7" class="sv-text hl-chip-text" text-anchor="middle">${c.label}</text><text x="0" y="42" class="sv-text sv-small fl-dim" text-anchor="middle">${c.tag}</text></g>`;
  };
  function axesOverlay(d) {
    const X = SLOT.x, Y = SLOT.y, bad = d.bad && !d.ok;
    let s = `<g id="slotX" class="hl-slot ${bad ? 'hl-slot-bad' : ''}"><rect x="${X.x}" y="${X.y}" width="${X.w}" height="${X.h}" rx="9"/></g>`
      + `<g id="slotY" class="hl-slot ${bad ? 'hl-slot-bad' : ''}"><rect x="${Y.x}" y="${Y.y}" width="${Y.w}" height="${Y.h}" rx="9"/></g>`;
    const inX = d.x ? CHIPS[d.x] : null, inY = d.y ? CHIPS[d.y] : null;
    s += inX ? `<text x="${X.x + X.w / 2}" y="${X.y + 26}" class="sv-text hl-slot-fill ${inX.cls}-text" text-anchor="middle">${inX.label}</text>`
      : `<text x="${X.x + X.w / 2}" y="${X.y + 25}" class="sv-text hl-slot-text" text-anchor="middle">bottom: stretch, x (m)</text>`;
    s += `<text transform="translate(${Y.x + 26} ${Y.y + Y.h / 2}) rotate(-90)" class="sv-text ${inY ? `hl-slot-fill ${inY.cls}-text` : 'hl-slot-text'}" text-anchor="middle">${inY ? inY.label : 'side: force, F (N)'}</text>`;
    Object.keys(CHIPS).filter(id => d.x !== id && d.y !== id).forEach(id => { s += chipSvg(id, HOME[id].x, HOME[id].y); });
    return s;
  }
  const inSlot = (p, k) => { const r = SLOT[k], m = 28; return p.x > r.x - m && p.x < r.x + r.w + m && p.y > r.y - m && p.y < r.y + r.h + m; };
  const injectSvg = (svg, extra) => svg.replace('</svg>', `${extra}</svg>`);

  A.kinds.axes = {
    enter(pg, d) { if (d.bad && !d.ok) A.ui.fb = { retry: true, msg: d.bad }; },
    scene(pg, d) {
      const sp = spec();
      if (d.ok) return Scene.graph({ spec: sp, points: [] });
      sp.x = Object.assign({}, sp.x, { label: '' }); sp.y = Object.assign({}, sp.y, { label: '' });
      return injectSvg(Scene.graph({ spec: sp, points: [], hideNums: true }), axesOverlay(d));
    },
    bindStage(pg, d) {
      if (d.ok || d.bad) return;
      const svg = $('stage').querySelector('svg');
      if (!svg) return;
      let drag = null, picked = null;
      const place = (id, k) => {
        const other = k === 'x' ? 'y' : 'x';
        if (d[other] === id) delete d[other];
        d[k] = id; A.ui.fb = null;
        if (d.x && d.y) {
          const ok = d.x === 'x' && d.y === 'F';
          A.recordTry('g_axes', ok);
          if (ok) { d.ok = true; d.bad = null; }
          else {
            A.recordMistake('axes_swapped');
            d.miss = (d.miss || 0) + 1; d.until = A.wait(4 + 3 * d.miss);
            d.bad = 'Swapped! In physics, Stretch x (m) goes along the bottom (run) and Force F (N) goes up the side (rise) so the slope F ÷ x gives stiffness k in N/m.';
          }
          A.save(); A.render(); return;
        }
        A.save(); A.renderStage(); A.renderTask();
      };
      svg.addEventListener('pointerdown', e => {
        const chip = e.target.closest && e.target.closest('[data-chip]');
        const p = A.scenePoint(e);
        if (!chip) { if (picked && p) { const k = inSlot(p, 'x') ? 'x' : inSlot(p, 'y') ? 'y' : null; if (k) place(picked, k); } return; }
        drag = { id: chip.dataset.chip, el: chip, start: p, moved: false };
        try { svg.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
        e.preventDefault();
      });
      svg.addEventListener('pointermove', e => {
        if (!drag) return;
        const p = A.scenePoint(e); if (!p) return;
        if (Math.hypot(p.x - drag.start.x, p.y - drag.start.y) > 6) drag.moved = true;
        const h = HOME[drag.id];
        drag.el.setAttribute('transform', `translate(${h.x + p.x - drag.start.x} ${h.y + p.y - drag.start.y})`);
        $('slotX').classList.toggle('hl-slot-hot', inSlot(p, 'x'));
        $('slotY').classList.toggle('hl-slot-hot', inSlot(p, 'y'));
      });
      svg.addEventListener('pointerup', e => {
        if (!drag) return;
        const p = A.scenePoint(e), id = drag.id, moved = drag.moved;
        drag = null;
        const k = p && moved ? (inSlot(p, 'x') ? 'x' : inSlot(p, 'y') ? 'y' : null) : null;
        if (k) return place(id, k);
        if (!moved) { picked = id; document.querySelectorAll('#stage [data-chip]').forEach(c => c.classList.toggle('hl-chip-picked', c.dataset.chip === id)); return; }
        A.renderStage();
      });
    },
    task(pg, d) {
      const s = A.title('Drag each label onto its axis.')
        + '<p class="task-body">In physics, we put <strong>Stretch x (m)</strong> along the bottom (run) and <strong>Force F (N)</strong> up the side (rise) so the slope equals stiffness k in N/m.</p>';
      if (d.ok) return s + A.okNote('<span class="hl-x-text">Stretch x</span> goes along the bottom and <span class="hl-F-text">Force F</span> goes up the side — that way a steeper line means a stiffer rubber band!') + A.actions(A.nextBtn());
      if (d.bad) return s + A.note('fb-retry', d.bad) + A.actions(A.btn('btnRetry', 'Try again', 'btn-primary', d.until));
      return s + A.fbHTML() + A.actions();
    },
    bindTask(pg, d) {
      A.on('btnRetry', () => { if (A.left(d.until)) return; delete d.x; delete d.y; d.bad = null; A.ui.fb = null; A.save(); A.render(); });
    }
  };

  // ---------- 2. Plot 1-band points ----------
  A.kinds.plot = {
    scene(pg, d) {
      const pts = pts1(Math.max(G().n || 0, d.ok ? pg.n : 0));
      if (d.ok && pts[pg.n - 1]) pts[pg.n - 1].cls = 'fl-pt-new';
      const target = pts1(5)[pg.n - 1];
      return A.graphScene({ points: pts, n: pts.length, guide: pg.n === 1 && !d.ok ? target : null, miss: d.ok ? null : d.miss || null, clickable: !d.ok });
    },
    bindStage(pg, d) {
      if (d.ok) return;
      A.onStageClick(p => {
        const res = HL.checkPlot(spec(), p, pts1(5)[pg.n - 1]);
        A.recordTry(pg.id, res.ok);
        if (res.ok) { d.ok = true; d.miss = null; G().n = Math.max(G().n || 0, pg.n); A.ui.fb = null; }
        else { A.recordMistake(res.mistake); d.miss = { x: Math.round(p.x), y: Math.round(p.y) }; A.ui.fb = { retry: true, msg: res.msg }; }
        A.save(); A.render();
      });
    },
    task(pg, d) {
      const s = `<p class="launch-tag">Point ${pg.n} of 5</p>` + A.title(`Plot 1-Band Trial ${pg.n} on the graph.`);
      if (d.ok) return s + A.okNote(pg.n === 5 ? 'All 5 points are plotted, and your cyan 1-band line is drawn!' : 'That point is on your graph.') + A.actions(A.nextBtn());
      return s + `<p class="task-body">Use the marked column in your table. Find <span class="hl-x-text">stretch x</span> on the bottom axis and <span class="hl-F-text">1-band F_1</span> on the side axis.${pg.n === 1 ? ' Follow the dashed guide for your first point.' : ''}</p>` + A.fbHTML() + A.actions();
    }
  };

  // ---------- 3. Compare 1-band vs 2-band lines (2-in-a-row anti-guess on miss) ----------
  const COMPARE_OPTS = [
    ['steeper2', 'The purple 2-band line is steeper — 2 bands need MORE force per meter (stiffer).'],
    ['steeper1', 'The cyan 1-band line is steeper — 1 band is stiffer than 2 bands.'],
    ['same', 'Both lines have the same steepness — adding a second band makes no difference.']
  ];
  A.kinds.compare2 = {
    enter(pg, d) { if (d.need === undefined) d.need = 1; },
    scene() {
      return A.graphScene({
        n: 5,
        line: fit1(),
        points2: pts2(),
        line2: fit2(),
        legend: [{ text: '● Cyan: 1 Band', cls: 'hl-F-text' }, { text: '● Purple: 2 Bands Side-by-Side', cls: 'hl-F2-text' }]
      });
    },
    task(pg, d) {
      const predTxt = A.state.prediction === 'double' ? `You predicted 2× force — look how close your ${REAL}purple points came!` : A.state.prediction ? `Compare your prediction with your ${REAL}purple points on the graph.` : '';
      const opts = COMPARE_OPTS.map(([id, lbl]) => `<button type="button" class="opt ${d.pick === id ? 'opt-picked' : ''}" data-opt="${id}" ${d.ok || A.left(d.until) ? 'disabled' : ''}>${lbl}</button>`).join('');
      const msg = d.ok ? A.okNote(`Yes! Two bands side-by-side double the stiffness, so the purple line rises about twice as steeply. ${predTxt}`)
        : d.bad ? A.note('fb-bad', `<strong>✗ Not yet.</strong> ${d.bad}`) : '';
      return A.title('Compare 1 Band (Cyan) vs. 2 Bands Side-by-Side (Purple).')
        + `<p class="task-body">Look at your two lines at the same stretch. Which line is steeper, and what does it mean?</p>`
        + `<div class="opts">${opts}</div>`
        + msg
        + A.actions(d.ok ? A.nextBtn() : d.bad ? A.btn('btnRetryChoice', 'Try again', 'btn-primary', d.until) : '');
    },
    bindTask(pg, d) {
      document.querySelectorAll('#taskCard [data-opt]').forEach(b => b.addEventListener('click', () => {
        if (d.ok || A.left(d.until)) return;
        const id = b.dataset.opt;
        d.pick = id;
        const ok = id === 'steeper2';
        A.recordTry(pg.id, ok);
        if (ok) {
          d.streak = (d.streak || 0) + 1;
          if (d.streak >= d.need) { d.ok = true; d.bad = null; }
          else { d.bad = null; d.pick = null; A.ui.fb = { ok: true, msg: 'Good — confirm that idea once more.' }; }
        } else {
          A.recordMistake('compare2_wrong');
          d.streak = 0; d.need = 2; d.miss = (d.miss || 0) + 1;
          d.until = A.wait(6);
          d.bad = 'Look higher up on the graph: at the same stretch x, the purple 2-band points sit much higher than the cyan 1-band points. A steeper line means a stiffer system.';
        }
        A.save(); A.render();
      }));
      A.on('btnRetryChoice', () => { if (A.left(d.until)) return; d.bad = null; d.pick = null; A.save(); A.render(); });
    }
  };

  // ---------- 4. Conceptual pattern check (no division) ----------
  const PAT_OPTS = [
    ['double', 'It about doubled (2× as far)'],
    ['same', 'It stayed about the same'],
    ['quad', 'It stretched 4× as far']
  ];
  function doubledPair() {
    const t = T1();
    for (let i = 0; i < t.length; i++) {
      for (let j = i + 1; j < t.length; j++) {
        if (Math.abs(t[j].F - 2 * t[i].F) < 0.05) return [t[i], t[j]];
      }
    }
    return [t[0], t[2] || t[1]];
  }
  A.kinds.pattern = {
    enter(pg, d) { if (d.need === undefined) d.need = 1; },
    scene: () => A.graphScene({ n: 5, line: fit1() }),
    task(pg, d) {
      const [r1, r2] = doubledPair();
      const opts = PAT_OPTS.map(([id, lbl]) => `<button type="button" class="opt ${d.pick === id ? 'opt-picked' : ''}" data-pat="${id}" ${d.ok || A.left(d.until) ? 'disabled' : ''}>${lbl}</button>`).join('');
      const msg = d.ok ? A.okNote('Right! That straight line through (0, 0) means stretch grows in step with pulling force (Hooke’s Law).')
        : d.bad ? A.note('fb-bad', `<strong>✗ Not yet.</strong> ${d.bad}`) : '';
      return A.title('Compare two rows where the force doubled.')
        + `<p class="task-body">When force doubled from <strong>${HL.fmt(r1.F)} N</strong> to <strong>${HL.fmt(r2.F)} N</strong>, stretch grew from <strong>${HL.fmt(r1.x_cm)} cm</strong> to <strong>${HL.fmt(r2.x_cm)} cm</strong>. What happened to the stretch?</p>`
        + `<div class="opts">${opts}</div>`
        + msg
        + A.actions(d.ok ? A.nextBtn() : d.bad ? A.btn('btnRetryPat', 'Try again', 'btn-primary', d.until) : '');
    },
    bindTask(pg, d) {
      document.querySelectorAll('#taskCard [data-pat]').forEach(b => b.addEventListener('click', () => {
        if (d.ok || A.left(d.until)) return;
        const ok = b.dataset.pat === 'double';
        d.pick = b.dataset.pat;
        A.recordTry(pg.id, ok);
        if (ok) {
          d.streak = (d.streak || 0) + 1;
          if (d.streak >= d.need) { d.ok = true; d.bad = null; }
          else { d.bad = null; d.pick = null; }
        } else {
          A.recordMistake('pattern_wrong');
          d.streak = 0; d.need = 2; d.until = A.wait(6);
          d.bad = 'Compare the two rows in your table: 2× the force gives about 2× the stretch.';
        }
        A.save(); A.render();
      }));
      A.on('btnRetryPat', () => { if (A.left(d.until)) return; d.bad = null; d.pick = null; A.save(); A.render(); });
    }
  };

  // ---------- 5. Slope from 2 picked 1-band points (CP & Honors) ----------
  const picked = d => (typeof d.a === 'number' && typeof d.b === 'number' ? [d.a, d.b].map(i => pts1(5)[i]).sort((p, q) => p.x - q.x) : null);
  const slopeQ = d => { const [p, q] = picked(d); return HL.Q.slope(p, q); };
  A.kinds.slope = {
    enter(pg, d) { if (!d.q) d.q = {}; },
    scene(pg, d) {
      const pts = pts1(5), two = picked(d);
      pts.forEach(p => { if (p.i === d.a || p.i === d.b) { p.cls = 'fl-pt-new'; p.label = `(${HL.fmt(p.x)} m, ${HL.fmt(p.y)} N)`; } });
      return A.graphScene({ points: pts, n: 5, fit: false, line: two || null, showTriangle: !!two, trianglePts: two, clickable: !two });
    },
    bindStage(pg, d) {
      if (picked(d)) return;
      const pts = pts1(5);
      document.querySelectorAll('#stage [data-pt]').forEach(c => c.addEventListener('click', e => {
        e.stopPropagation();
        const i = Number(c.dataset.pt);
        A.ui.fb = null;
        if (typeof d.a !== 'number') d.a = i;
        else if (i === d.a) delete d.a;
        else if (!HL.farApart(spec(), pts[d.a], pts[i])) {
          A.ui.fb = { retry: true, msg: 'Those two points are close together. Pick two points near opposite ends of your line.' };
        } else d.b = i;
        A.save(); A.render();
      }));
    },
    task(pg, d) {
      if (!picked(d)) {
        const hasA = typeof d.a === 'number';
        const clr = hasA ? '<button type="button" class="btn-ghost" id="btnClearPick">Pick a different point</button>' : '';
        return A.title('Click two 1-band points that are far apart.')
          + `<p class="task-body">${hasA ? 'First point selected. Now click a point near the other end of your line.' : 'Your stiffness k_1 is the slope of Force vs. Stretch. Pick two far-apart points to draw a slope triangle.'}</p>`
          + A.fbHTML() + A.actions(clr);
      }
      return A.qHTML(slopeQ(d), d.q, { extra: d.q.ok ? '' : '<button type="button" class="btn-ghost" id="btnRepick">Pick different points</button>' });
    },
    bindTask(pg, d) {
      A.on('btnClearPick', () => { delete d.a; A.ui.fb = null; A.save(); A.render(); });
      A.on('btnRepick', () => { delete d.a; delete d.b; d.q = {}; A.ui.fb = null; A.ui.draft = ''; A.save(); A.render(); });
      A.on('btnCheck', () => A.checkQ(slopeQ(d), d.q, pg.id, {
        okMsg: v => `Your 1-band rubber band has stiffness k_1 = ${HL.fmt(HL.round(v, 1))} N/m!`,
        onOk: v => { G().pts = [d.a, d.b]; G().k1 = HL.round(v, 2); }
      }));
    },
    calc: (pg, d) => (picked(d) && !d.q.ok ? slopeQ(d) : null)
  };

  // ---------- 6. Analysis questions from their own data (ratio2, readLine, slope2, slopeSeries, area) ----------
  const BUILD = {
    ratio2: () => HL.Q.ratio2(T1(), T2()),
    readLine: () => { const f = fit1(); return HL.Q.readLine(G().readX || (G().readX = HL.readSpot(T1())), f.slope, spec(), f.intercept); },
    slope2: () => HL.Q.slope2(T2()),
    slopeSeries: () => HL.Q.slopeSeries(TS()),
    area: () => HL.Q.area(T1(), G().k1 || HL.olsSlope(T1()))
  };
  const OK = {
    ratio2: v => `About ${HL.fmt(v)}× as much force! Two bands side-by-side share the stretch, so each pulls with its own force.`,
    readLine: v => `Your line reads about ${HL.fmt(HL.round(v, 2))} N at x = ${HL.fmt(G().readX)} m.`,
    slope2: v => {
      const k1 = G().k1 || HL.olsSlope(T1());
      const ratio = HL.round(v / k1, 2);
      return `2-band stiffness k_2 = ${HL.fmt(HL.round(v, 1))} N/m — about <strong>${HL.fmt(ratio)}×</strong> your 1-band k_1 (${HL.fmt(k1)} N/m)!`;
    },
    slopeSeries: v => {
      const k1 = G().k1 || HL.olsSlope(T1());
      return `End-to-end stiffness k_s = ${HL.fmt(HL.round(v, 1))} N/m — roughly half of k_1 (${HL.fmt(k1)} N/m) because each band only stretches half the distance!`;
    },
    area: v => `Area = ${HL.fmt(HL.round(v, 3))} J! This triangle area equals Elastic Potential Energy: PE_s = ½ · k · x².`
  };
  const ON_OK = {
    slope2: v => { G().k2 = HL.round(v, 2); },
    slopeSeries: v => { G().ks = HL.round(v, 2); }
  };

  A.kinds.ask = {
    scene(pg) {
      const f1 = fit1(), f2 = fit2();
      const k1 = G().k1 || f1.slope;
      if (pg.q === 'ratio2') {
        const r1 = T1().find(r => Math.abs(r.F - 1.0) < 0.05) || T1()[0];
        const r2 = T2().find(r => Math.abs(r.F - 2.0) < 0.05) || T2()[Math.min(1, T2().length - 1)];
        const p1 = pts1(5), p2 = pts2();
        const i1 = Math.max(0, T1().indexOf(r1)), i2 = Math.max(0, T2().indexOf(r2));
        p1[i1].label = `1 band: ${HL.fmt(r1.F)} N`;
        p2[i2].label = `2 bands: ${HL.fmt(r2.F)} N`;
        return A.graphScene({ n: 5, line: f1, points: p1, points2: p2, line2: f2 });
      }
      if (pg.q === 'readLine') {
        const rx = G().readX || (G().readX = HL.readSpot(T1()));
        return A.graphScene({ n: 5, line: f1, readX: rx, note: A.tier === 'conceptual' ? '' : `k_1 = ${HL.fmt(f1.slope)} N/m` });
      }
      if (pg.q === 'slope2') {
        const p = T2()[0], q = T2()[T2().length - 1];
        const p2 = pts2();
        p2[0].label = `(${HL.fmt(p.x_m)} m, ${HL.fmt(p.F)} N)`;
        p2[p2.length - 1].label = `(${HL.fmt(q.x_m)} m, ${HL.fmt(q.F)} N)`;
        return A.graphScene({
          n: 5, line: f1, points2: p2, line2: f2,
          showTriangle: true, triangleCls: 'hl-F2',
          trianglePts: [{ x: p.x_m, y: p.F }, { x: q.x_m, y: q.F }]
        });
      }
      if (pg.q === 'slopeSeries') {
        const fs = fitS();
        const p = TS()[0], q = TS()[TS().length - 1];
        const ps = ptsS();
        ps[0].label = `(${HL.fmt(p.x_m)} m, ${HL.fmt(p.F)} N)`;
        ps[ps.length - 1].label = `(${HL.fmt(q.x_m)} m, ${HL.fmt(q.F)} N)`;
        return A.graphScene({
          n: 5, line: f1, points2: pts2(), line2: f2,
          pointsS: ps, lineS: fs,
          showTriangle: true, triangleCls: 'hl-k',
          trianglePts: [{ x: p.x_m, y: p.F }, { x: q.x_m, y: q.F }],
          legend: [{ text: '● Cyan: 1 Band', cls: 'hl-F-text' }, { text: '● Purple: 2 Parallel', cls: 'hl-F2-text' }, { text: '● Emerald: 2 End-to-End', cls: 'hl-k-text' }]
        });
      }
      if (pg.q === 'area') {
        const last = T1()[T1().length - 1];
        const fLine = HL.round(k1 * last.x_m, 2);
        return A.graphScene({ n: 5, line: { slope: k1 }, area: { x: last.x_m, y: fLine }, note: `k_1 = ${HL.fmt(k1)} N/m` });
      }
      return A.graphScene({ n: 5 });
    },
    task(pg, d) { return A.qHTML(BUILD[pg.q](), d); },
    bindTask(pg, d) {
      A.on('btnCheck', () => A.checkQ(BUILD[pg.q](), d, pg.id, { okMsg: OK[pg.q], onOk: ON_OK[pg.q] }));
    },
    calc: (pg, d) => { const q = BUILD[pg.q](); return q.calc && !d.ok ? q : null; }
  };
})();
