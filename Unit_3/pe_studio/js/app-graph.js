// Gravitational Potential Energy Studio — the graph: label axes, plot your own points, find slope/gravity, predict & test.

(function () {
  const A = window.PEApp, { $ } = A, PE = window.PE, Scene = window.Scene;
  const rig = () => A.state.rig, G = () => A.state.graph, T = () => A.state.table;
  const N = () => PE.TRIALS[A.tier];
  const spec = () => PE.graphSpec(rig());

  A.graphPts = n => T().slice(0, n).map((row, i) => Object.assign(PE.rowXY(row), { i }));
  const lineFor = () => {
    if (A.tier === 'conceptual') return { slope: PE.slopeOf(rig()) };
    const pts = A.graphPts(N());
    return G().pts ? G().pts.map(i => pts[i]) : null;
  };
  A.graphScene = (o = {}) => {
    const n = o.n === undefined ? (G().n || 0) : o.n;
    const base = { spec: spec(), points: A.graphPts(n) };
    if (o.fit !== false && n >= N()) base.line = lineFor();
    return Scene.graph(Object.assign(base, o));
  };

  // ---------- Before plotting: drag each label onto an axis ----------
  const CHIPS = {
    h: { label: 'height, h (m)', tag: 'you SET this with the slider', cls: 'pe-h' },
    PE: { label: 'PE_g (J)', tag: 'the meter SHOWED this', cls: 'pe-pe' }
  };
  const SLOT = { x: { x: 250, y: 482, w: 320, h: 38 }, y: { x: 8, y: 106, w: 40, h: 260 } };
  const HOME = { h: { x: 300, y: 196 }, PE: { x: 520, y: 196 } };
  const chipSvg = (id, x, y, extra = '') => {
    const c = CHIPS[id];
    return `<g class="pe-chip ${c.cls}-chip" data-chip="${id}" transform="translate(${x} ${y})"${extra}><rect x="-104" y="-22" width="208" height="44" rx="10" class="pe-chip-box"/>`
      + `<text x="0" y="7" class="sv-text pe-chip-text" text-anchor="middle">${window.SceneKit.rich(c.label)}</text><text x="0" y="42" class="sv-text sv-small fl-dim" text-anchor="middle">${c.tag}</text></g>`;
  };
  function axesOverlay(d) {
    const X = SLOT.x, Y = SLOT.y, bad = d.bad && !d.ok;
    let s = `<g id="slotX" class="pe-slot ${bad ? 'pe-slot-bad' : ''}"><rect x="${X.x}" y="${X.y}" width="${X.w}" height="${X.h}" rx="9"/></g>`
      + `<g id="slotY" class="pe-slot ${bad ? 'pe-slot-bad' : ''}"><rect x="${Y.x}" y="${Y.y}" width="${Y.w}" height="${Y.h}" rx="9"/></g>`;
    const inX = d.x ? CHIPS[d.x] : null, inY = d.y ? CHIPS[d.y] : null;
    s += inX ? `<text x="${X.x + X.w / 2}" y="${X.y + 26}" class="sv-text pe-slot-fill ${inX.cls}-text" text-anchor="middle">${window.SceneKit.rich(inX.label)}</text>`
      : `<text x="${X.x + X.w / 2}" y="${X.y + 25}" class="sv-text pe-slot-text" text-anchor="middle">bottom: what you SET</text>`;
    s += `<text transform="translate(${Y.x + 26} ${Y.y + Y.h / 2}) rotate(-90)" class="sv-text ${inY ? `pe-slot-fill ${inY.cls}-text` : 'pe-slot-text'}" text-anchor="middle">${inY ? window.SceneKit.rich(inY.label) : 'side: what CHANGED'}</text>`;
    Object.keys(CHIPS).filter(id => d.x !== id && d.y !== id).forEach(id => { s += chipSvg(id, HOME[id].x, HOME[id].y); });
    return s;
  }
  const inSlot = (p, k) => { const r = SLOT[k], m = 28; return p.x > r.x - m && p.x < r.x + r.w + m && p.y > r.y - m && p.y < r.y + r.h + m; };

  A.kinds.axes = {
    enter(pg, d) { if (d.bad && !d.ok) A.ui.fb = { retry: true, msg: d.bad }; },
    scene(pg, d) {
      const sp = spec();
      if (d.ok) return Scene.graph({ spec: sp, points: [] });
      sp.x = Object.assign({}, sp.x, { label: '' }); sp.y = Object.assign({}, sp.y, { label: '' });
      return A.inject(Scene.graph({ spec: sp, points: [], hideNums: true }), axesOverlay(d));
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
        if (d.x && d.y) return check();
        A.save(); A.renderStage(); A.renderTask();
      };
      svg.addEventListener('pointerdown', e => {
        const chip = e.target.closest && e.target.closest('[data-chip]');
        const p = A.scenePoint(e);
        if (!chip) {
          if (picked && p) { const k = inSlot(p, 'x') ? 'x' : inSlot(p, 'y') ? 'y' : null; if (k) place(picked, k); }
          return;
        }
        drag = { id: chip.dataset.chip, el: chip, start: p, moved: false };
        try { svg.setPointerCapture(e.pointerId); } catch (err) { /* older browsers */ }
        e.preventDefault();
      });
      svg.addEventListener('pointermove', e => {
        if (!drag) return;
        const p = A.scenePoint(e); if (!p) return;
        if (Math.hypot(p.x - drag.start.x, p.y - drag.start.y) > 6) drag.moved = true;
        const h = HOME[drag.id];
        drag.el.setAttribute('transform', `translate(${h.x + p.x - drag.start.x} ${h.y + p.y - drag.start.y})`);
        $('slotX').classList.toggle('pe-slot-hot', inSlot(p, 'x')); $('slotY').classList.toggle('pe-slot-hot', inSlot(p, 'y'));
      });
      svg.addEventListener('pointerup', e => {
        if (!drag) return;
        const p = A.scenePoint(e), id = drag.id, moved = drag.moved;
        drag = null;
        const k = p && moved ? (inSlot(p, 'x') ? 'x' : inSlot(p, 'y') ? 'y' : null) : null;
        if (k) return place(id, k);
        if (!moved) { picked = id; document.querySelectorAll('#stage [data-chip]').forEach(c => c.classList.toggle('pe-chip-picked', c.dataset.chip === id)); return; }
        A.renderStage();
      });
    },
    task(pg, d) {
      const s = A.title('Drag each label onto an axis.')
        + '<p class="task-body">Look at the gray boxes on the graph: they tell you which goes where.</p>';
      if (d.ok) return s + A.okNote('<span class="pe-h-text">Height</span> goes along the bottom (x) because <strong>you set it</strong>. <span class="pe-pe-text">Potential energy</span> goes up the side (y) because <strong>it changed when the height changed</strong>. Each trial becomes one point.') + A.actions(A.nextBtn());
      if (d.bad) return s + A.note('fb-retry', d.bad) + A.actions(A.btn('btnRetry', 'Try again', 'btn-primary', d.until));
      return s + A.fbHTML() + A.actions();
    },
    bindTask(pg, d) {
      A.on('btnRetry', () => { if (A.left(d.until)) return; delete d.x; delete d.y; d.bad = null; A.ui.fb = null; A.save(); A.render(); });
    }
  };
  function check() {
    const d = A.d(), ok = d.x === 'h' && d.y === 'PE';
    A.recordTry('g_axes', ok);
    if (ok) { d.ok = true; d.bad = null; A.ui.fb = null; } else {
      A.recordMistake('axes_swapped');
      d.miss = (d.miss || 0) + 1; d.until = A.wait(4 + 3 * d.miss);
      d.bad = 'Swapped. You SET the height with the slider before each lift, so it goes along the bottom. The potential energy CHANGED because of the height, so it goes up the side.';
    }
    A.save(); A.render();
  }

  // ---------- Plot one trial ----------
  A.kinds.plot = {
    scene(pg, d) {
      const pts = A.graphPts(Math.max(G().n || 0, d.ok ? pg.n : 0));
      if (d.ok && pts[pg.n - 1]) pts[pg.n - 1].cls = 'fl-pt-new';
      const target = PE.rowXY(T()[pg.n - 1]);
      return A.graphScene({ points: pts, n: pts.length, guide: pg.n === 1 && !d.ok ? target : null, miss: d.ok ? null : d.miss || null, clickable: !d.ok });
    },
    bindStage(pg, d) {
      if (d.ok) return;
      A.onStageClick(p => {
        const res = PE.checkPlot(spec(), p, PE.rowXY(T()[pg.n - 1]));
        A.recordTry(pg.id, res.ok);
        if (res.ok) { d.ok = true; d.miss = null; G().n = Math.max(G().n || 0, pg.n); A.ui.fb = null; }
        else { A.recordMistake(res.mistake); d.miss = { x: Math.round(p.x), y: Math.round(p.y) }; A.ui.fb = { retry: true, msg: res.msg }; }
        A.save(); A.render();
      });
    },
    task(pg, d) {
      const s = `<p class="launch-tag">Point ${pg.n} of ${N()}</p>` + A.title(`Plot Trial ${pg.n} on the graph.`);
      const last = A.tier === 'conceptual'
        ? 'Look at your points: they fall on a straight line that starts at 0. The line is drawn for you now.'
        : 'Look at your points: they fall close to one straight line that starts at 0.';
      if (d.ok) return s + A.okNote(pg.n === N() ? last : 'That point is on your graph.') + A.actions(A.nextBtn());
      return s + `<p class="task-body">Use the marked column in your table. Find its <span class="pe-h-text">height</span> on the x-axis (bottom) and its <span class="pe-pe-text">PE_g</span> on the y-axis (side). Click where they meet.${pg.n === 1 ? ' The dashed lines show the way for this first point.' : ''}</p>` + A.fbHTML() + A.actions();
    }
  };

  // ---------- Questions answered from the student's own table or graph ----------
  const BUILD = {
    factor2: () => PE.Q.factor(T(), 1, 2, 2),
    factor3: () => PE.Q.factor(T(), 1, 3, 3),
    pfactor: () => PE.Q.pfactor(T()),
    predictC: () => PE.Q.predictC(T()),
    readLine: () => PE.Q.readLine(G().readX || (G().readX = PE.readSpot(T())), A.tier === 'conceptual' ? PE.slopeOf(rig()) : G().slope, spec()),
    gravity: () => PE.Q.gravity(G().slope, rig()),
    predict: () => PE.Q.predict(G().slope, rig(), A.tier)
  };
  const OK = {
    factor2: () => 'Twice the height stored twice the potential energy.',
    factor3: () => '3 times the height stored 3 times the potential energy. PE_g grows in step with height.',
    pfactor: () => 'Twice the height stores twice the potential energy, every time.',
    predictC: v => `Your prediction is ${PE.fmt(v)} J. Next you will test it.`,
    predict: v => `Your prediction is ${PE.fmt(PE.round(v, 1))} J. Next you will test it.`,
    readLine: v => `Your line says about ${PE.fmt(PE.round(v, 0))} J. A graph answers questions about heights you never tried.`,
    gravity: v => `g = ${PE.fmt(PE.round(v, 2))} m/s²! That matches <strong>${rig().world}</strong> (g = ${PE.fmt(rig().g)} m/s²).`
  };
  const KEEP = { predictC: v => { A.state.predPE = v; }, predict: v => { A.state.predPE = PE.round(v, 1); } };
  const slopeNote = () => `slope = ${PE.fmt(G().slope)} J per m`;
  const LAB_NOTE = {
    gravity: () => [{ label: 'Your slope', value: `${PE.fmt(G().slope)} J/m` }],
    predict: () => [{ label: 'Height to test', value: `${PE.fmt(PE.TEST_H[A.tier])} m` }, { label: 'Your slope', value: `${PE.fmt(G().slope)} J/m` }],
    predictC: () => [{ label: 'Height to test', value: `${PE.fmt(PE.TEST_H.conceptual)} m` }]
  };
  const isPrediction = pg => pg.q === 'predict' || pg.q === 'predictC';
  A.predictionQ = () => (A.tier === 'conceptual' ? PE.Q.predictC(T()) : PE.Q.predict(G().slope, rig(), A.tier));

  A.kinds.ask = {
    enter(pg, d) {
      if (pg.pic === 'lab') A.showLifted(pg.q === 'gravity' ? T()[T().length - 1].set : 0);
    },
    scene(pg, d) {
      if (pg.pic === 'graph') {
        const opts = {};
        if (pg.q === 'readLine') {
          opts.readX = G().readX || (G().readX = PE.readSpot(T()));
          if (A.tier !== 'conceptual') opts.note = slopeNote();
        }
        return A.graphScene(opts);
      }
      const revealWorld = pg.q === 'gravity' && !!d.ok;
      return A.labScene({ revealWorld, boxes: LAB_NOTE[pg.q] ? LAB_NOTE[pg.q]() : [] });
    },
    task(pg, d) {
      const q = BUILD[pg.q]();
      if (!isPrediction(pg)) return A.qHTML(q, d);
      if (d.ok) return A.title(q.ask) + A.answerBox(q, true, PE.fmt(d.val)) + A.note('fb-ok', `<strong>Prediction locked in: ${PE.fmt(d.val)} J.</strong> Next, lift the crate and see if the meter agrees.`) + A.actions(A.nextBtn());
      return A.qHTML(q, d);
    },
    bindTask(pg, d) {
      A.on('btnCheck', () => {
        if (!isPrediction(pg)) return A.checkQ(BUILD[pg.q](), d, pg.id, { okMsg: OK[pg.q], onOk: KEEP[pg.q] });
        const v = PE.parseNum(A.ui.draft);
        if (v === null) { A.ui.fb = { retry: true, msg: window.Desmos ? 'Use the calculator, then press "Use calculator answer".' : 'Type your answer in the box.' }; return A.renderTask(); }
        d.ok = true; d.val = PE.round(v, 1); if (A.ui.work) d.work = A.ui.work;
        A.state.predPE = d.val; A.ui.fb = null; A.ui.draft = ''; A.ui.work = null;
        if (A.clearCalc) A.clearCalc();
        A.d('g_test').step = 'go';
        A.save(); A.render();
      });
    },
    calc: (pg, d) => { const q = BUILD[pg.q](); return q.calc && !d.ok ? q : null; }
  };

  // ---------- Slope from two of the student's own points ----------
  const picked = d => (typeof d.a === 'number' && typeof d.b === 'number' ? [d.a, d.b].map(i => A.graphPts(N())[i]).sort((p, q) => p.x - q.x) : null);
  const slopeQ = d => { const [p, q] = picked(d); return PE.Q.slope(p, q); };
  A.kinds.slope = {
    enter(pg, d) { if (!d.q) d.q = {}; },
    scene(pg, d) {
      const pts = A.graphPts(N()), two = picked(d);
      pts.forEach(p => { if (p.i === d.a || p.i === d.b) { p.cls = 'fl-pt-new'; p.label = `(${PE.fmt(p.x)} m, ${PE.fmt(p.y)} J)`; } });
      return A.graphScene({ points: pts, n: N(), fit: false, line: two || null, showTriangle: !!two, clickable: !two });
    },
    bindStage(pg, d) {
      if (picked(d)) return;
      const pts = A.graphPts(N());
      document.querySelectorAll('#stage [data-pt]').forEach(c => c.addEventListener('click', e => {
        e.stopPropagation();
        const i = Number(c.dataset.pt);
        A.ui.fb = null;
        if (typeof d.a !== 'number') d.a = i;
        else if (i === d.a) delete d.a;
        else if (!PE.farApart(spec(), pts[d.a], pts[i])) {
          const anyFar = pts.some(p => p.i !== d.a && PE.farApart(spec(), pts[d.a], p));
          A.ui.fb = { retry: true, msg: anyFar
            ? 'Those two points are close together. Pick two that are far apart, so the slope is easier to trust.'
            : 'No other point is far enough from this one. Click it again or tap Pick a different point, then choose two points near opposite ends.' };
        }
        else d.b = i;
        A.save(); A.render();
      }));
    },
    task(pg, d) {
      if (!picked(d)) {
        const hasA = typeof d.a === 'number';
        const clearBtn = hasA ? '<button type="button" class="btn-ghost" id="btnClearPick">Pick a different point</button>' : '';
        const body = hasA
          ? 'First point selected. Click a second point far away from it, or click it again to unselect.'
          : 'A line will be drawn through the two points you pick. Their numbers appear next to them.';
        return A.title('Click two of your points that are far apart.') + `<p class="task-body">${body}</p>` + A.fbHTML() + A.actions(clearBtn);
      }
      return A.qHTML(slopeQ(d), d.q, { extra: d.q.ok ? '' : '<button type="button" class="btn-ghost" id="btnRepick">Pick different points</button>' });
    },
    bindTask(pg, d) {
      A.on('btnClearPick', () => { delete d.a; A.ui.fb = null; A.save(); A.render(); });
      A.on('btnRepick', () => { delete d.a; delete d.b; d.q = {}; A.ui.fb = null; A.ui.draft = ''; A.save(); A.render(); });
      A.on('btnCheck', () => A.checkQ(slopeQ(d), d.q, pg.id, {
        okMsg: v => `slope = ${PE.fmt(PE.round(v, 2))} J per m`,
        onOk: v => { G().pts = [d.a, d.b]; G().slope = PE.round(v, 3); }
      }));
    },
    calc: (pg, d) => (picked(d) && !d.q.ok ? slopeQ(d) : null)
  };

  // ---------- What the slope means: compare slope ÷ 10 with the mass scale ----------
  A.kinds.match = {
    enter(pg, d) { if (!d.q) d.q = A.tier === 'cp' ? {} : { ok: true }; if (d.seen) A.showLifted(T()[0].set); },
    scene: (pg, d) => (d.seen ? A.labScene({ boxes: [{ label: 'Your slope', value: `${PE.fmt(G().slope)} J/m` }] }) : A.graphScene({ note: slopeNote() })),
    task(pg, d) {
      const s = G().slope, m = rig().m;
      if (!d.q.ok) return A.qHTML(PE.Q.slopeMass(s), d.q);
      const mFromSlope = A.tier === 'cp' ? d.q.val : PE.round(s / PE.G, 2);
      if (!d.seen) {
        const ask = A.tier === 'cp'
          ? `Your slope says the crate's mass is ${PE.fmt(PE.round(mFromSlope, 2))} kg.`
          : `Your slope is ${PE.fmt(s)} J per m. On Earth (g = 10 m/s²), that slope would come from a mass of ${PE.fmt(mFromSlope)} kg.`;
        return A.title('Now check it against the mass scale.') + `<p class="task-body">${ask} Press the button to look at the mass scale again.</p>` + A.actions('<button type="button" class="btn-primary" id="btnLook">🔍 Look at the mass scale</button>');
      }
      if (A.tier === 'cp') {
        const pct = Math.round((100 * Math.abs(mFromSlope - m)) / m);
        return A.title(`The mass scale reads ${PE.fmt(m)} kg. Your graph gave ${PE.fmt(PE.round(mFromSlope, 2))} kg.`)
          + A.note('fb-ok', pct <= 4 ? `<strong>Your graph found the mass</strong>, within ${Math.max(pct, 1)}%. The slope of PE_g against h equals the weight (mass × g)!` : `They are ${pct}% apart. Small reading errors shift the slope a little. The slope of PE_g against h still equals the weight (mass × g).`) + A.actions(A.nextBtn());
      }
      return A.title(`The mass scale reads ${PE.fmt(m)} kg, NOT ${PE.fmt(mFromSlope)} kg!`)
        + A.note('fb-retry', 'Why did dividing by 10 give the wrong mass? Because this test bay is NOT on Earth! Next you will use your slope and the mass dial to discover the local gravity g.') + A.actions(A.nextBtn());
    },
    bindTask(pg, d) {
      A.on('btnCheck', () => A.checkQ(PE.Q.slopeMass(G().slope), d.q, pg.id, { okMsg: v => `Your slope gives mass = ${PE.fmt(PE.round(v, 2))} kg.` }));
      A.on('btnLook', () => { d.seen = true; A.showLifted(T()[0].set); A.save(); A.render(); });
    },
    calc: (pg, d) => (A.tier === 'cp' && d.q && !d.q.ok && !d.q.bad ? PE.Q.slopeMass(G().slope) : null)
  };
})();
