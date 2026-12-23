// Potential Energy Practice — All 8 interactive page kinds:
//   predict, bar_drag, bar_pick, line_interact, scatter_pick, scatter_plot, shape_pick, problem.
(function () {
  const A = window.PEPApp, { $, esc } = A, PEP = window.PEP, Scene = window.Scene, SG = window.SceneGraphs;

  function deal(pg, d) {
    const old = d.sc ? JSON.stringify(d.sc) : '';
    for (let i = 0; i < 15; i++) {
      d.sc = PEP.GEN[pg.gen]();
      if (JSON.stringify(d.sc) !== old) break;
    }
    d.steps = {};
    d.picked = null;
    d.badChoice = null;
    d.until = 0;
    d.done = false;
    d.bad = null;
    d.badMsg = null;
    d.pts = [];
    d.placed = null;
    d.calcOk = false;
    d.calcStage = false;
    if (d.sc && d.sc.e1 !== undefined) d.barVal = d.sc.e1;
    else if (d.sc && d.sc.e !== undefined) d.barVal = Math.round(d.sc.e / 2);
  }

  // Smooth live bar dragging inside SVG without wiping #dragHandle mid-drag
  function bindSmoothBarDrag(pg, d, yMax) {
    const handle = $('dragHandle');
    if (!handle || d.done) return;
    const svg = handle.ownerSVGElement;
    const yTop = Number(handle.dataset.ymin), yBot = Number(handle.dataset.ymax);
    const step = (d.sc && d.sc.yStep) || 1;
    const clampVal = v => Math.max(0, Math.min(yMax, Math.round(v / step) * step));
    const paint = val => {
      const yPx = yBot - (val / yMax) * (yBot - yTop);
      const rect = $('dragBarRect');
      if (rect) { rect.setAttribute('y', yPx); rect.setAttribute('height', Math.max(4, yBot - yPx)); }
      handle.setAttribute('aria-valuenow', val);
      const pill = handle.querySelector('.gr-handle-pill');
      const grips = handle.querySelectorAll('.gr-handle-grip');
      if (pill) pill.setAttribute('y', yPx - 14);
      if (grips[0]) { grips[0].setAttribute('y1', yPx - 5); grips[0].setAttribute('y2', yPx - 5); }
      if (grips[1]) { grips[1].setAttribute('y1', yPx + 1); grips[1].setAttribute('y2', yPx + 1); }
      const ro = $('barDragReadout');
      if (ro) ro.textContent = `${PEP.fmt(val)} J`;
    };
    let dragging = false;
    handle.addEventListener('pointerdown', e => {
      dragging = true;
      handle.setPointerCapture(e.pointerId);
    });
    handle.addEventListener('pointermove', e => {
      if (!dragging) return;
      const r = svg.getBoundingClientRect();
      const svgY = ((e.clientY - r.top) / r.height) * 420;
      const frac = Math.max(0, Math.min(1, (yBot - svgY) / (yBot - yTop)));
      d.barVal = clampVal(frac * yMax);
      paint(d.barVal);
    });
    const endDrag = () => {
      if (!dragging) return;
      dragging = false;
      A.save(); A.render();
    };
    handle.addEventListener('pointerup', endDrag);
    handle.addEventListener('pointercancel', endDrag);
    handle.addEventListener('keydown', e => {
      if (e.key === 'ArrowUp' || e.key === 'ArrowRight') { e.preventDefault(); d.barVal = clampVal((d.barVal || 0) + step); A.save(); A.render(); }
      if (e.key === 'ArrowDown' || e.key === 'ArrowLeft') { e.preventDefault(); d.barVal = clampVal((d.barVal || 0) - step); A.save(); A.render(); }
    });
  }

  // ---------- 1. Predict + Animate (Part 1 Opener) ----------
  const PREDICT_OPTS = [
    ['same', 'Stays the same: 2 J'],
    ['double', 'Doubles (×2): 4 J'],
    ['quad', 'Quadruples (×4): 8 J']
  ];
  A.kinds.predict = {
    enter(pg, d) { if (d.p === undefined) d.p = d.tested ? 1 : 0; },
    scene(pg, d) { return Scene.predictStretch(d.tested ? 1 : (d.p || 0), !!d.tested); },
    ctl(pg, d) {
      const ready = !!d.pick && !d.tested && !d.anim;
      return `<button type="button" class="btn-step${ready ? ' btn-pulse-ready' : ''}" id="btnTest" ${!d.pick || d.anim ? 'disabled' : ''}>${d.tested ? '↻ Test again' : '▶ Test stretch'}</button>`
        + (ready ? `<span class="cta-nudge" aria-hidden="true">← Click here to test!</span>` : '');
    },
    task(pg, d) {
      const opts = PREDICT_OPTS.map(([id, label]) =>
        `<button type="button" class="opt ${d.pick === id ? 'opt-picked' : ''}" data-pick="${id}">${label}</button>`
      ).join('');
      const after = d.tested
        ? `<div class="feedback fb-ok"><strong>✓ 8 J (×4)!</strong> The F–x triangle grows 2× wide AND 2× tall, fitting <strong>4 equal triangles = 8 J</strong>.</div>`
        : `<p class="task-body">Pick a prediction, then press <strong>▶ Test stretch</strong>.</p>`;
      return A.title('Slingshot stretched 10 cm stores <strong>2 J</strong>. If stretched to <strong>20 cm</strong>, how much PE_s is stored?')
        + `<div class="opts">${opts}</div>${after}`
        + A.actions(d.tested ? A.nextBtn() : '<button type="button" class="btn-primary" disabled>Test stretch first</button>');
    },
    bindStage(pg, d) {
      A.on('btnTest', () => {
        if (!d.pick || d.anim) return;
        d.anim = true; d.p = 0;
        const t0 = performance.now();
        const tick = now => {
          const t = Math.min(1, (now - t0) / 850);
          d.p = t;
          $('stage').innerHTML = window.subSVG(Scene.predictStretch(t, t >= 1));
          if (t < 1) { requestAnimationFrame(tick); return; }
          d.anim = false; d.tested = true; A.save(); A.render();
        };
        requestAnimationFrame(tick);
      });
    },
    bindTask(pg, d) {
      document.querySelectorAll('#taskCard [data-pick]').forEach(b => b.addEventListener('click', () => {
        d.pick = b.dataset.pick; A.state.prediction = d.pick; A.save(); A.render();
      }));
    }
  };

  // ---------- 2. Interactive Column Drag (bar_drag) ----------
  function barConfig(sc) {
    if (sc.gen === 'e_bar_g') {
      return {
        title: `Height doubled (${PEP.fmt(sc.h1)} m → ${PEP.fmt(sc.h2)} m, ${PEP.fmt(sc.m)} kg)`,
        labelA: `h = ${PEP.fmt(sc.h1)} m`, labelB: `h = ${PEP.fmt(sc.h2)} m`,
        valA: sc.e1, target: sc.e2, cls: 'gr-bar-g',
        ask: 'Drag Bar B to show PE_g at 2× height.',
        hint: 'PE_g = m × g × h (linear): 2× height = 2× PE_g.',
        okMsg: `2× height doubles gravitational energy: ${PEP.fmt(sc.e1)} × 2 = ${PEP.fmt(sc.e2)} J.`
      };
    }
    if (sc.gen === 'e_bar_s' || sc.gen === 's_bar_scale') {
      const mult = sc.mult || 2;
      return {
        title: `Stretch ×${mult} (${PEP.fmt(sc.x1)} m → ${PEP.fmt(sc.x2)} m)`,
        labelA: `x = ${PEP.fmt(sc.x1)} m`, labelB: `x = ${PEP.fmt(sc.x2)} m`,
        valA: sc.e1, target: sc.e2, cls: 'gr-bar-s',
        ask: `Drag Bar B to show PE_s at ${mult}× stretch.`,
        hint: `PE_s uses x²: ${mult}² = ${mult * mult}× energy (${PEP.fmt(sc.e1)} × ${mult * mult}).`,
        okMsg: `${mult}× stretch gives ${mult * mult}× energy: ${PEP.fmt(sc.e1)} × ${mult * mult} = ${PEP.fmt(sc.e2)} J.`
      };
    }
    return {
      title: 'Pop-Up Toy Energy Transfer',
      labelA: 'Bottom PE_s', labelB: 'Top PE_g',
      valA: sc.e, target: sc.e, cls: 'gr-bar-g', clsA: 'gr-bar-s',
      ask: 'Drag the PE_g bar to match the launch PE_s.',
      hint: 'All stored elastic energy turns into gravitational energy at the top.',
      okMsg: `Energy conserved: PE_g at the top equals starting PE_s (${PEP.fmt(sc.e)} J).`
    };
  }

  A.kinds.bar_drag = {
    enter(pg, d) {
      if (!d.sc) deal(pg, d);
      if (d.barVal === undefined) d.barVal = d.sc.e1 !== undefined ? d.sc.e1 : Math.round(d.sc.e / 2);
    },
    scene(pg, d) {
      const cfg = barConfig(d.sc);
      return SG.barDragSVG({
        title: cfg.title, yMax: d.sc.yMax, yStep: d.sc.yStep,
        valA: cfg.valA, labelA: cfg.labelA, labelB: cfg.labelB,
        userVal: d.barVal, targetVal: cfg.target, solved: d.done,
        cls: cfg.cls, clsA: cfg.clsA
      });
    },
    ctl(pg, d) {
      if (d.done) return '';
      return `<span class="ctl-note">Drag the handle on Bar B (or tap − / +)</span>`;
    },
    bindStage(pg, d) { bindSmoothBarDrag(pg, d, d.sc.yMax); },
    task(pg, d) {
      const cfg = barConfig(d.sc);
      const step = d.sc.yStep || 1;
      const nudges = d.done ? '' : `<div class="nudge-row">
        <button type="button" class="btn-secondary" id="btnBarDown" aria-label="Decrease bar">− ${PEP.fmt(step)} J</button>
        <span class="graph-readout">Bar B: <strong id="barDragReadout">${PEP.fmt(d.barVal)} J</strong></span>
        <button type="button" class="btn-secondary" id="btnBarUp" aria-label="Increase bar">+ ${PEP.fmt(step)} J</button>
      </div>`;
      const btn = d.done ? A.nextBtn() : d.badChoice ? A.btn('btnNew', 'Try new numbers ▶', 'btn-primary', d.until) : '<button type="button" class="btn-primary" id="btnCheckBar">Check graph</button>';
      return A.title(cfg.ask) + nudges + (d.done ? A.okNote(cfg.okMsg) : A.fbHTML()) + A.actions(btn) + (d.done ? '' : A.hintsHTML([cfg.hint]));
    },
    bindTask(pg, d) {
      const cfg = barConfig(d.sc);
      const step = d.sc.yStep || 1;
      A.on('btnBarDown', () => { d.barVal = Math.max(0, d.barVal - step); A.ui.fb = null; A.save(); A.render(); });
      A.on('btnBarUp', () => { d.barVal = Math.min(d.sc.yMax, d.barVal + step); A.ui.fb = null; A.save(); A.render(); });
      A.on('btnCheckBar', () => {
        const ok = PEP.near(d.barVal, cfg.target, 0.02, 0.5);
        A.recordTry(pg.id, ok);
        if (ok) { d.done = true; A.ui.fb = null; A.save(); A.render(); return; }
        A.recordMistake(`${pg.id}_bar`);
        A.ui.fb = { bad: true, msg: `${cfg.hint} (Your bar was at ${PEP.fmt(d.barVal)} J; target is ${PEP.fmt(cfg.target)} J.)` };
        A.save(); A.renderTask();
      });
    }
  };

  // ---------- 3. Interactive Column Pick (bar_pick: g_bar_compare, m_bar_both) ----------
  A.kinds.bar_pick = {
    enter(pg, d) { if (!d.sc) deal(pg, d); if (!d.needStreak) d.needStreak = 1; if (!d.streak) d.streak = 0; },
    scene(pg, d) {
      const sc = d.sc;
      if (sc.gen === 'm_bar_both') {
        return SG.barPickSVG({
          title: `Stage: ${sc.targetTitle}`, cols: sc.cols,
          picked: d.picked, done: d.done, badChoice: d.badChoice, dual: true, yMax: 100, yStep: 20
        });
      }
      return SG.barPickSVG({
        title: 'Compare Stored PE_g', cols: sc.cols,
        picked: d.picked, done: d.done, badChoice: d.badChoice, dual: false, yMax: 250, yStep: 50
      });
    },
    bindStage(pg, d) {
      if (d.done || d.badChoice) return;
      document.querySelectorAll('#stage [data-pick-col]').forEach(g => {
        const choose = () => { d.picked = g.dataset.pickCol; A.ui.fb = null; A.save(); A.render(); };
        g.addEventListener('click', choose);
        g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); choose(); } });
      });
    },
    task(pg, d) {
      const sc = d.sc;
      const ask = sc.gen === 'm_bar_both'
        ? `Pogo stick stage: <strong>${sc.targetTitle}</strong>. Tap matching columns.`
        : 'Tap the column storing the <strong>most PE_g</strong>.';
      const readout = d.picked ? `<div class="graph-readout">Selected: <strong>Column ${d.picked}</strong></div>` : '<div class="graph-readout">Tap A, B, C, or D on the chart.</div>';
      const streak = d.needStreak > 1 && !d.done ? `<p class="launch-tag">Confirmation: ${d.streak} of ${d.needStreak} right</p>` : '';
      const btn = d.done ? A.nextBtn() : d.badChoice ? A.btn('btnRetry', 'Try new numbers ▶', 'btn-primary', d.until) : '<button type="button" class="btn-primary" id="btnCheckPick">Check column</button>';
      const hints = sc.gen === 'm_bar_both' ? ['Height → PE_g (blue); spring squeeze → PE_s (purple).'] : ['Multiply m × 10 × h or look for the tallest bar.'];
      return streak + A.title(ask) + readout + (d.done ? A.okNote(d.okMsg || '') : A.fbHTML()) + A.actions(btn) + (d.done || d.badChoice ? '' : A.hintsHTML(hints));
    },
    bindTask(pg, d) {
      const sc = d.sc;
      A.on('btnCheckPick', () => {
        if (!d.picked) { A.ui.fb = { retry: true, msg: 'Tap a column (A, B, C, or D) on the chart first.' }; return A.renderTask(); }
        const ok = d.picked === sc.answer;
        A.recordTry(pg.id, ok);
        if (ok) {
          d.streak = (d.streak || 0) + 1;
          d.okMsg = sc.gen === 'm_bar_both' ? `Column ${sc.answer} matches "${sc.targetTitle}".` : `Column ${sc.answer} stores ${PEP.fmt(sc.targetPE)} J.`;
          if (d.streak >= (d.needStreak || 1)) { d.done = true; A.ui.fb = null; A.save(); A.render(); }
          else { deal(pg, d); A.ui.fb = { ok: true, msg: 'Right! Do one more new chart to lock it in.' }; A.save(); A.render(); }
          return;
        }
        A.recordMistake(`${pg.id}_pick`);
        d.needStreak = 2; d.streak = 0; d.badChoice = d.picked; d.until = A.wait(5);
        A.ui.fb = { bad: true, msg: `Column ${sc.answer} is the match.` };
        A.save(); A.render();
      });
      A.on('btnRetry', () => { if (!A.left(d.until)) { deal(pg, d); A.ui.fb = null; A.save(); A.render(); } });
    }
  };

  // ---------- 4. Interactive Line / Curve / Triangle / Compare (line_interact) ----------
  function lineGraphCfg(pg, d) {
    const sc = d.sc;
    if (sc.gen === 'g_line_read') {
      const pts = [0, 1, 2, 3, 4, 5].map(x => ({ x, y: sc.slope * x }));
      return {
        mode: 'read', calc: false, sym: 'PE_g', unit: 'J', targetAns: sc.targetPE,
        ask: `Click <strong>h = ${PEP.fmt(sc.targetH)} m</strong> on the line, then read PE_g.`,
        graph: { title: 'PE_g vs. Height h', xTitle: 'Height h (m)', yTitle: 'PE_g (J)', xMax: 5, xStep: 1, yMax: sc.slope * 5, yStep: sc.slope, points: pts, mode: 'read' },
        checkPt: ptsArr => ptsArr.length === 1 && PEP.near(ptsArr[0].x, sc.targetH, 0.01, 0.01),
        ptErr: `Click the dot at h = ${PEP.fmt(sc.targetH)} m first.`,
        hints: [`Tap h = ${PEP.fmt(sc.targetH)} m on the line, then follow the dashed guide left to the vertical axis.`],
        formula: 'Read up from h to line, then left to PE_g',
        right: `PE_g = ${PEP.fmt(sc.targetPE)} J`
      };
    }
    if (sc.gen === 's_curve_read') {
      const xs = [0, 0.1, 0.2, 0.3, 0.4, 0.5];
      const pts = xs.map(x => ({ x, y: Math.round(0.5 * sc.k * x * x * 100) / 100 }));
      return {
        mode: 'curve_read', calc: false, sym: 'PE_s', unit: 'J', targetAns: sc.targetPE,
        ask: `Click <strong>x = ${PEP.fmt(sc.targetX)} m</strong> on the curve, then read PE_s.`,
        graph: { title: 'Elastic PE_s vs. Stretch x', xTitle: 'Stretch x (m)', yTitle: 'PE_s (J)', xMax: sc.xMax, xStep: sc.xStep, yMax: sc.yMax, yStep: sc.yStep, points: pts, mode: 'curve_read', lineCls: 'fl-fit-s', dotCls: 'gr-dot-s' },
        checkPt: ptsArr => ptsArr.length === 1 && PEP.near(ptsArr[0].x, sc.targetX, 0.01, 0.001),
        ptErr: `Click the dot on the curve at x = ${PEP.fmt(sc.targetX)} m first.`,
        hints: [`Tap x = ${PEP.fmt(sc.targetX)} m on the purple curve and read PE_s on the left axis.`],
        formula: 'Note the curve rises faster as x grows',
        right: `PE_s = ${PEP.fmt(sc.targetPE)} J`
      };
    }
    if (sc.gen === 's_curve_compare') {
      const xs = [0, 0.1, 0.2, 0.3, 0.4];
      const curves = [
        { id: 'A', label: 'Spring A', cls: 'fl-fit-g', dotCls: 'gr-dot-g', labelCls: 'hl-g-text', pts: xs.map(x => ({ x, y: Math.round(0.5 * sc.kA * x * x * 100) / 100 })) },
        { id: 'B', label: 'Spring B', cls: 'fl-fit-s', dotCls: 'gr-dot-s', labelCls: 'hl-s-text', pts: xs.map(x => ({ x, y: Math.round(0.5 * sc.kB * x * x * 100) / 100 })) }
      ];
      return {
        mode: 'curve_compare', calc: false, sym: 'PE_s', unit: 'J', targetAns: sc.stiffPE,
        ask: `Click the <strong>stiffer curve</strong> at <strong>x = ${PEP.fmt(sc.targetX)} m</strong>, then read PE_s.`,
        graph: { title: 'Compare Two Springs (PE_s vs. x)', xTitle: 'Stretch x (m)', yTitle: 'PE_s (J)', xMax: sc.xMax, xStep: sc.xStep, yMax: sc.yMax, yStep: sc.yStep, curves },
        checkPt: ptsArr => ptsArr.length === 1 && ptsArr[0].curve === sc.stiffCurve && PEP.near(ptsArr[0].x, sc.targetX, 0.01, 0.001),
        ptErr: `Pick Spring ${sc.stiffCurve} (the higher/steeper curve) at x = ${PEP.fmt(sc.targetX)} m.`,
        hints: [`The steeper, higher curve stores more energy at x = ${PEP.fmt(sc.targetX)} m.`],
        formula: 'Higher curve = larger k = more PE_s',
        right: `Spring ${sc.stiffCurve} stores ${PEP.fmt(sc.stiffPE)} J`
      };
    }
    if (sc.gen === 's_fx_area') {
      const xs = [0, 0.1, 0.2, 0.3, 0.4, 0.5];
      const pts = xs.map(x => ({ x, y: Math.round(sc.k * x * 100) / 100 }));
      return {
        mode: 'fx_area', calc: true, sym: 'PE_s', unit: 'J', targetAns: sc.pe,
        ask: `Click <strong>x = ${PEP.fmt(sc.targetX)} m</strong> to shade triangle, then find PE_s.`,
        graph: { title: 'Force vs. Stretch (F vs. x)', xTitle: 'Stretch x (m)', yTitle: 'Force F (N)', xMax: sc.xMax, xStep: sc.xStep, yMax: sc.fMax, yStep: sc.fStep, points: pts, mode: 'fx_area', lineCls: 'fl-fit-s', dotCls: 'gr-dot-s' },
        checkPt: ptsArr => ptsArr.length === 1 && PEP.near(ptsArr[0].x, sc.targetX, 0.01, 0.001),
        ptErr: `Click x = ${PEP.fmt(sc.targetX)} m on the line to shade the triangle first.`,
        hints: [`Shaded triangle area = 0.5 × ${PEP.fmt(sc.targetX)} × ${PEP.fmt(sc.fAtTarget)}.`],
        formula: 'PE_s = 0.5 × x × F (triangle area)',
        needs: { half: true, nums: [sc.targetX, sc.fAtTarget] },
        right: `PE_s = 0.5 × ${PEP.fmt(sc.targetX)} m × ${PEP.fmt(sc.fAtTarget)} N = ${PEP.fmt(sc.pe)} J`
      };
    }
    if (sc.gen === 'm_linearize_h') {
      const pts = sc.pts.map(p => ({ x: p.x2, y: p.pe }));
      return {
        mode: 'slope', calc: true, sym: 'k', unit: 'N/m', targetAns: sc.k,
        ask: 'Click 2 points on the PE_s vs. x² line, then solve k.',
        graph: { title: 'Linearized Elastic Energy (PE_s vs. x²)', xTitle: 'x² (m²)', yTitle: 'PE_s (J)', xMax: sc.x2Max, xStep: 0.05, yMax: sc.yMax, yStep: sc.yStep, points: pts, mode: 'slope', lineCls: 'fl-fit-s', dotCls: 'gr-dot-s' },
        checkPt: ptsArr => ptsArr.length === 2 && ptsArr[0].x !== ptsArr[1].x,
        ptErr: 'Click 2 points on the line to draw the slope triangle first.',
        hints: ['Slope = Rise ÷ Run = 0.5 × k → multiply slope by 2 to get k.'],
        formula: 'k = 2 × (ΔPE_s ÷ Δx²)',
        needs: { twice: true },
        right: `Slope = ${PEP.fmt(sc.slope)} N/m, k = 2 × ${PEP.fmt(sc.slope)} = ${PEP.fmt(sc.k)} N/m`
      };
    }
    if (sc.gen === 'g_line_planet') {
      const pts = [0, 1, 2, 3, 4, 5].map(x => ({ x, y: sc.slope * x }));
      return {
        mode: 'slope', calc: true, sym: 'g', unit: 'm/s²', targetAns: sc.g,
        ask: `Click 2 points, then solve mystery gravity g (m = ${PEP.fmt(sc.m)} kg).`,
        graph: { title: `Mystery World PE_g vs. h (m = ${PEP.fmt(sc.m)} kg)`, xTitle: 'Height h (m)', yTitle: 'PE_g (J)', xMax: 5, xStep: 1, yMax: sc.yMax, yStep: sc.yStep, points: pts, mode: 'slope' },
        checkPt: ptsArr => ptsArr.length === 2 && ptsArr[0].x !== ptsArr[1].x,
        ptErr: 'Click 2 different points on the line first.',
        hints: [`Find slope = Rise ÷ Run, then divide by mass (${PEP.fmt(sc.m)} kg).`],
        formula: `g = (ΔPE_g ÷ Δh) ÷ ${PEP.fmt(sc.m)} kg`,
        needs: { nums: [sc.m] },
        right: `${sc.world}: g = ${PEP.fmt(sc.slope)} ÷ ${PEP.fmt(sc.m)} = ${PEP.fmt(sc.g)} m/s²`
      };
    }
    // g_line_slope (CP)
    const pts = [0, 1, 2, 3, 4, 5].map(x => ({ x, y: sc.slope * x }));
    return {
      mode: 'slope', calc: true, sym: 'm', unit: 'kg', targetAns: sc.m,
      ask: 'Click 2 points on the line, then find mass m.',
      graph: { title: 'PE_g vs. Height h (g = 10 m/s²)', xTitle: 'Height h (m)', yTitle: 'PE_g (J)', xMax: 5, xStep: 1, yMax: sc.slope * 5, yStep: sc.slope, points: pts, mode: 'slope' },
      checkPt: ptsArr => ptsArr.length === 2 && ptsArr[0].x !== ptsArr[1].x,
      ptErr: 'Click 2 different points on the line first.',
      hints: ['Find slope = Rise ÷ Run, then divide slope by g = 10 m/s².'],
      formula: 'm = (ΔPE_g ÷ Δh) ÷ 10',
      needs: { nums: [10] },
      right: `Slope = ${PEP.fmt(sc.slope)} J/m, m = ${PEP.fmt(sc.slope)} ÷ 10 = ${PEP.fmt(sc.m)} kg`
    };
  }

  A.kinds.line_interact = {
    enter(pg, d) {
      if (!d.sc) deal(pg, d);
      if (d.bad && !d.done) A.ui.fb = { bad: true, msg: d.bad };
    },
    scene(pg, d) {
      const cfg = lineGraphCfg(pg, d);
      return SG.lineGraphSVG({ ...cfg.graph, clickedPts: d.pts || [] });
    },
    ctl(pg, d) {
      const cfg = lineGraphCfg(pg, d);
      return `<span class="ctl-note">${cfg.mode === 'slope' ? 'Click 2 points on the line to show Rise &amp; Run' : 'Click a point on the graph'}</span>`
        + ((d.pts || []).length && !d.done ? '<button type="button" class="btn-secondary" id="btnResetPts">Clear points</button>' : '');
    },
    bindStage(pg, d) {
      A.on('btnResetPts', () => { d.pts = []; A.save(); A.render(); });
      if (d.done || d.bad) return;
      const cfg = lineGraphCfg(pg, d);
      document.querySelectorAll('#stage [data-graph-pt]').forEach(el => {
        const tap = () => {
          const pt = { x: Number(el.dataset.gx), y: Number(el.dataset.gy), curve: el.dataset.curve || null };
          if (cfg.mode === 'slope') {
            const list = (d.pts || []).slice();
            if (list.some(p => p.x === pt.x)) d.pts = list.filter(p => p.x !== pt.x);
            else if (list.length >= 2) d.pts = [list[1], pt];
            else d.pts = [...list, pt];
          } else {
            d.pts = [pt];
          }
          A.ui.fb = null; A.save(); A.render();
        };
        el.addEventListener('click', tap);
        el.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tap(); } });
      });
    },
    task(pg, d) {
      const cfg = lineGraphCfg(pg, d);
      const pts = d.pts || [];
      const readout = pts.length === 0
        ? '<div class="graph-readout">No point selected yet.</div>'
        : pts.length === 1
          ? `<div class="graph-readout">Selected: <strong>(${PEP.fmt(pts[0].x)}, ${PEP.fmt(pts[0].y)})</strong></div>`
          : `<div class="graph-readout">Rise = <strong>${PEP.fmt(Math.abs(pts[1].y - pts[0].y))}</strong> · Run = <strong>${PEP.fmt(Math.abs(pts[1].x - pts[0].x))}</strong></div>`;
      const q = { id: pg.id, sym: cfg.sym, unit: cfg.unit, ans: cfg.targetAns, calc: cfg.calc, ask: cfg.ask, formula: cfg.formula, needs: cfg.needs, right: cfg.right, hints: cfg.hints };
      const s = { ok: d.done, val: d.val, msg: PEP.stack([cfg.right]), bad: d.bad, until: d.until };
      return A.title(cfg.ask) + readout
        + `<p class="formula-box"><span class="formula">${cfg.formula}</span></p>`
        + A.answerBox(q, d.done || !!d.bad, d.done ? PEP.fmt(d.val) : A.ui.draft)
        + (d.done ? A.okNote(s.msg) : d.bad ? A.note('fb-bad', `<strong>✗ Not yet.</strong> ${d.bad}`) : A.fbHTML())
        + A.actions(d.done ? A.nextBtn() : d.bad ? A.btn('btnRetryLine', 'Try new numbers ▶', 'btn-primary', d.until) : '<button type="button" class="btn-primary" id="btnCheckLine">Check</button>')
        + (d.done || d.bad ? '' : A.hintsHTML(cfg.hints));
    },
    bindTask(pg, d) {
      const cfg = lineGraphCfg(pg, d);
      A.on('btnCheckLine', () => {
        if (!cfg.checkPt(d.pts || [])) {
          A.ui.fb = { retry: true, msg: cfg.ptErr };
          return A.renderTask();
        }
        const v = PEP.parseNum(A.ui.draft);
        if (v === null) {
          A.ui.fb = { retry: true, msg: cfg.calc && window.Desmos ? 'Use the calculator, then press "Use calculator answer".' : 'Type your value first.' };
          return A.renderTask();
        }
        const ok = PEP.near(v, cfg.targetAns);
        A.recordTry(pg.id, ok);
        if (ok) {
          d.done = true; d.val = v; d.bad = null; A.ui.fb = null; A.ui.draft = ''; A.ui.work = null;
          if (A.clearCalc) A.clearCalc();
          A.save(); A.render();
          return;
        }
        A.recordMistake(`${pg.id}_line`);
        d.bad = `Check the graph values.${PEP.stack([cfg.right])}`;
        d.until = A.wait(8);
        A.ui.draft = ''; A.ui.work = null;
        if (A.clearCalc) A.clearCalc();
        A.save(); A.render();
      });
      A.on('btnRetryLine', () => { if (!A.left(d.until)) { deal(pg, d); A.ui.fb = null; A.ui.draft = ''; A.ui.work = null; A.save(); A.render(); } });
    },
    calc(pg, d) {
      const cfg = lineGraphCfg(pg, d);
      return !d.done && !d.bad && cfg.calc ? { sym: cfg.sym, needs: cfg.needs } : null;
    }
  };

  // ---------- 5. Interactive Scatterplot Dot Pick (scatter_pick) ----------
  A.kinds.scatter_pick = {
    enter(pg, d) {
      if (!d.sc) deal(pg, d);
      if (!d.needStreak) d.needStreak = 1;
      if (!d.streak) d.streak = 0;
    },
    scene(pg, d) {
      const sc = d.sc;
      if (sc.gen === 'm_scatter_stiff') {
        return SG.scatterSVG({
          title: 'Stiffness Scatterplot (Force vs. Stretch)',
          xTitle: 'Stretch x (m)', yTitle: 'Force F (N)',
          xMax: sc.xMax, xStep: sc.xStep, yMax: sc.fMax, yStep: sc.fStep,
          pickedLabel: d.picked, badLabel: d.badChoice, done: d.done,
          dots: sc.dots.map(pt => ({ x: pt.x, y: pt.f, label: pt.label, clickable: true, line: true }))
        });
      }
      return SG.scatterSVG({
        title: 'Elastic Energy Scatterplot (PE_s vs. x)',
        xTitle: 'Stretch x (m)', yTitle: 'PE_s (J)',
        xMax: sc.xMax, xStep: sc.xStep, yMax: sc.yMax, yStep: sc.yStep,
        pickedLabel: d.picked, badLabel: d.badChoice, done: d.done,
        dots: sc.dots.map(pt => ({ x: pt.x, y: pt.pe, label: pt.label, clickable: true }))
      });
    },
    bindStage(pg, d) {
      if (d.done || d.calcStage || d.badChoice) return;
      document.querySelectorAll('#stage [data-pick-dot]').forEach(el => {
        const tap = () => { d.picked = el.dataset.pickDot; A.ui.fb = null; A.save(); A.render(); };
        el.addEventListener('click', tap);
        el.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tap(); } });
      });
    },
    task(pg, d) {
      const sc = d.sc;
      if (d.calcStage) {
        const dot = sc.dots.find(x => x.label === sc.answer);
        const q = {
          id: 'k', sym: 'k', unit: 'N/m', ans: dot.k, calc: true,
          ask: `Now compute stiffness k for Spring ${dot.label} (${PEP.fmt(dot.x)} m, ${PEP.fmt(dot.pe)} J).`,
          formula: 'k = (2 × PE_s) ÷ x²',
          needs: { twice: true, nums: [dot.pe], sq: dot.x },
          right: `k = (2 × ${PEP.fmt(dot.pe)} J) ÷ (${PEP.fmt(dot.x)} m)² = ${PEP.fmt(dot.k)} N/m`,
          hints: [`(2 × ${PEP.fmt(dot.pe)}) ÷ (${PEP.fmt(dot.x)}^2)`]
        };
        const s = { ok: d.done, val: dot.k, msg: PEP.stack([q.right]), bad: d.bad, until: d.until };
        return `<p class="launch-tag">Step 2 of 2</p><div class="prev-steps"><span class="prev-chip">✓ Spring ${dot.label}</span></div>` + A.qHTML(q, s);
      }
      const ask = sc.gen === 'm_scatter_stiff' ? 'Tap the <strong>stiffest</strong> spring dot (largest F ÷ x).' : 'Tap the dot with the <strong>largest stiffness k</strong>.';
      const dotObj = sc.dots.find(x => x.label === d.picked);
      const readout = dotObj
        ? `<div class="graph-readout">Selected: <strong>Spring ${dotObj.label}</strong> (${PEP.fmt(dotObj.x)} m, ${PEP.fmt(dotObj.f ?? dotObj.pe)} ${dotObj.f !== undefined ? 'N' : 'J'})</div>`
        : '<div class="graph-readout">Tap A, B, C, or D on the scatterplot.</div>';
      const streak = d.needStreak > 1 && !d.done ? `<p class="launch-tag">Confirmation: ${d.streak} of ${d.needStreak} right</p>` : '';
      const btn = d.done ? A.nextBtn() : d.badChoice ? A.btn('btnRetryDot', 'Try new numbers ▶', 'btn-primary', d.until) : '<button type="button" class="btn-primary" id="btnCheckDot">Check dot</button>';
      const hints = sc.gen === 'm_scatter_stiff'
        ? ['Compare steepness from (0, 0): biggest Force for small stretch x.']
        : ['Check k = (2 × PE_s) ÷ x² — largest energy at small x wins!'];
      return streak + A.title(ask) + readout + (d.done ? A.okNote(d.okMsg || '') : A.fbHTML()) + A.actions(btn) + (d.done || d.badChoice ? '' : A.hintsHTML(hints));
    },
    bindTask(pg, d) {
      const sc = d.sc;
      if (d.calcStage) {
        const dot = sc.dots.find(x => x.label === sc.answer);
        const q = {
          id: 'k', sym: 'k', unit: 'N/m', ans: dot.k, calc: true,
          formula: 'k = (2 × PE_s) ÷ x²', needs: { twice: true, nums: [dot.pe], sq: dot.x },
          right: `k = (2 × ${PEP.fmt(dot.pe)} J) ÷ (${PEP.fmt(dot.x)} m)² = ${PEP.fmt(dot.k)} N/m`
        };
        const s = { ok: d.done, bad: d.bad, until: d.until };
        A.on('btnCheck', () => {
          const r = PEP.grade(q, A.ui.draft);
          if (r.mistake === 'blank') { A.ui.fb = { retry: true, msg: r.msg }; return A.renderTask(); }
          A.recordTry(`${pg.id}_k`, r.ok);
          if (r.ok) { d.done = true; d.bad = null; A.ui.fb = null; A.ui.draft = ''; if (A.clearCalc) A.clearCalc(); A.save(); A.render(); return; }
          A.recordMistake(`${pg.id}_k`);
          d.bad = r.msg; d.until = A.wait(8); A.ui.draft = ''; if (A.clearCalc) A.clearCalc(); A.save(); A.render();
        });
        A.on('btnNew', () => { if (!A.left(d.until)) { d.calcStage = false; deal(pg, d); A.ui.fb = null; A.save(); A.render(); } });
        return;
      }
      A.on('btnCheckDot', () => {
        if (!d.picked) { A.ui.fb = { retry: true, msg: 'Tap a dot first.' }; return A.renderTask(); }
        const ok = d.picked === sc.answer;
        A.recordTry(pg.id, ok);
        if (ok) {
          d.streak = (d.streak || 0) + 1;
          d.okMsg = `Spring ${sc.answer} has k = ${PEP.fmt(sc.maxK || sc.k)} N/m.`;
          if (sc.gen === 'm_scatter_k') { d.calcStage = true; A.ui.fb = null; A.save(); A.render(); return; }
          if (d.streak >= (d.needStreak || 1)) { d.done = true; A.ui.fb = null; A.save(); A.render(); }
          else { deal(pg, d); A.ui.fb = { ok: true, msg: 'Right! Do one more new scatterplot.' }; A.save(); A.render(); }
          return;
        }
        A.recordMistake(`${pg.id}_dot`);
        d.needStreak = 2; d.streak = 0; d.badChoice = d.picked; d.until = A.wait(5);
        A.ui.fb = { bad: true, msg: `Spring ${sc.answer} has the highest stiffness.` };
        A.save(); A.render();
      });
      A.on('btnRetryDot', () => { if (!A.left(d.until)) { deal(pg, d); A.ui.fb = null; A.save(); A.render(); } });
    },
    calc(pg, d) {
      if (!d.calcStage || d.done || d.bad) return null;
      const dot = d.sc.dots.find(x => x.label === d.sc.answer);
      return { sym: 'k', needs: { twice: true, nums: [dot.pe], sq: dot.x } };
    }
  };

  // ---------- 6. Interactive Compute + Plot Dot on Grid (scatter_plot) ----------
  A.kinds.scatter_plot = {
    enter(pg, d) { if (!d.sc) deal(pg, d); },
    scene(pg, d) {
      const sc = d.sc;
      if (sc.gen === 'g_scatter_plot') {
        return SG.scatterSVG({
          title: `PE_g vs. Mass (all at h = ${PEP.fmt(sc.h)} m, g = 10 m/s²)`,
          xTitle: 'Mass m (kg)', yTitle: 'PE_g (J)',
          xMax: sc.mMax, xStep: sc.mStep, yMax: sc.yMax, yStep: sc.yStep,
          dots: sc.pts.map(p => ({ x: p.m, y: p.pe, cls: 'gr-dot-g' })),
          plotMode: true, placedPt: d.placed, targetX: sc.m5, targetY: sc.pe5, done: d.done
        });
      }
      return SG.scatterSVG({
        title: `Plot Missing Dot on Curve (k = ${PEP.fmt(sc.k)} N/m)`,
        xTitle: 'Stretch x (m)', yTitle: 'PE_s (J)',
        xMax: sc.xMax, xStep: sc.xStep, yMax: sc.yMax, yStep: sc.yStep,
        dots: sc.pts.map(p => ({ x: p.x, y: p.pe, cls: 'gr-dot-s' })),
        plotMode: true, placedPt: d.placed, targetX: sc.targetX, targetY: sc.targetPE, done: d.done
      });
    },
    bindStage(pg, d) {
      if (!d.calcOk || d.done) return;
      document.querySelectorAll('#stage [data-plot-x]').forEach(el => {
        const tap = () => {
          d.placed = { x: Number(el.dataset.plotX), y: Number(el.dataset.plotY) };
          A.ui.fb = null; A.save(); A.render();
        };
        el.addEventListener('click', tap);
        el.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tap(); } });
      });
    },
    task(pg, d) {
      const sc = d.sc;
      const isG = sc.gen === 'g_scatter_plot';
      const q = isG
        ? {
            id: 'pe5', sym: 'PE_g', unit: 'J', ans: sc.pe5, calc: true,
            ask: `Step 1 of 2: Compute PE_g for a <strong>${PEP.fmt(sc.m5)} kg</strong> crate.`,
            formula: 'PE_g = m × g × h', needs: { nums: [sc.m5, 10, sc.h] },
            right: `PE_g = ${PEP.fmt(sc.m5)} kg × 10 m/s² × ${PEP.fmt(sc.h)} m = ${PEP.fmt(sc.pe5)} J`,
            hints: [`Multiply ${PEP.fmt(sc.m5)} × 10 × ${PEP.fmt(sc.h)}.`]
          }
        : {
            id: 'pe4', sym: 'PE_s', unit: 'J', ans: sc.targetPE, calc: true,
            ask: `Step 1 of 2: Compute PE_s at <strong>x = ${PEP.fmt(sc.targetX)} m</strong>.`,
            formula: 'PE_s = 0.5 × k × x²', needs: { half: true, nums: [sc.k], sq: sc.targetX },
            right: `PE_s = 0.5 × ${PEP.fmt(sc.k)} × (${PEP.fmt(sc.targetX)})² = ${PEP.fmt(sc.targetPE)} J`,
            hints: [`0.5 × ${PEP.fmt(sc.k)} × ${PEP.fmt(sc.targetX)}^2.`]
          };

      if (!d.calcOk) {
        const s = { ok: false, bad: d.bad, until: d.until };
        return `<p class="launch-tag">Step 1 of 2</p>` + A.qHTML(q, s);
      }
      const targetX = isG ? sc.m5 : sc.targetX;
      const targetY = isG ? sc.pe5 : sc.targetPE;
      const readout = d.placed
        ? `<div class="graph-readout">Placed dot: <strong>(${PEP.fmt(d.placed.x)}, ${PEP.fmt(d.placed.y)})</strong></div>`
        : '<div class="graph-readout">Click on the graph grid to place your dot.</div>';
      const btn = d.done ? A.nextBtn() : '<button type="button" class="btn-primary" id="btnCheckPlot">Check plotted dot</button>';
      return `<p class="launch-tag">Step 2 of 2</p><div class="prev-steps"><span class="prev-chip">✓ (${PEP.fmt(targetX)}, ${PEP.fmt(targetY)})</span></div>`
        + A.title(`Click grid at <strong>(${PEP.fmt(targetX)}, ${PEP.fmt(targetY)})</strong> to plot the dot.`)
        + readout
        + (d.done ? A.okNote(`Plotted at (${PEP.fmt(targetX)}, ${PEP.fmt(targetY)}).`) : A.fbHTML())
        + A.actions(btn);
    },
    bindTask(pg, d) {
      const sc = d.sc;
      const isG = sc.gen === 'g_scatter_plot';
      const targetX = isG ? sc.m5 : sc.targetX;
      const targetY = isG ? sc.pe5 : sc.targetPE;
      if (!d.calcOk) {
        const q = isG
          ? { sym: 'PE_g', unit: 'J', ans: sc.pe5, calc: true, needs: { nums: [sc.m5, 10, sc.h] }, right: `PE_g = ${PEP.fmt(sc.pe5)} J` }
          : { sym: 'PE_s', unit: 'J', ans: sc.targetPE, calc: true, needs: { half: true, nums: [sc.k], sq: sc.targetX }, right: `PE_s = ${PEP.fmt(sc.targetPE)} J` };
        A.on('btnCheck', () => {
          const r = PEP.grade(q, A.ui.draft);
          if (r.mistake === 'blank') { A.ui.fb = { retry: true, msg: r.msg }; return A.renderTask(); }
          A.recordTry(`${pg.id}_calc`, r.ok);
          if (r.ok) { d.calcOk = true; d.bad = null; A.ui.fb = null; A.ui.draft = ''; if (A.clearCalc) A.clearCalc(); A.save(); A.render(); return; }
          A.recordMistake(`${pg.id}_calc`);
          d.bad = r.msg; d.until = A.wait(8); A.ui.draft = ''; if (A.clearCalc) A.clearCalc(); A.save(); A.render();
        });
        A.on('btnNew', () => { if (!A.left(d.until)) { deal(pg, d); A.ui.fb = null; A.save(); A.render(); } });
        return;
      }
      A.on('btnCheckPlot', () => {
        if (!d.placed) { A.ui.fb = { retry: true, msg: 'Click the grid to place your dot first.' }; return A.renderTask(); }
        const ok = PEP.near(d.placed.x, targetX, 0.01, 0.01) && PEP.near(d.placed.y, targetY, 0.03, 0.25);
        A.recordTry(`${pg.id}_plot`, ok);
        if (ok) { d.done = true; A.ui.fb = null; A.save(); A.render(); return; }
        A.recordMistake(`${pg.id}_plot`);
        A.ui.fb = { retry: true, msg: `Not quite. Find ${PEP.fmt(targetX)} on the bottom axis and ${PEP.fmt(targetY)} on the side axis.` };
        A.save(); A.renderTask();
      });
    },
    calc(pg, d) {
      if (d.calcOk || d.bad) return null;
      const sc = d.sc;
      return sc.gen === 'g_scatter_plot'
        ? { sym: 'PE_g', needs: { nums: [sc.m5, 10, sc.h] } }
        : { sym: 'PE_s', needs: { half: true, nums: [sc.k], sq: sc.targetX } };
    }
  };

  // ---------- 7. Interactive Shape Picker (shape_pick) ----------
  A.kinds.shape_pick = {
    enter(pg, d) { if (!d.sc) deal(pg, d); if (!d.needStreak) d.needStreak = 1; if (!d.streak) d.streak = 0; },
    scene(pg, d) { return SG.shapePickSVG(d.sc, d.picked, d.done, d.badChoice); },
    bindStage(pg, d) {
      if (d.done || d.badChoice) return;
      document.querySelectorAll('#stage [data-pick-shape]').forEach(el => {
        const tap = () => { d.picked = el.dataset.pickShape; A.ui.fb = null; A.save(); A.render(); };
        el.addEventListener('click', tap);
        el.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tap(); } });
      });
    },
    task(pg, d) {
      const sc = d.sc;
      const card = sc.cards.find(c => c.id === d.picked);
      const streak = d.needStreak > 1 && !d.done ? `<p class="launch-tag">Confirmation: ${d.streak} of ${d.needStreak} right</p>` : '';
      const readout = card ? `<div class="graph-readout">Picked: <strong>${card.caption}</strong></div>` : '<div class="graph-readout">Tap one of the 3 graphs on the left.</div>';
      const btn = d.done ? A.nextBtn() : d.badChoice ? A.btn('btnRetryShape', 'Try new situation ▶', 'btn-primary', d.until) : '<button type="button" class="btn-primary" id="btnCheckShape">Check shape</button>';
      const hint = sc.askElastic ? 'PE_s uses x², so 2× stretch gives 4× energy (curved line).' : 'PE_g = m × g × h (no square), so 2× height gives 2× energy (straight line).';
      return streak + A.title(`Tap the graph shape for: <strong>${sc.title}</strong>`) + readout
        + (d.done ? A.okNote(hint) : A.fbHTML()) + A.actions(btn) + (d.done || d.badChoice ? '' : A.hintsHTML([hint]));
    },
    bindTask(pg, d) {
      const sc = d.sc;
      A.on('btnCheckShape', () => {
        if (!d.picked) { A.ui.fb = { retry: true, msg: 'Tap one of the 3 graph shapes first.' }; return A.renderTask(); }
        const ok = d.picked === sc.targetId;
        A.recordTry(pg.id, ok);
        if (ok) {
          d.streak = (d.streak || 0) + 1;
          if (d.streak >= (d.needStreak || 1)) { d.done = true; A.ui.fb = null; A.save(); A.render(); }
          else { deal(pg, d); A.ui.fb = { ok: true, msg: 'Right! Do one more graph match.' }; A.save(); A.render(); }
          return;
        }
        A.recordMistake(`${pg.id}_shape`);
        d.needStreak = 2; d.streak = 0; d.badChoice = d.picked; d.until = A.wait(5);
        A.ui.fb = { bad: true, msg: sc.askElastic ? 'Elastic energy uses x², so it curves upward.' : 'Gravitational energy grows steadily with height in a straight line.' };
        A.save(); A.render();
      });
      A.on('btnRetryShape', () => { if (!A.left(d.until)) { deal(pg, d); A.ui.fb = null; A.save(); A.render(); } });
    }
  };

  // ---------- 8. Multi-Box Calculation Problems (problem) ----------
  const rec = (d, q) => d.steps[q.id] || (d.steps[q.id] = {});
  function nowOf(d) {
    const steps = PEP.stepsOf(d.sc, A.tier);
    const i = steps.findIndex(q => !rec(d, q).ok);
    return { steps, i: i < 0 ? steps.length - 1 : i, done: i < 0 };
  }

  A.kinds.problem = {
    enter(pg, d) {
      if (!d.sc) deal(pg, d);
      const { steps, i } = nowOf(d), s = rec(d, steps[i]);
      if (s.bad && !s.ok) A.ui.fb = { bad: true, msg: s.bad };
    },
    scene(pg, d) {
      const solved = {};
      PEP.stepsOf(d.sc, A.tier).forEach(q => { if (rec(d, q).ok) solved[q.id] = true; });
      return Scene.forScenario(d.sc, solved);
    },
    task(pg, d) {
      const { steps, i } = nowOf(d), q = steps[i];
      const finalOf = step => { const parts = step.right.split(' = '); return `${parts[0]} = ${parts[parts.length - 1]}`; };
      const done = steps.slice(0, i).filter(st => rec(d, st).ok);
      const before = done.length ? `<div class="prev-steps">${done.map(st => `<span class="prev-chip">✓ <span class="formula">${finalOf(st)}</span></span>`).join('')}</div>` : '';
      return (steps.length > 1 ? `<p class="launch-tag">Box ${i + 1} of ${steps.length}</p>${before}` : '') + A.qHTML(q, rec(d, q));
    },
    bindTask(pg, d) {
      const { steps, i } = nowOf(d), q = steps[i], s = rec(d, q);
      A.on('btnCheck', () => A.checkQ(q, s, `${pg.id}_${q.id}`));
      A.on('btnNew', () => {
        if (A.left(s.until)) return;
        deal(pg, d); A.ui.fb = null; A.ui.draft = ''; A.ui.work = null; A.save(); A.render();
      });
    },
    calc(pg, d) {
      const { steps, i, done } = nowOf(d), q = steps[i], s = rec(d, q);
      return !done && q.calc && !s.bad ? q : null;
    }
  };
})();
