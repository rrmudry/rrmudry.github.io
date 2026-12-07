// Kinetic Energy Crash Lab — The Formula: new vehicles parked on the scale, numbers on the picture, worked on the
// calculator one box at a time. Periods 1–3 square the speed in one box, then use it in the next.

(function () {
  const A = window.FLApp, FL = window.FL;

  function dealProblem(pg, d) {
    const old = d.sc ? JSON.stringify(d.sc) : '';
    for (let i = 0; i < 20; i++) { d.sc = FL.P[pg.gen](); if (JSON.stringify(d.sc) !== old) break; }
    d.steps = {};
  }
  const stepsOf = sc => (sc.kind === 'keSplit' ? [FL.problemQ(sc, 0), FL.problemQ(sc, 1)] : [FL.problemQ(sc, 0)]);
  const rec = (d, q) => d.steps[q.id] || (d.steps[q.id] = {});
  function now(d) {
    const steps = stepsOf(d.sc), i = steps.findIndex(q => !rec(d, q).ok);
    return { steps, i: i < 0 ? steps.length - 1 : i, done: i < 0 };
  }
  A.kinds.problem = {
    enter(pg, d) {
      if (!d.sc) dealProblem(pg, d);
      const { steps, i } = now(d), s = rec(d, steps[i]);
      if (s.bad && !s.ok) A.ui.fb = { bad: true, msg: s.bad };
      A.showParked(d.sc.veh || 'car', d.sc.crates || 0, { snap: true });
      // A broken instrument shows nothing: its number has to come from the others
      if (d.sc.kind === 'revM') A.setGauge({ m: 0, snap: true });
    },
    world: (pg, d) => ({ veh: d.sc.veh || 'car', crates: d.sc.crates || 0 }),
    scene(pg, d) {
      const { i } = now(d);
      return A.panelScene({ cards: FL.problemPlates(d.sc, i) });
    },
    task(pg, d) {
      const { steps, i } = now(d), q = steps[i];
      const finalOf = qu => { const parts = qu.right.split(' = '); return `${parts[0]} = ${parts[parts.length - 1]}`; };
      const done = steps.slice(0, i).filter(qu => rec(d, qu).ok);
      const before = done.length ? `<div class="prev-steps">${done.map(qu => `<span class="prev-chip">✓ <span class="formula">${finalOf(qu)}</span></span>`).join('')}</div>` : '';
      return (steps.length > 1 ? `<p class="launch-tag">Box ${i + 1} of ${steps.length}</p>${before}` : '') + A.qHTML(q, rec(d, q));
    },
    bindTask(pg, d) {
      const { steps, i } = now(d), q = steps[i], s = rec(d, q);
      A.on('btnCheck', () => { const before = i; A.checkQ(q, s, `${pg.id}_${q.id}`); if (s.ok && before < steps.length - 1) { A.ui.fb = null; A.render(); } });
      A.on('btnNew', () => {
        if (A.left(s.until)) return;
        dealProblem(pg, d);
        A.ui.fb = null; A.ui.draft = ''; A.ui.work = null;
        A.enter(); A.save(); A.render();
      });
    },
    calc(pg, d) {
      const { steps, i, done } = now(d), q = steps[i], s = rec(d, q);
      return !done && q.calc && !s.bad ? q : null;
    }
  };
})();
