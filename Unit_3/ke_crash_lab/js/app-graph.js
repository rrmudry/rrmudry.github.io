// Kinetic Energy Crash Lab — the graphs: label the axes, plot your own points, answer from your table or graph,
// find a slope, straighten the speed curve (Honors), and meet the rule KE = ½ × m × v².

(function () {
  const A = window.FLApp, { $ } = A, FL = window.FL, Scene = window.Scene;
  const rig = () => A.state.rig;
  const N = test => FL.TRIALS[test][A.tier];
  const T = test => A.tableOf(test);
  const kindOf = pg => (pg.test === 'speed2' ? 'speed2' : pg.test);
  const testOf = kind => (kind === 'mass' ? 'mass' : 'speed');
  const spec = kind => FL.graphSpec(kind, rig());

  A.graphPts = (kind, n) => T(testOf(kind)).slice(0, n).map((row, i) => Object.assign(FL.rowXY(kind, row), { i }));
  // o = { kind, n, fit, ...graph options }
  A.graphScene = (o = {}) => {
    const kind = o.kind || 'mass', test = testOf(kind), n = o.n === undefined ? (A.graphOf(test).n || 0) : o.n;
    const base = { spec: spec(kind), points: A.graphPts(kind, n) };
    if (o.fit !== false && n >= N(test)) {
      if (kind === 'speed') base.curve = FL.fitSquare(base.points);
      else base.slopeLine = FL.fitThrough0(base.points);
    }
    return Scene.graph(Object.assign(base, o));
  };

  // ---------- Before plotting: drag each label onto an axis (Mass Test only) ----------
  const CHIPS = {
    m: { label: 'mass, m (kg)', tag: 'you SET this', cls: 'kc-m' },
    KE: { label: 'KE (J)', tag: 'the meter SHOWED this', cls: 'kc-ke' }
  };
  const SLOT = { x: { x: 260, y: 478, w: 320, h: 38 }, y: { x: 4, y: 106, w: 40, h: 260 } };
  const HOME = { m: { x: 300, y: 200 }, KE: { x: 540, y: 200 } };
  const chipSvg = (id, x, y) => {
    const c = CHIPS[id];
    return `<g class="kc-chipdrag ${c.cls}-chip" data-chip="${id}" transform="translate(${x} ${y})"><rect x="-104" y="-22" width="208" height="44" rx="10" class="kc-chip-box"/>`
      + `<text x="0" y="7" class="sv-text kc-chip-text" text-anchor="middle">${Scene.rich(c.label)}</text><text x="0" y="42" class="sv-text sv-small kc-dim" text-anchor="middle">${c.tag}</text></g>`;
  };
  function axesOverlay(d) {
    const X = SLOT.x, Y = SLOT.y, bad = d.bad && !d.ok;
    let s = `<g id="slotX" class="kc-slot ${bad ? 'kc-slot-bad' : ''}"><rect x="${X.x}" y="${X.y}" width="${X.w}" height="${X.h}" rx="9"/></g>`
      + `<g id="slotY" class="kc-slot ${bad ? 'kc-slot-bad' : ''}"><rect x="${Y.x}" y="${Y.y}" width="${Y.w}" height="${Y.h}" rx="9"/></g>`;
    const inX = d.x ? CHIPS[d.x] : null, inY = d.y ? CHIPS[d.y] : null;
    s += inX ? `<text x="${X.x + X.w / 2}" y="${X.y + 26}" class="sv-text kc-slot-fill" text-anchor="middle">${Scene.rich(inX.label)}</text>`
      : `<text x="${X.x + X.w / 2}" y="${X.y + 25}" class="sv-text kc-slot-text" text-anchor="middle">bottom: what you SET</text>`;
    s += `<text transform="translate(${Y.x + 26} ${Y.y + Y.h / 2}) rotate(-90)" class="sv-text ${inY ? 'kc-slot-fill' : 'kc-slot-text'}" text-anchor="middle">${inY ? Scene.rich(inY.label) : 'side: what CHANGED'}</text>`;
    Object.keys(CHIPS).filter(id => d.x !== id && d.y !== id).forEach(id => { s += chipSvg(id, HOME[id].x, HOME[id].y); });
    return s;
  }
  const inSlot = (p, k) => { const r = SLOT[k], m = 28; return p.x > r.x - m && p.x < r.x + r.w + m && p.y > r.y - m && p.y < r.y + r.h + m; };

  A.kinds.axes = {
    enter(pg, d) { if (d.bad && !d.ok) A.ui.fb = { retry: true, msg: d.bad }; },
    scene(pg, d) {
      if (d.ok) return A.graphScene({ kind: 'mass', n: 0 });
      return A.graphScene({ kind: 'mass', n: 0, hideLabels: true, extra: axesOverlay(d) });
    },
    bindStage(pg, d) {
      if (d.ok || d.bad) return;
      const svg = $('stageSvg').querySelector('svg');
      if (!svg) return;
      let drag = null, picked = null;
      const place = (id, k) => {
        const other = k === 'x' ? 'y' : 'x';
        if (d[other] === id) delete d[other];
        d[k] = id; A.ui.fb = null;
        if (d.x && d.y) return check(d);
        A.save(); A.renderStage(); A.renderTask();
      };
      svg.addEventListener('pointerdown', e => {
        const chip = e.target.closest && e.target.closest('[data-chip]'), p = A.scenePoint(e);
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
        $('slotX').classList.toggle('kc-slot-hot', inSlot(p, 'x')); $('slotY').classList.toggle('kc-slot-hot', inSlot(p, 'y'));
      });
      svg.addEventListener('pointerup', e => {
        if (!drag) return;
        const p = A.scenePoint(e), id = drag.id, moved = drag.moved;
        drag = null;
        const k = p && moved ? (inSlot(p, 'x') ? 'x' : inSlot(p, 'y') ? 'y' : null) : null;
        if (k) return place(id, k);
        if (!moved) { picked = id; document.querySelectorAll('#stageSvg [data-chip]').forEach(c => c.classList.toggle('kc-chip-picked', c.dataset.chip === id)); return; }
        A.renderStage();
      });
    },
    task(pg, d) {
      const s = A.title('Drag each label onto an axis.') + '<p class="task-body">The gray boxes on the graph say which goes where. (Or click a label, then click a box.)</p>';
      if (d.ok) return s + A.okNote('<span class="kc-m-text">Mass</span> goes along the bottom (x) because <strong>you set it</strong>. <span class="kc-ke-text">Kinetic energy</span> goes up the side (y) because <strong>it changed when the mass changed</strong>. Each trial becomes one point.') + A.actions(A.nextBtn());
      if (d.bad) return s + A.note('fb-retry', d.bad) + A.actions(A.btn('btnRetry', 'Try again', 'btn-primary', d.until));
      return s + A.fbHTML() + A.actions();
    },
    bindTask(pg, d) {
      A.on('btnRetry', () => { if (A.left(d.until)) return; delete d.x; delete d.y; d.bad = null; A.ui.fb = null; A.save(); A.render(); });
    }
  };
  function check(d) {
    const ok = d.x === 'm' && d.y === 'KE';
    A.recordTry('m_axes', ok);
    if (ok) { d.ok = true; d.bad = null; A.ui.fb = null; } else {
      A.recordMistake('axes_swapped');
      d.miss = (d.miss || 0) + 1; d.until = A.wait(4 + 3 * d.miss);
      d.bad = 'Swapped. You SET the mass before each crash, so it goes along the bottom. The kinetic energy CHANGED because of the mass, so it goes up the side.';
    }
    A.save(); A.render();
  }

  // ---------- Plot one trial ----------
  A.kinds.plot = {
    scene(pg, d) {
      const kind = pg.test, g = A.graphOf(pg.test), shown = Math.max(g.n || 0, d.ok ? pg.n : pg.n - 1);
      const pts = A.graphPts(kind, shown);
      if (d.ok && pts[pg.n - 1]) pts[pg.n - 1].cls = 'fl-pt-new';
      const target = FL.rowXY(kind, T(pg.test)[pg.n - 1]);
      return A.graphScene({ kind, n: shown, points: pts, guide: pg.n <= (A.tier === 'conceptual' ? 2 : 1) && !d.ok ? target : null, miss: d.ok ? null : d.miss || null, clickable: !d.ok });
    },
    bindStage(pg, d) {
      if (d.ok) return;
      A.onStageClick(p => {
        const res = FL.checkPlot(spec(pg.test), p, FL.rowXY(pg.test, T(pg.test)[pg.n - 1]));
        A.recordTry(pg.id, res.ok);
        if (res.ok) { d.ok = true; d.miss = null; A.graphOf(pg.test).n = Math.max(A.graphOf(pg.test).n || 0, pg.n); A.ui.fb = null; }
        else { A.recordMistake(res.mistake); d.miss = { x: Math.round(p.x), y: Math.round(p.y) }; A.ui.fb = { retry: true, msg: res.msg }; }
        A.save(); A.render();
      });
    },
    task(pg, d) {
      const mass = pg.test === 'mass', s = `<p class="launch-tag">Point ${pg.n} of ${N(pg.test)}</p>` + A.title(`Plot Trial ${pg.n} on the graph.`);
      const last = mass
        ? 'Look at your points: a <strong>straight line</strong> that starts at 0. The best line is drawn for you now.'
        : 'Look at your points: they do <strong>not</strong> make a straight line. They <strong>curve upward</strong>, steeper and steeper. The best curve is drawn for you now.';
      if (d.ok) return s + A.okNote(pg.n === N(pg.test) ? last : 'That point is on your graph.') + A.actions(A.nextBtn());
      const xs = mass ? '<span class="kc-m-text">mass</span>' : '<span class="kc-v-text">speed</span>';
      return s + `<p class="task-body">Use the marked column in your table. Find its ${xs} on the bottom axis and its <span class="kc-ke-text">KE</span> on the side axis. Click where they meet.${pg.n <= (A.tier === 'conceptual' ? 2 : 1) ? ' The dashed lines show the way for this point.' : ''}</p>` + A.fbHTML() + A.actions();
    }
  };

  // ---------- Questions answered from the student's own table or graph ----------
  // Two rows of the Mass Test table to compare: an exact doubling if there is one, then 3×, 4×, else the widest pair
  function massPair() {
    const t = T('mass');
    for (const k of [2, 3, 4]) for (const a of t) { const b = t.find(r => r.m === a.m * k); if (b) return [a, b, k]; }
    const s = t.slice().sort((p, q) => p.m - q.m), a = s[0], b = s[s.length - 1];
    return [a, b, FL.round(b.m / a.m, 2)];
  }
  const rows = (test, i, j) => [T(test)[i], T(test)[j]];
  A.testSpeedNow = () => FL.testSpeed(A.tier, T('speed'));
  const BUILD = {
    mass: {
      f12: () => { const [a, b, k] = A.tier === 'conceptual' ? rows('mass', 0, 1).concat(2) : massPair(); return FL.Q.factor(a, b, k, 'mass'); },
      f13: () => { const [a, b] = rows('mass', 0, 2); return FL.Q.factor(a, b, 3, 'mass'); },
      half: () => FL.Q.halfV2(rig().v0)
    },
    speed: {
      f12: () => { const [a, b] = rows('speed', 0, 1); return FL.Q.factor(a, b, 2, 'speed'); },
      f13: () => { const [a, b] = rows('speed', 0, 2); return FL.Q.factor(a, b, 3, 'speed'); },
      f24: () => { const [a, b] = rows('speed', 1, 3); return FL.Q.factor(a, b, 2, 'speed'); },
      formula: () => FL.Q.formulaRow(T('speed')[2]),
      predictC: () => FL.Q.predictC(T('speed')[1]),
      predict: () => FL.Q.predictF(FL.rigMass(rig()), A.testSpeedNow(), A.tier === 'honors' ? A.graphOf('speed2').slope : null)
    },
    speed2: { massSlope: () => FL.Q.massFromSlope(A.graphOf('speed2').slope) }
  };
  // Periods 1–3: the first (open) hint points at the blocks on the picture
  Object.keys(BUILD).forEach(t => Object.keys(BUILD[t]).filter(k => /^f\d/.test(k)).forEach(k => {
    const make = BUILD[t][k];
    BUILD[t][k] = () => { const q = make(); if (A.tier === 'conceptual') q.hints = ['Count the blocks in the tall bar on the picture. Each block is the short bar.'].concat(q.hints); return q; };
  }));
  const OK = {
    f12: pg => (pg.test === 'mass' ? 'Twice the mass carried twice the kinetic energy.' : 'Twice as fast carried <strong>4 times</strong> the kinetic energy, not 2 times!'),
    f13: pg => (pg.test === 'mass' ? '3 times the mass carried 3 times the energy. KE grows in step with mass.' : '3 times as fast carried <strong>9 times</strong> the energy. 3 × 3 = 9.'),
    f24: () => 'Twice as fast again: 4 times the energy again. Doubling the speed always multiplies KE by 2 × 2 = 4.',
    half: () => `½ × v² = ${FL.fmt(0.5 * rig().v0 * rig().v0)}. Your slope was ${FL.fmt(FL.round(A.graphOf('mass').slope, 1))} J/kg. They match: KE = (½ × v²) × m.`,
    formula: () => `Your energy meter read ${FL.fmt(T('speed')[2].KE)} J. The rule gives the same number. KE = ½ × m × v² works!`,
    massSlope: v => `m = ${FL.fmt(FL.round(v, 0))} kg. The truck scale says ${FL.fmt(FL.rigMass(rig()))} kg. Your graph weighed the vehicle!`
  };
  const isPrediction = pg => pg.q === 'predict' || pg.q === 'predictC';
  A.kinds.ask = {
    enter(pg) {
      if (isPrediction(pg)) A.showParked(rig().veh, rig().crates, { snap: true });
      if (pg.q === 'formula') { const r = T('speed')[2]; A.showCrashed(rig().veh, rig().crates, r.v); }
    },
    world: pg => (isPrediction(pg) || pg.q === 'formula' ? { veh: rig().veh, crates: rig().crates } : null),
    scene(pg) {
      if (isPrediction(pg)) {
        const cards = [{ label: 'speed to test', value: `${FL.fmt(A.testSpeedNow())} m/s`, cls: 'kc-v-text' }];
        if (A.tier === 'honors') cards.push({ label: 'your slope', value: `${FL.fmt(FL.round(A.graphOf('speed2').slope, 1))} kg`, cls: '' });
        return A.panelScene({ veh: rig().veh, crates: rig().crates, cards });
      }
      if (pg.q === 'formula') return A.panelScene({ veh: rig().veh, crates: rig().crates, more: [`Trial 3 again: ${FL.fmt(T('speed')[2].v)} m/s`] });
      const kind = kindOf(pg), opts = { kind };
      if (pg.q === 'half') opts.note = `slope = ${FL.fmt(FL.round(A.graphOf('mass').slope, 1))} J/kg`;
      if (pg.q === 'massSlope') { opts.note = `slope = ${FL.fmt(FL.round(A.graphOf('speed2').slope, 1))} kg`; opts.line = A.graphOf('speed2').pts.map(i => A.graphPts('speed2', N('speed'))[i]); opts.fit = false; }
      const q = /^f\d/.test(pg.q) ? BUILD[pg.test][pg.q]() : null;
      // Periods 1–3 count blocks instead of dividing: the smaller trial's energy is one block
      if (q && A.tier === 'conceptual' && q.pair) {
        const lab = r => (pg.test === 'mass' ? `${FL.fmt(r.m)} kg` : `${FL.fmt(r.v)} m/s`);
        const [ra, rb] = q.pair;
        return Scene.blocks({ a: { n: ra.n, KE: ra.KE, label: lab(ra) }, b: { n: rb.n, KE: rb.KE, label: lab(rb) }, title: `How many Trial ${ra.n} blocks build Trial ${rb.n}?` });
      }
      if (q) { opts.points = A.graphPts(kind, N(testOf(kind))); }
      return A.graphScene(opts);
    },
    task(pg, d) {
      const q = BUILD[pg.test][pg.q]();
      if (!isPrediction(pg)) return A.qHTML(q, d);
      if (d.ok) return A.title(q.ask) + A.answerBox(q, true, FL.fmt(d.val)) + A.note('fb-ok', `<strong>Prediction locked in: ${FL.fmt(d.val)} J.</strong> Next, crash it and see if the meter agrees.`) + A.actions(A.nextBtn());
      return A.qHTML(q, d, { title: q.ask });
    },
    bindTask(pg, d) {
      A.on('btnCheck', () => {
        if (!isPrediction(pg)) return A.checkQ(BUILD[pg.test][pg.q](), d, pg.id, { okMsg: v => OK[pg.q](pg, v) });
        const v = FL.parseNum(A.ui.draft);
        if (v === null) { A.ui.fb = { retry: true, msg: window.Desmos ? 'Use the calculator, then press "Use calculator answer".' : 'Type your answer in the box.' }; return A.renderTask(); }
        d.ok = true; d.val = FL.round(v, 0); if (A.ui.work) d.work = A.ui.work;
        A.state.predKE = d.val; A.ui.fb = null; A.ui.draft = ''; A.ui.work = null;
        if (A.clearCalc) A.clearCalc();
        A.d('s_test').step = 'go';
        A.save(); A.render();
      });
      A.on('btnNew', () => { if (A.left(d.until)) return; delete d.bad; A.ui.fb = null; A.save(); A.render(); });
    },
    calc: (pg, d) => { const q = BUILD[pg.test][pg.q](); return q.calc && !d.ok && !d.bad ? q : null; }
  };

  // ---------- Slope from two of the student's own points ----------
  const picked = (pg, d) => (typeof d.a === 'number' && typeof d.b === 'number' ? [d.a, d.b].map(i => A.graphPts(pg.test, N(testOf(pg.test)))[i]).sort((p, q) => p.x - q.x) : null);
  const slopeQ = (pg, d) => { const [p, q] = picked(pg, d); return FL.Q.slope(p, q, pg.test); };
  A.kinds.slope = {
    enter(pg, d) { if (!d.q) d.q = {}; },
    scene(pg, d) {
      const kind = pg.test, pts = A.graphPts(kind, N(testOf(kind))), two = picked(pg, d);
      const xu = kind === 'mass' ? 'kg' : 'm²/s²';
      pts.forEach(p => { if (p.i === d.a || p.i === d.b) { p.cls = 'fl-pt-new'; p.label = `(${FL.fmt(p.x)} ${xu}, ${FL.fmt(p.y)} J)`; } });
      return A.graphScene({ kind, points: pts, fit: false, line: two || null, showTriangle: !!two, clickable: !two });
    },
    bindStage(pg, d) {
      if (picked(pg, d)) return;
      const kind = pg.test, pts = A.graphPts(kind, N(testOf(kind)));
      document.querySelectorAll('#stageSvg [data-pt]').forEach(c => c.addEventListener('click', e => {
        e.stopPropagation();
        const i = Number(c.dataset.pt);
        A.ui.fb = null;
        if (typeof d.a !== 'number') d.a = i;
        else if (i === d.a) delete d.a;
        else if (!FL.farApart(spec(kind), pts[d.a], pts[i])) A.ui.fb = { retry: true, msg: 'Those two points are close together. Pick two that are far apart, so the slope is easier to trust.' };
        else d.b = i;
        A.save(); A.render();
      }));
    },
    task(pg, d) {
      if (!picked(pg, d)) {
        const hasA = typeof d.a === 'number';
        const body = hasA ? 'First point picked. Click a second point far away from it, or click it again to unpick it.' : 'A line will be drawn through the two points you pick. Their numbers appear next to them.';
        return A.title('Click two of your points that are far apart.') + `<p class="task-body">${body}</p>` + A.fbHTML() + A.actions(hasA ? '<button type="button" class="btn-ghost" id="btnClearPick">Pick a different point</button>' : '');
      }
      return A.qHTML(slopeQ(pg, d), d.q, { extra: d.q.ok ? '' : '<button type="button" class="btn-ghost" id="btnRepick">Pick different points</button>' });
    },
    bindTask(pg, d) {
      A.on('btnClearPick', () => { delete d.a; A.ui.fb = null; A.save(); A.render(); });
      A.on('btnRepick', () => { delete d.a; delete d.b; d.q = {}; A.ui.fb = null; A.ui.draft = ''; A.save(); A.render(); });
      A.on('btnCheck', () => A.checkQ(slopeQ(pg, d), d.q, pg.id, {
        okMsg: v => `slope = ${FL.fmt(FL.round(v, 1))} ${pg.test === 'mass' ? 'J per kg' : 'kg'}`,
        onOk: v => { const g = A.graphOf(pg.test); g.pts = [d.a, d.b]; g.slope = FL.round(v, 3); }
      }));
    },
    calc: (pg, d) => (picked(pg, d) && !d.q.ok ? slopeQ(pg, d) : null)
  };

  // ---------- Honors: change what goes on the bottom axis until the points line up ----------
  const STRAIGHT = [
    { id: 'v', label: 'v', kind: 'speed' },
    { id: 'v2', label: 'v²', kind: 'speed2' },
    { id: 'root', label: '√v', kind: 'root' }
  ];
  A.kinds.straight = {
    scene(pg, d) {
      const choice = d.ok ? 'v2' : d.try || 'v';
      if (choice === 'root') {
        const sp = { x: { key: 'root', sym: '√v', label: '√v (√(m/s))', max: 5, step: 1, minor: 0.25 }, y: spec('speed').y, box: FL.BOX };
        return Scene.graph({ spec: sp, points: T('speed').map((r, i) => ({ x: Math.sqrt(r.v), y: r.KE, i })) });
      }
      const kind = choice === 'v2' ? 'speed2' : 'speed';
      return A.graphScene({ kind, n: N('speed'), points: A.graphPts(kind, N('speed')), fit: choice === 'v2' });
    },
    task(pg, d) {
      const s = A.title('Your KE against v curves. Change what goes on the bottom axis until your points make a straight line through 0.')
        + `<div class="choice-row">${STRAIGHT.map(c => `<button type="button" class="btn-choice ${(d.ok ? 'v2' : d.try) === c.id ? 'on' : ''}" data-axis="${c.id}" ${d.ok ? 'disabled' : A.wake(d.until)}>bottom axis: ${c.label}</button>`).join('')}</div>`;
      if (d.ok) return s + A.okNote('KE against v² is a straight line through 0. So KE = (slope) × v². Your v² row is what made it straight.') + A.actions(A.nextBtn());
      return s + A.fbHTML() + A.actions();
    },
    bindTask(pg, d) {
      document.querySelectorAll('#taskCard [data-axis]').forEach(b => b.addEventListener('click', () => {
        if (A.left(d.until)) return;
        d.try = b.dataset.axis;
        const ok = d.try === 'v2';
        A.recordTry(pg.id, ok);
        if (ok) { d.ok = true; A.state.straight = true; A.ui.fb = null; } else {
          d.miss = (d.miss || 0) + 1; d.until = A.wait(3 + 2 * d.miss);
          A.ui.fb = { retry: true, msg: d.try === 'v' ? 'That is the curve you started with.' : 'Look at the picture: √v bends the other way. Still not a straight line.' };
        }
        A.save(); A.render();
      }));
    }
  };

  // ---------- The rule: KE = ½ × m × v². The student clicks the part that makes speed count twice. ----------
  // A miss brings a different question about the same rule, and then 2 right in a row are needed.
  const PARTS = [{ id: 'half', label: '½' }, { id: 'm', label: 'm' }, { id: 'v2', label: 'v²' }];
  const RULE_QS = [
    { ask: 'Click the part of the rule that makes twice the speed give 4 times the energy.', ans: 'v2' },
    { ask: 'Click the part of the rule that makes twice the mass give twice the energy.', ans: 'm' },
    { ask: 'Click the part of the rule that is the same number for every vehicle at every speed.', ans: 'half' }
  ];
  const RULE_WHY = {
    v2: 'Speed is squared: v² means v × v, so twice the speed gives 2 × 2 = 4 times the energy.',
    m: 'Mass counts once: twice the mass gives twice the energy.',
    half: 'The ½ never changes. It is the same for every vehicle.'
  };
  A.kinds.rule = {
    world: () => ({ veh: rig().veh, crates: rig().crates }),
    enter() { A.showParked(rig().veh, rig().crates, { snap: true }); },
    scene: () => A.panelScene({ veh: rig().veh, crates: rig().crates, cards: [{ label: 'twice the mass', value: '2 × the KE', cls: 'kc-m-text' }, { label: 'twice the speed', value: '4 × the KE', cls: 'kc-v-text' }, { label: '3 times the speed', value: '9 × the KE', cls: 'kc-v-text' }] }),
    task(pg, d) {
      const q = RULE_QS[(d.v || 0) % RULE_QS.length], need = d.need || 1;
      const s = A.title('The rule for kinetic energy')
        + '<p class="task-body">Your data showed it. Mass counts <strong>once</strong>: twice the mass, twice the KE. Speed counts <strong>twice</strong>, because it is squared: twice the speed, 2 × 2 = 4 times the KE.</p>'
        + `<p class="formula-box rule-box">KE = ${PARTS.map(p => `<button type="button" class="btn-part ${d.ok && p.id === 'v2' ? 'on' : ''}" data-part-id="${p.id}" ${d.ok ? 'disabled' : A.wake(d.until)}>${p.label}</button>`).join(' × ')}</p>`
        + (d.ok ? '' : `<p class="task-body"><strong>${q.ask}</strong>${need > 1 ? ` <span class="nowrap">(${d.streak || 0} of ${need} in a row)</span>` : ''}</p>`);
      if (d.ok) return s + A.okNote('v² means v × v. Double v and v × v gets 4 times as big. The ½ never changes: kinetic energy is always half of m × v².') + A.actions(A.nextBtn());
      return s + A.fbHTML() + A.actions();
    },
    bindTask(pg, d) {
      document.querySelectorAll('#taskCard [data-part-id]').forEach(b => b.addEventListener('click', () => {
        if (A.left(d.until)) return;
        const q = RULE_QS[(d.v || 0) % RULE_QS.length], pickd = b.dataset.partId, ok = pickd === q.ans;
        A.recordTry(`${pg.id}_${q.ans}`, ok);
        if (ok) {
          d.streak = (d.streak || 0) + 1;
          if (d.streak >= (d.need || 1)) { d.ok = true; A.ui.fb = null; } else { d.v = (d.v || 0) + 1; A.ui.fb = { retry: true, msg: `✓ Right. ${RULE_WHY[q.ans]} One more.` }; }
        } else {
          A.recordMistake(pickd === 'm' && q.ans === 'v2' ? 'rule_mass' : pickd === 'half' ? 'rule_half' : 'rule_other');
          d.miss = (d.miss || 0) + 1; d.until = A.wait(4 + 2 * d.miss); d.streak = 0; d.need = 2; d.v = (d.v || 0) + 1;
          A.ui.fb = { retry: true, msg: `Not that one. ${RULE_WHY[pickd]} Read the new question.` };
        }
        A.save(); A.render();
      }));
    }
  };
})();
