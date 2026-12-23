// Rubber Band Stretch Lab — pulling the virtual band (public site only). The lesson pages stay the same as in class. This file
// swaps their bench picture for one that moves, adds the pull slider, and checks that each reading matches the bench.
(function () {
  const A = window.HLApp, HL = window.HL, Scene = window.Scene, { $ } = A;
  const MAX_PULL = 4;
  // One band per path, so the three paths have different numbers. L0 in cm, k in N/m.
  const BANDS = { conceptual: { L0: 8, k: 20 }, cp: { L0: 7.6, k: 25 }, honors: { L0: 7.8, k: 20 } };
  const band = () => BANDS[A.tier] || BANDS.cp;
  // Side by side adds stiffness. End to end shares it, and the chain starts out twice as long.
  const rigOf = (b, count, mode) => (mode === 'series' ? { L0: b.L0 * count, k: b.k / count } : { L0: b.L0, k: b.k * count });
  const lengthAt = (rig, F) => HL.round(rig.L0 + (100 * F) / rig.k, 1);

  const RIG = {
    l0: { count: 1, pull: false }, trial1: { count: 1, target: t => t.one, title: '1 band' },
    trial2: { count: 2, target: t => t.two, title: '2 bands, side by side' },
    seriesL0: { count: 2, mode: 'series', pull: false }, seriesTrial: { count: 2, mode: 'series', target: t => t.series, title: '2 bands, end to end' },
    test: { target: () => [HL.testForceFor(A.state, A.tier)] }
  };
  const rowOf = pg => ({ trial1: A.state.table1, trial2: A.state.table2, seriesTrial: A.state.series }[pg.kind] || [])[pg.n - 1];
  const now = { page: '', F: 0 };
  const setup = pg => {
    const r = RIG[pg.kind], count = r.count || (A.tier === 'honors' ? 3 : 1), mode = r.mode || 'parallel';
    return { r, count, mode, rig: rigOf(band(), count, mode), target: r.target ? r.target(HL.targetsFor(5))[(pg.n || 1) - 1] : 0 };
  };

  A.bench = {
    rigOf, lengthAt,
    // A reading taken at the wrong pull, or misread, or null when it is right
    check(target, L) {
      const { rig } = setup(A.page());
      if (Math.abs(now.F - target) > 0.01) return { ok: false, mistake: 'bench_pull', msg: `Your spring scale is at ${HL.fmt(now.F)} N. Move the slider until it reads ${HL.fmt(target)} N.` };
      if (Math.abs(L - lengthAt(rig, target)) > 0.15) return { ok: false, mistake: 'bench_read', msg: 'Read the ruler close-up again. The numbers are centimeters, and each small mark is 0.1 cm.' };
      return null;
    }
  };

  // The class checks still run first for blanks, then the bench, then the subtraction and unit checks
  const withBench = (name, at, keyOf) => {
    const classCheck = HL[name];
    HL[name] = (raw, ctx) => {
      const res = classCheck(raw, ctx), L = HL.parseNum(keyOf(raw));
      return res.mistake === 'blank' || L === null ? res : A.bench.check(at(ctx), L) || res;
    };
  };
  ['checkTrial1', 'checkTrial2', 'checkSeriesTrial'].forEach(n => withBench(n, ctx => ctx.F, raw => raw.L));
  ['checkL0', 'checkSeriesL0'].forEach(n => withBench(n, () => 0, raw => raw));

  // Parts opened out of order are filled in with what this bench would have read
  HL.sampleData = tier => {
    const b = BANDS[tier] || BANDS.cp, t = HL.targetsFor(5);
    const rows = (forces, rig) => forces.map(F => {
      const L = lengthAt(rig, F), xcm = HL.round(L - rig.L0, 1);
      return { L, x_cm: xcm, x_m: HL.round(xcm / 100, 3), F };
    });
    const chain = rigOf(b, 2, 'series');
    return { L0: b.L0, scaleMax: 5, L0s: chain.L0, table1: rows(t.one, b), table2: rows(t.two, rigOf(b, 2)), series: tier === 'honors' ? rows(t.series, chain) : [] };
  };

  Object.keys(RIG).forEach(kind => {
    const K = A.kinds[kind], enter = K.enter;
    K.enter = (pg, d) => {
      if (enter) enter(pg, d);
      const { target } = setup(pg);
      // A finished trial shows the band where it was read. Anything else starts slack.
      now.F = rowOf(pg) || (kind === 'test' && d.done) ? target : 0;
    };
    K.scene = pg => {
      const { r, count, mode, rig, target } = setup(pg), st = A.state;
      const known = mode === 'series' ? st.setup.L0s : st.setup.L0;
      const boxes = r.pull === false ? [] : [{ label: 'Pull to', value: `${HL.fmt(target)} N`, cls: 'hl-F-text' }];
      if (kind === 'test') boxes.push({ label: 'You predicted', value: A.tier === 'conceptual' ? `${HL.fmt(st.predXcm)} cm` : `${HL.fmt(st.predXm)} m`, cls: 'hl-x-text' });
      return Scene.bench({
        L: lengthAt(rig, now.F), F: now.F, count, mode, L0: known, boxes,
        title: r.title || (kind === 'test' ? (count === 3 ? '3 bands, side by side' : '1 band') : mode === 'series' ? '2 bands, end to end' : 'Resting length L_0'),
        note: r.pull === false ? 'The scale reads 0 N. The red pointer marks the end of the band.' : 'Move the slider to pull. The red pointers show the length and the force.'
      });
    };
    K.ctl = pg => (RIG[kind].pull === false ? '' : A.pullCtl(now.F, MAX_PULL, !!rowOf(pg) && A.d().done));
    K.bindStage = () => A.bindPull(F => { now.F = F; }, () => { $('stage').innerHTML = K.scene(A.page()); });
  });

  // The pull slider, shared with the open lab
  A.pullCtl = (F, max, off) => `<label class="open-pull"><span>Pull</span><button type="button" class="btn-test" data-pull="-0.1" aria-label="Pull 0.1 N less" ${off ? 'disabled' : ''}>−</button>`
    + `<input type="range" id="pull" min="0" max="${max}" step="0.1" value="${F}" aria-label="Pulling force in newtons" ${off ? 'disabled' : ''}>`
    + `<button type="button" class="btn-test" data-pull="0.1" aria-label="Pull 0.1 N more" ${off ? 'disabled' : ''}>+</button></label>`;
  A.bindPull = (set, draw) => {
    const el = $('pull');
    if (!el) return;
    const move = () => { set(HL.round(Number(el.value), 1)); draw(); };
    el.addEventListener('input', move);
    document.querySelectorAll('#stageCtl [data-pull]').forEach(b => b.addEventListener('click', e => { e.preventDefault(); el.value = HL.round(Number(el.value) + Number(b.dataset.pull), 1); move(); }));
  };
})();
