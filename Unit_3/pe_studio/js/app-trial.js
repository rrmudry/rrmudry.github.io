// Gravitational Potential Energy Studio — one trial of the investigation: set height, lift, read all three instruments, record row.
// Also tests the student's prediction at a height nobody tried.

(function () {
  const A = window.PEApp, { $ } = A, PE = window.PE, S = A.sim;
  const rig = () => A.state.rig;
  const missed = (d, id, msg) => { A.recordMistake(id); d.miss = (d.miss || 0) + 1; d.until = A.wait(Math.min(20, 4 + 4 * d.miss)); A.ui.fb = { retry: true, msg }; };
  const READ_HINTS = [
    'Height: find the red pointer on the bottom edge of the crate. Read the tape close-up: big numbers are meters, each small mark is 0.1 m.',
    'Mass: on the round scale dial, find the last whole number the needle passed, then count small marks after it. Each small mark is 0.2 kg.',
    'Potential energy: copy the number on the green PE_g meter, in joules.'
  ];

  const finish = (d, step) => () => { if (!S.on && d.step === step) { d.step = 'read'; S.tick = null; A.save(); A.render(); } };

  A.kinds.trial = {
    enter(pg, d) {
      if (!d.step) d.step = 'set';
      if (d.step === 'run') d.step = 'read';
      if (d.step === 'read' || d.step === 'done') A.showLifted(d.set);
    },
    scene(pg, d) {
      const o = {};
      if (d.step === 'set') o.stop = S.set === null || S.set === undefined ? PE.H_RANGE[A.tier].min : S.set;
      if (d.step === 'read' && pg.n === 1) o.coach = true;
      return A.labScene(o);
    },
    ctl(pg, d) {
      if (d.step === 'set') return A.heightCtl();
      const replay = `<button type="button" class="btn-test" id="btnReplay" ${S.on ? 'disabled' : ''}>↻ Replay lift</button>`;
      if (d.step === 'run' || S.on) return '<span class="ctl-note">Lifting… watch the crate, the dial and the meter.</span>';
      return `${replay}<span class="ctl-note">${d.step === 'done' ? 'Recorded in your table' : 'Lifted. Read the three instruments.'}</span>`;
    },
    bindStage(pg, d) {
      if (d.step === 'set') {
        const rule = PE.heightRule(A.tier, pg.n, A.state.table);
        A.bindHeightCtl(set => {
          if (!rule.ok(set)) { A.ui.fb = { retry: true, msg: rule.why }; A.nudgeSlider(true); return A.renderTask(); }
          d.set = set; d.step = 'run'; A.ui.fb = null;
          A.save(); A.render();
          A.lift(set, { tick: finish(d, 'run') });
        });
        return;
      }
      A.on('btnReplay', () => {
        if (S.on || d.set === undefined) return;
        const btn = $('btnReplay');
        if (btn) btn.disabled = true;
        A.lift(d.set, { tick: () => { if (!S.on) { S.tick = null; const b = $('btnReplay'); if (b) b.disabled = false; } } });
      });
    },
    task(pg, d) {
      const tag = `<p class="launch-tag">Trial ${pg.n} of ${PE.TRIALS[A.tier]}</p>`;
      if (d.step === 'set') {
        const rule = PE.heightRule(A.tier, pg.n, A.state.table);
        const how = A.tier === 'conceptual' ? 'Use the slider under the picture. Then press <strong>▶ Lift</strong>.' : 'Slide the orange stop marker with the slider under the picture. Then press <strong>▶ Lift</strong>.';
        return tag + A.title(rule.text) + `<p class="task-body">${how}</p>` + A.fbHTML() + A.actions();
      }
      if (d.step === 'run') return tag + A.title('Watch the instruments.') + A.note('fb-retry', 'The hoist lifts the crate. Watch the energy meter climb.') + A.actions();
      if (d.step === 'read') {
        return tag + A.title('Read the three instruments. Record this trial.')
          + '<p class="task-body">The vertical tape, the mass dial and the energy meter are on the picture. Type what they show.</p>'
          + `<div class="rec-row">${A.recInput('h', '<span class="pe-h-text">height</span>', 'm')}${A.recInput('m', '<span class="pe-m-text">mass</span>', 'kg')}${A.recInput('PE', '<span class="pe-pe-text">PE_g</span>', 'J')}</div>`
          + A.fbHTML() + A.actions(A.btn('btnRecord', 'Record in my table', 'btn-primary', d.until)) + A.hintsHTML(READ_HINTS);
      }
      return tag + A.title(`Trial ${pg.n} is in your table.`) + A.okNote('Look at your table under the picture.') + A.actions(A.nextBtn());
    },
    bindTask(pg, d) {
      const record = () => {
        if (d.step !== 'read' || A.left(d.until)) return;
        const h = d.set, m = rig().m, PEm = PE.meter(rig(), h);
        const checks = [
          ['h', PE.checkHeight(A.rec.h || '', h, m, PEm)],
          ['m', PE.checkMass(A.rec.m || '', m, h, PEm)],
          ['PE', PE.checkPE(A.rec.PE || '', PEm, m, h)]
        ];
        const blank = checks.find(([, r]) => r.mistake === 'blank');
        if (blank) { A.ui.fb = { retry: true, msg: blank[1].msg }; return A.renderTask(); }
        const bad = checks.find(([, r]) => !r.ok);
        A.recordTry(`${pg.id}_read`, !bad);
        if (bad) { missed(d, bad[1].mistake, bad[1].msg); A.save(); return A.render(); }
        A.state.table[pg.n - 1] = { set: d.set, h: PE.round(PE.parseNum(A.rec.h), 2), m: PE.round(PE.parseNum(A.rec.m), 2), PE: PE.round(PE.parseNum(A.rec.PE), 1) };
        d.step = 'done'; d.until = 0; A.rec = {}; A.ui.fb = null;
        A.save(); A.render();
      };
      A.on('btnRecord', record);
      A.bindRec(record);
    }
  };

  // ---------- Test the prediction at a height nobody tried ----------
  const H = () => PE.TEST_H[A.tier];
  const predictionHeld = () => Math.abs(A.state.testPE - A.state.predPE) <= Math.max(2, 0.04 * A.state.testPE);
  A.kinds.test = {
    enter(pg, d) { if (!d.step || d.step === 'run') d.step = d.step === 'run' ? 'read' : 'go'; if (d.step === 'read' || d.step === 'done') A.showLifted(H()); },
    scene() {
      return A.labScene({ revealWorld: A.tier === 'honors', boxes: [{ label: 'Height to test', value: `${PE.fmt(H())} m` }, { label: 'Your prediction', value: `${PE.fmt(A.state.predPE)} J` }] });
    },
    ctl: (pg, d) => {
      const goBtn = d.step === 'go' ? '<button type="button" class="btn-step" id="btnRun">▶ Lift</button>'
        : (d.step === 'read' || d.step === 'done') ? `<button type="button" class="btn-test" id="btnReplay" ${S.on ? 'disabled' : ''}>↻ Replay lift</button>` : '';
      return `<span class="ctl-label">Lift ${PE.fmt(H())} m</span>${goBtn}<span class="ctl-note">${d.step === 'go' ? 'A height you never tested' : (d.step === 'run' || S.on) ? 'Lifting…' : d.step === 'read' ? 'Read the energy meter.' : 'Tested'}</span>`;
    },
    bindStage(pg, d) {
      A.on('btnRun', () => { d.step = 'run'; A.save(); A.render(); A.lift(H(), { tick: finish(d, 'run') }); });
      A.on('btnReplay', () => {
        if (S.on) return;
        const btn = $('btnReplay');
        if (btn) btn.disabled = true;
        A.lift(H(), { tick: () => { if (!S.on) { S.tick = null; const b = $('btnReplay'); if (b) b.disabled = false; } } });
      });
    },
    task(pg, d) {
      if (d.step === 'go') return A.title('Now test your prediction.') + `<p class="task-body">The stop marker is set to ${PE.fmt(H())} m. Press <strong>▶ Lift</strong> under the picture and watch the energy meter.</p>` + A.actions();
      if (d.step === 'run') return A.title('Watch the energy meter.') + A.actions();
      if (d.step === 'read') {
        return A.title('Read the energy meter.') + `<div class="rec-row">${A.recInput('PE', '<span class="pe-pe-text">PE_g</span>', 'J')}</div>` + A.fbHTML()
          + A.actions(A.btn('btnRecord', 'Check my reading', 'btn-primary', d.until));
      }
      const why = A.tier === 'conceptual' ? 'Twice the height stores twice the potential energy.' : A.tier === 'cp' ? 'PE_g = m × g × h works for any height.' : `PE_g = m × g × h works on ${rig().world} too!`;
      const head = A.title(`You predicted ${PE.fmt(A.state.predPE)} J. The meter reads ${PE.fmt(A.state.testPE)} J.`);
      if (predictionHeld()) return head + A.note('fb-ok', `<strong>Your prediction held up</strong> at a height you never tested. ${why}`) + A.actions(A.nextBtn());
      const hit = A.predictionQ().mistake(A.state.predPE);
      return head + A.note('fb-bad', `<strong>Your prediction missed.</strong> ${hit ? hit[1] : 'Check how you used your graph.'}`) + A.actions('<button type="button" class="btn-primary" id="btnFix">◀ Fix my prediction</button>');
    },
    bindTask(pg, d) {
      const record = () => {
        if (d.step !== 'read' || A.left(d.until)) return;
        const PEm = PE.meter(rig(), H()), res = PE.checkPE(A.rec.PE || '', PEm, rig().m, H());
        if (res.mistake === 'blank') { A.ui.fb = { retry: true, msg: res.msg }; return A.renderTask(); }
        A.recordTry(pg.id, res.ok);
        if (!res.ok) { missed(d, res.mistake, res.msg); A.save(); return A.render(); }
        A.state.testPE = PE.round(PE.parseNum(A.rec.PE), 1); d.step = 'done'; A.rec = {}; A.ui.fb = null;
        A.recordTry('g_predict', predictionHeld());
        if (!predictionHeld()) A.recordMistake('prediction_missed');
        A.save(); A.render();
      };
      A.on('btnRecord', record);
      A.bindRec(record);
      A.on('btnFix', () => {
        const pred = A.d('g_predict');
        delete pred.ok; delete pred.val;
        d.step = 'go';
        A.goTo(A.pages().findIndex(p => p.id === 'g_predict'));
      });
    }
  };
})();
