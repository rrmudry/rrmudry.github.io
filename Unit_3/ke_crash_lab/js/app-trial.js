// Kinetic Energy Crash Lab — one trial of the Mass Test or the Speed Test, and testing a prediction at a speed nobody tried.
// Nothing is filled in for the student. A wrong reading keeps the trial and waits a little longer each time.
//   Mass Test:  choose a vehicle and crates (speed locked), crash, read the truck scale and the energy meter.
//   Speed Test: one loaded vehicle, choose the speed, crash, read the radar sign and the energy meter (Honors: then v²).

(function () {
  const A = window.FLApp, FL = window.FL;
  const rig = () => A.state.rig;
  const missed = (d, id, msg) => A.missed(d, id, msg);
  const MASS_HINTS = ['Truck scale: find the last numbered mark the needle passed. Each small mark after it is 100 kg.', 'Energy meter: copy every digit of the green number, in joules.'];
  const SPEED_HINTS = ['Radar sign: the orange number, in m/s.', 'Energy meter: copy every digit of the green number, in joules.'];

  const loadOf = (pg, d) => (pg.test === 'mass' ? (d.set || { veh: A.ui.veh || 'car', crates: A.ui.crates || 0 }) : { veh: rig().veh, crates: rig().crates });
  const speedOf = (pg, d) => (pg.test === 'mass' ? rig().v0 : d.v);

  A.kinds.trial = {
    enter(pg, d) {
      if (!d.step || d.step === 'run') d.step = 'set';
      if (pg.test === 'mass' && d.set) { A.ui.veh = d.set.veh; A.ui.crates = d.set.crates; }
      if (pg.test === 'speed' && d.v) A.ui.speed = d.v;
      const L = loadOf(pg, d);
      if (d.step === 'set') A.showParked(L.veh, L.crates, { snap: true });
      else A.showCrashed(L.veh, L.crates, speedOf(pg, d));
    },
    world: (pg, d) => loadOf(pg, d),
    scene(pg, d) {
      const L = loadOf(pg, d);
      const more = pg.test === 'mass' ? [`🔒 speed ${FL.fmt(rig().v0)} m/s`] : [`🔒 ${FL.fmt(FL.rigMass(rig()))} kg`];
      return A.panelScene({ veh: L.veh, crates: L.crates, more, coach: d.step === 'read' && pg.n <= (A.tier === 'conceptual' ? 2 : 1) });   // Periods 1–3 keep the reading help one trial longer
    },
    ctl(pg, d) {
      const mass = pg.test === 'mass';
      if (d.step === 'read' || d.step === 'calc') return `<span class="ctl-note">${mass ? `${FL.loadName(d.set.veh, d.set.crates)} at ${FL.fmt(rig().v0)} m/s` : `${FL.fmt(d.v)} m/s`}</span><button type="button" class="btn-step" id="btnReplay" ${A.driving() ? 'disabled' : ''}>↻ Watch again</button>`;
      if (d.step === 'done') return mass ? A.freeCtl({ chooseLoad: true, lockedV: rig().v0 }) : A.freeCtl({ start: d.v });
      return mass ? A.loadCtl({ chooseLoad: true, lockedV: rig().v0 }) : A.loadCtl({ start: pg.n === 1 ? 4 : (A.ui.speed || 4) });
    },
    bindStage(pg, d) {
      const mass = pg.test === 'mass';
      if (d.step === 'read' || d.step === 'calc') {
        A.on('btnReplay', () => { if (A.driving()) return; const L = loadOf(pg, d); A.lockCtl(true); A.crashRun({ veh: L.veh, crates: L.crates, v: speedOf(pg, d), onDone: () => A.lockCtl(false) }); });
        return;
      }
      if (d.step === 'done') return A.bindFree(mass ? { lockedV: rig().v0 } : { veh: rig().veh, crates: rig().crates });
      const opts = mass ? { lockedV: rig().v0 } : { veh: rig().veh, crates: rig().crates };
      A.bindLoadCtl(run => {
        const table = A.tableOf(pg.test);
        if (mass) {
          const rule = FL.massRule(A.tier, pg.n, table), m = FL.massOf(run.veh, run.crates);
          if (!rule.ok(m)) { A.ui.fb = { retry: true, msg: rule.why }; return A.renderTask(); }
          d.set = { veh: run.veh, crates: run.crates };
        } else {
          const rule = FL.speedRule(A.tier, pg.n, table);
          if (!rule.ok(run.v)) { A.ui.fb = { retry: true, msg: rule.why }; return A.renderTask(); }
          d.v = run.v;
        }
        A.ui.fb = null; d.step = 'run';
        A.save(); A.renderTask(); A.lockCtl(true);
        A.crashRun(Object.assign(run, { onDone: () => { if (d.step === 'run') d.step = 'read'; A.save(); A.render(); } }));
      }, opts);
    },
    task(pg, d) {
      const mass = pg.test === 'mass', n = FL.TRIALS[pg.test][A.tier];
      const tag = `<p class="launch-tag">${mass ? 'Mass' : 'Speed'} Test · Trial ${pg.n} of ${n}</p>`;
      if (d.step === 'set') {
        const rule = mass ? FL.massRule(A.tier, pg.n, A.tableOf('mass')) : FL.speedRule(A.tier, pg.n, A.tableOf('speed'));
        const how = mass
          ? 'Pick a vehicle and crates under the picture. The speed stays the same every time. Then press <strong>▶ Crash test</strong>.'
          : 'Same vehicle every time. Set the speed under the picture. Then press <strong>▶ Crash test</strong>.';
        return tag + A.title(rule.text) + `<p class="task-body">${how}</p>` + A.fbHTML() + A.actions();
      }
      if (d.step === 'run') return tag + A.title('Watch the instruments.') + A.note('fb-retry', 'The tow cable pulls it up to speed. Watch the energy meter when it hits.') + A.actions();
      if (d.step === 'read') {
        const inputs = mass
          ? `${A.recInput('m', '<span class="kc-m-text">mass</span>', 'kg')}${A.recInput('KE', '<span class="kc-ke-text">KE</span>', 'J')}`
          : `${A.recInput('v', '<span class="kc-v-text">speed</span>', 'm/s')}${A.recInput('KE', '<span class="kc-ke-text">KE</span>', 'J')}`;
        return tag + A.title(mass ? 'Read the truck scale and the energy meter.' : 'Read the radar sign and the energy meter.')
          + `<div class="rec-row">${inputs}</div>` + A.fbHTML()
          + A.actions(A.btn('btnRecord', 'Record in my table', 'btn-primary', d.until)) + A.hintsHTML(mass ? MASS_HINTS : SPEED_HINTS);
      }
      if (d.step === 'calc') {
        const row = A.tableOf('speed')[pg.n - 1];
        return A.qHTML(FL.Q.vsq(row), d.q || (d.q = {}), { tag: `Speed Test · Trial ${pg.n} of ${n}` });
      }
      return tag + A.title(`Trial ${pg.n} is in your table.`) + A.okNote('Look at your table under the picture.') + A.actions(A.nextBtn());
    },
    bindTask(pg, d) {
      const mass = pg.test === 'mass';
      const record = () => {
        if (A.left(d.until) || d.step !== 'read') return;
        const L = loadOf(pg, d), v = speedOf(pg, d), m = FL.massOf(L.veh, L.crates), J = FL.meterJ(m, v);
        const checks = mass
          ? [['m', FL.checkMass(A.rec.m || '', m, { KE: J, v, empty: FL.VEH[L.veh].m })], ['KE', FL.checkKE(A.rec.KE || '', J, { m, v })]]
          : [['v', FL.checkSpeed(A.rec.v || '', v)], ['KE', FL.checkKE(A.rec.KE || '', J, { m, v })]];
        const blank = checks.find(([, r]) => r.mistake === 'blank');
        if (blank) { A.ui.fb = { retry: true, msg: blank[1].msg }; return A.renderTask(); }
        const bad = checks.find(([, r]) => !r.ok);
        A.recordTry(`${pg.id}_read`, !bad);
        if (bad) { missed(d, bad[1].mistake, bad[1].msg); A.save(); return A.render(); }
        const row = mass
          ? { n: pg.n, veh: L.veh, crates: L.crates, m: FL.round(FL.parseNum(A.rec.m), 0), v, KE: FL.parseNum(A.rec.KE) }
          : { n: pg.n, m, v: FL.parseNum(A.rec.v), KE: FL.parseNum(A.rec.KE) };
        A.tableOf(pg.test)[pg.n - 1] = row;
        d.step = !mass && A.tier === 'honors' ? 'calc' : 'done';
        d.until = 0; A.rec = {}; A.ui.fb = null; A.ui.hints = A.tier === 'conceptual' ? 1 : 0;
        A.save(); A.render();
      };
      A.on('btnRecord', record);
      A.bindRec(record);
      A.on('btnCheck', () => {
        const row = A.tableOf('speed')[pg.n - 1];
        A.checkQ(FL.Q.vsq(row), d.q, `${pg.id}_calc`, { okMsg: v => `v² = ${FL.fmt(FL.round(v, 1))} m²/s² is in your table.`, onOk: v => { row.v2 = FL.round(v, 2); d.step = 'done'; } });
      });
    },
    calc: (pg, d) => (d.step === 'calc' && !(d.q && d.q.ok) ? FL.Q.vsq(A.tableOf('speed')[pg.n - 1]) : null)
  };

  // ---------- Test the prediction at a speed nobody tried ----------
  const tv = () => FL.testSpeed(A.tier, A.state.speedT);
  const predictionHeld = () => Math.abs(A.state.testKE - A.state.predKE) <= Math.max(5, 0.03 * A.state.testKE);
  A.kinds.test = {
    enter(pg, d) {
      if (!d.step || d.step === 'run') d.step = d.step === 'run' ? 'read' : 'go';
      if (d.step === 'go') A.showParked(rig().veh, rig().crates, { snap: true });
      else A.showCrashed(rig().veh, rig().crates, tv());
    },
    world: () => ({ veh: rig().veh, crates: rig().crates }),
    scene: () => A.panelScene({ veh: rig().veh, crates: rig().crates, cards: [{ label: 'speed to test', value: `${FL.fmt(tv())} m/s`, cls: 'kc-v-text' }, { label: 'your prediction', value: `${FL.fmt(A.state.predKE)} J`, cls: 'kc-ke-text' }] }),
    ctl: (pg, d) => (d.step === 'go'
      ? `<span class="ctl-label">🔒 ${FL.fmt(tv())} m/s</span><button type="button" class="btn-step" id="btnRun" ${A.driving() ? 'disabled' : ''}>▶ Crash test</button><span class="ctl-note">A speed you never tested</span>`
      : `<button type="button" class="btn-step" id="btnReplay" ${A.driving() ? 'disabled' : ''}>↻ Watch again</button>`),
    bindStage(pg, d) {
      const go = after => { A.lockCtl(true); A.crashRun({ veh: rig().veh, crates: rig().crates, v: tv(), onDone: () => { A.lockCtl(false); if (after) after(); } }); };
      A.on('btnRun', () => { if (A.driving()) return; d.step = 'run'; A.save(); A.renderTask(); go(() => { if (d.step === 'run') d.step = 'read'; A.save(); A.render(); }); });
      A.on('btnReplay', () => { if (!A.driving()) go(); });
    },
    task(pg, d) {
      if (d.step === 'go') return A.title('Now test your prediction.') + `<p class="task-body">The speed is set to ${FL.fmt(tv())} m/s. Press <strong>▶ Crash test</strong> under the picture and watch the energy meter.</p>` + A.actions();
      if (d.step === 'run') return A.title('Watch the energy meter.') + A.actions();
      if (d.step === 'read') {
        return A.title('Read the energy meter.') + `<div class="rec-row">${A.recInput('KE', '<span class="kc-ke-text">KE</span>', 'J')}</div>` + A.fbHTML()
          + A.actions(A.btn('btnRecord', 'Check my reading', 'btn-primary', d.until));
      }
      const why = { conceptual: '3 times as fast really did carry 9 times the energy.', cp: 'KE = ½ × m × v² works for a speed you never tested.', honors: 'Your straight line of KE against v² predicted a speed you never crashed.' }[A.tier];
      const head = A.title(`You predicted ${FL.fmt(A.state.predKE)} J. The meter reads ${FL.fmt(A.state.testKE)} J.`);
      if (predictionHeld()) return head + A.note('fb-ok', `<strong>Your prediction held up.</strong> ${why}`) + A.actions(A.nextBtn());
      return head + A.note('fb-bad', '<strong>Your prediction missed.</strong> Go back and check how you used your table or the formula.') + A.actions('<button type="button" class="btn-primary" id="btnFix">◀ Fix my prediction</button>');
    },
    bindTask(pg, d) {
      const record = () => {
        if (d.step !== 'read' || A.left(d.until)) return;
        const m = FL.rigMass(rig()), J = FL.meterJ(m, tv()), res = FL.checkKE(A.rec.KE || '', J, { m, v: tv() });
        if (res.mistake === 'blank') { A.ui.fb = { retry: true, msg: res.msg }; return A.renderTask(); }
        A.recordTry(pg.id, res.ok);
        if (!res.ok) { missed(d, res.mistake, res.msg); A.save(); return A.render(); }
        A.state.testKE = FL.parseNum(A.rec.KE); d.step = 'done'; A.rec = {}; A.ui.fb = null;
        A.recordTry('s_predict_held', predictionHeld());
        if (!predictionHeld()) A.recordMistake('prediction_missed');
        A.save(); A.render();
      };
      A.on('btnRecord', record);
      A.bindRec(record);
      A.on('btnFix', () => {
        const pred = A.d('s_predict');
        delete pred.ok; delete pred.val;
        d.step = 'go';
        A.goTo(A.pages().findIndex(p => p.id === 's_predict'));
      });
    }
  };
})();
