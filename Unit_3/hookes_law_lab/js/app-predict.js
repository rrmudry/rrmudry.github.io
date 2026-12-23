// Rubber Band Stretch Lab — Part 4: Predict & Test.
// Conceptual (P1-3) & CP (P4-6): predict 1 band at an untested 3 N force, then pull 1 band to 3 N and measure.
// Honors (P0): Step 1 finds k_3 = 3 x k, Step 2 predicts 3 bands at 3 N using x = F / k_3, Step 3 tests 3 bands at 3 N.
(function () {
  const A = window.HLApp, { $, esc } = A, HL = window.HL, Scene = window.Scene;
  const testF = () => HL.testForceFor(A.state, A.tier);
  const bandCount = () => (A.tier === 'honors' ? 3 : 1);
  const predQ = () => (A.tier === 'conceptual' ? HL.Q.predictC(A.state) : A.tier === 'honors' ? HL.Q.predictH(A.state) : HL.Q.predictCP(A.state));

  // Honors Step 1: k_3 = 3 × k
  A.kinds.k3 = {
    scene() {
      const sc = A.state.setup.scaleMax || 10, L0 = A.state.setup.L0 || 7.6, F3 = testF();
      const k1 = A.state.graph.k1 || HL.olsSlope(A.state.table1);
      return Scene.pullScene({
        title: '3 Identical Bands Side-by-Side',
        L0, scaleMax: sc, targetF: F3, visualX: 5, count: 3, mode: 'parallel',
        scaleLabel: '3 bands share the pull',
        stretchLabel: 'stiffness k_3 = ?',
        totalLabel: 'total length L',
        boxes: [
          { label: '1-band stiffness k', value: `${HL.fmt(k1)} N/m`, cls: 'hl-F-text' },
          { label: '3-band stiffness', value: A.state.predK3 ? `${HL.fmt(A.state.predK3)} N/m` : '? N/m', cls: 'hl-F2-text' }
        ],
        note: 'Three identical #18 bands side-by-side are 3 times as stiff as 1 band.'
      });
    },
    task(pg, d) { return A.qHTML(HL.Q.k3(A.state), d); },
    bindTask(pg, d) {
      A.on('btnCheck', () => A.checkQ(HL.Q.k3(A.state), d, pg.id, {
        okMsg: v => `3-band stiffness k_3 = ${HL.fmt(HL.round(v, 1))} N/m.`,
        onOk: v => { A.state.predK3 = HL.round(v, 2); }
      }));
    },
    calc: (pg, d) => (!d.ok ? HL.Q.k3(A.state) : null)
  };

  // Predict stretch at 3 N (1 band for P1-6; 3 bands for P0)
  A.kinds.predict = {
    scene() {
      const sc = A.state.setup.scaleMax || 10, L0 = A.state.setup.L0 || 7.6, F3 = testF(), cnt = bandCount();
      const k1 = A.state.graph.k1 || HL.olsSlope(A.state.table1);
      const kUse = cnt === 3 ? (A.state.predK3 || HL.round(3 * k1, 2)) : k1;
      const predLbl = A.state.predXcm ? `Pred: ${HL.fmt(A.state.predXcm)} cm` : 'stretch x = ?';
      const boxes = A.tier === 'conceptual'
        ? [{ label: 'Untested force', value: `${HL.fmt(F3)} N`, cls: 'hl-F-text' }, { label: 'Bands', value: '1 band', cls: 'hl-F-text' }]
        : [{ label: cnt === 3 ? '3-band k_3' : 'Your stiffness k', value: `${HL.fmt(kUse)} N/m`, cls: cnt === 3 ? 'hl-F2-text' : 'hl-F-text' }, { label: 'Force to test', value: `${HL.fmt(F3)} N`, cls: 'hl-F-text' }];
      return Scene.pullScene({
        title: cnt === 3 ? 'Step 2: Predict 3 Bands at 3 N' : 'Predict: 1 Band at an Untested Force (3 N)',
        L0, scaleMax: sc, targetF: F3, visualX: cnt === 3 ? 5 : 14, count: cnt, mode: 'parallel',
        scaleLabel: `Pull to ${HL.fmt(F3)} N`,
        stretchLabel: predLbl,
        totalLabel: A.state.predXcm ? `L ≈ ${HL.fmt(HL.round(L0 + A.state.predXcm, 1))} cm` : 'total L = ? cm',
        boxes,
        note: `First predict the stretch at ${HL.fmt(F3)} N, then test it with your ${window.Site.virtual ? '' : 'real '}rubber band${cnt === 3 ? 's' : ''}.`
      });
    },
    task(pg, d) {
      const q = predQ();
      if (d.ok) {
        const extraCm = A.tier !== 'conceptual' ? ` (${HL.fmt(A.state.predXcm)} cm)` : '';
        return A.title(q.ask)
          + A.answerBox(q, true, HL.fmt(d.val))
          + A.note('fb-ok', `<strong>Prediction locked in: ${HL.fmt(d.val)} ${q.unit}${extraCm}.</strong> Next, pull to ${HL.fmt(testF())} N and measure the ${window.Site.virtual ? '' : 'real '}stretch!`)
          + A.actions(`<button type="button" class="btn-secondary" id="btnRePred">Change prediction</button>${A.nextBtn()}`);
      }
      return A.qHTML(q, d);
    },
    bindTask(pg, d) {
      A.on('btnCheck', () => {
        if (A.tier === 'conceptual') {
          const v = HL.parseNum(A.ui.draft);
          if (v === null || v <= 0) { A.ui.fb = { retry: true, msg: 'Type your predicted stretch in centimeters (cm).' }; return A.renderTask(); }
          d.ok = true; d.val = HL.round(v, 2);
          A.state.predXcm = d.val; A.state.predXm = HL.round(d.val / 100, 3);
        } else {
          const v = HL.parseNum(A.ui.draft);
          if (v === null) { A.ui.fb = { retry: true, msg: window.Desmos ? 'Use the calculator, then press "Use calculator answer".' : 'Type your answer in the box.' }; return A.renderTask(); }
          d.ok = true; d.val = HL.round(v, 3); if (A.ui.work) d.work = A.ui.work;
          A.state.predXm = d.val; A.state.predXcm = HL.round(d.val * 100, 1);
        }
        A.ui.fb = null; A.ui.draft = ''; A.ui.work = null;
        if (A.clearCalc) A.clearCalc();
        const t = A.d('p_test'); delete t.done; delete t.accepted;
        A.save(); A.render();
      });
      A.on('btnRePred', () => { delete d.ok; delete d.val; A.ui.draft = ''; A.save(); A.render(); });
    },
    calc: (pg, d) => (A.tier !== 'conceptual' && !d.ok ? predQ() : null)
  };

  // Pull real band(s) to 3 N and compare
  A.kinds.test = {
    enter(pg, d) {
      if (A.state.testXm && d.done) {
        const L = HL.round((A.state.setup.L0 || 7.6) + A.state.testXcm, 1);
        A.rec = { L: String(L), x: A.tier === 'conceptual' ? String(A.state.testXcm) : String(A.state.testXm) };
      }
    },
    scene() {
      const sc = A.state.setup.scaleMax || 10, L0 = A.state.setup.L0 || 7.6, F3 = testF(), cnt = bandCount();
      return Scene.pullScene({
        title: `Test Your Prediction: Pull ${cnt === 3 ? '3 Bands' : '1 Band'} to ${HL.fmt(F3)} N`,
        L0, scaleMax: sc, targetF: F3, visualX: A.state.testXcm || (cnt === 3 ? 5 : 14), count: cnt, mode: 'parallel',
        scaleLabel: `Pull to ${HL.fmt(F3)} N`,
        stretchLabel: A.state.testXcm ? `Real: ${HL.fmt(A.state.testXcm)} cm` : 'measure x = ?',
        totalLabel: A.state.testXcm ? `L = ${HL.fmt(HL.round(L0 + A.state.testXcm, 1))} cm` : 'read L on ruler',
        boxes: [
          { label: 'Target Force', value: `${HL.fmt(F3)} N`, cls: 'hl-F-text' },
          { label: 'Your prediction', value: A.tier === 'conceptual' ? `${HL.fmt(A.state.predXcm)} cm` : `${HL.fmt(A.state.predXm)} m`, cls: 'hl-x-text' }
        ],
        note: `Pull ${cnt === 3 ? `3 identical ${window.Site.virtual ? '' : '#18 '}bands side-by-side` : `1 ${window.Site.virtual ? '' : 'Size #18 '}band`} gently to ${HL.fmt(F3)} N, and read L on your ruler.`
      });
    },
    task(pg, d) {
      const L0 = A.state.setup.L0 || 7.6, F3 = testF(), cnt = bandCount();
      const q = predQ();
      const predVal = A.tier === 'conceptual' ? (A.state.predXcm || 0) : (A.state.predXm || 0);
      const realVal = A.tier === 'conceptual' ? A.state.testXcm : A.state.testXm;
      const modelOk = Math.abs(predVal - q.target) <= Math.max(A.tier === 'conceptual' ? 0.6 : 0.008, 0.14 * q.target);

      if (d.done && realVal) {
        const pct = Math.round((100 * Math.abs(realVal - predVal)) / Math.max(realVal, 0.01));
        if (!modelOk) {
          const hit = q.mistake(predVal);
          return A.title(`You predicted ${HL.fmt(predVal)} ${q.unit}, and measured ${HL.fmt(realVal)} ${q.unit}.`)
            + A.note('fb-bad', `<strong>Check your prediction math:</strong> ${hit ? hit[1] : 'Check how you used your table or stiffness k.'}`)
            + A.actions('<button type="button" class="btn-primary" id="btnFixPred">◀ Fix my prediction</button>');
        }
        if (pct <= 20 || d.accepted) {
          return A.title(`Predicted ${HL.fmt(predVal)} ${q.unit} · Real stretch ${HL.fmt(realVal)} ${q.unit} (${pct}% apart).`)
            + A.okNote(pct <= 20 ? '<strong>Your Hooke’s Law model held up!</strong> It predicted a force you never tested in your table.' : 'Real measurement logged! Small differences happen when rubber bands have slight wear or stretch.')
            + A.actions(`<button type="button" class="btn-secondary" id="btnRetest">Re-measure</button>${A.nextBtn()}`);
        }
        return A.title(`Predicted ${HL.fmt(predVal)} ${q.unit} · Real stretch ${HL.fmt(realVal)} ${q.unit} (${pct}% apart).`)
          + A.note('fb-retry', `They are ${pct}% apart. Check that the scale reads <strong>${HL.fmt(F3)} N</strong> and you subtracted L_0 (${HL.fmt(L0)} cm), then re-measure (or accept if your band has slight wear).`)
          + A.actions('<button type="button" class="btn-primary" id="btnRetest">Re-measure</button><button type="button" class="btn-secondary" id="btnAcceptReal">Accept real data ▶</button>');
      }

      const unit = A.tier === 'conceptual' ? 'cm' : 'm';
      const subHint = A.tier === 'conceptual' ? `L − ${HL.fmt(L0)}` : `(L − ${HL.fmt(L0)}) ÷ 100`;
      const convTip = A.tier !== 'conceptual' ? '<p class="conv-tip">📏 <strong>100 cm = 1 m</strong> → divide cm by 100 (example: 5 cm = 0.05 m)</p>' : '';
      return A.title(`Pull ${cnt === 3 ? '3 bands side-by-side' : '1 band'} to ${HL.fmt(F3)} N.`)
        + `<p class="task-body">Hold steady at <strong>${HL.fmt(F3)} N</strong>, read total length L on your ruler, and enter the stretch in <strong>${unit}</strong>:</p>`
        + convTip
        + `<div class="rec-grid">
            ${A.recInput('L', '<span class="hl-x-text">Total length L</span>', 'cm', 'on ruler')}
            ${A.recInput('x', '<span class="hl-x-text">Stretch x_real</span>', unit, subHint)}
          </div>`
        + A.fbHTML()
        + A.actions(A.btn('btnRecord', 'Check real measurement', 'btn-primary', d.until));
    },
    bindTask(pg, d) {
      const L0 = A.state.setup.L0 || 7.6;
      const record = () => {
        if (d.done || A.left(d.until)) return;
        const L = HL.parseNum(A.rec.L || ''), x = HL.parseNum(A.rec.x || '');
        if (L === null || x === null) { A.ui.fb = { retry: true, msg: 'Enter both total length L (cm) and measured stretch x_real.' }; return A.renderTask(); }
        if (L > 60) { A.recordMistake('L_mm'); A.ui.fb = { retry: true, msg: 'Read centimeters (cm) on your ruler, not millimeters.' }; return A.renderTask(); }
        if (L <= L0 + 0.2) { A.ui.fb = { retry: true, msg: `Total length L must be bigger than resting L_0 (${HL.fmt(L0)} cm).` }; return A.renderTask(); }
        const off = A.bench && A.bench.check(testF(), L);
        if (off) { A.recordMistake(off.mistake); A.ui.fb = { retry: true, msg: off.msg }; return A.renderTask(); }
        const expCm = L - L0, expM = expCm / 100;
        if (A.tier === 'conceptual') {
          if (Math.abs(x - expCm) > 0.3) {
            A.recordMistake(Math.abs(x - L) <= 0.4 ? 'used_total_L' : 'x_cm_math');
            d.miss = (d.miss || 0) + 1; d.until = A.wait(4 + 3 * d.miss);
            A.ui.fb = { retry: true, msg: `Subtract resting length L_0 (${HL.fmt(L0)} cm) from L to get stretch x in cm.` };
            A.save(); return A.render();
          }
          A.state.testXcm = HL.round(x, 2);
          A.state.testXm = HL.round(x / 100, 3);
        } else {
          if (Math.abs(x - expM) > 0.004) {
            const mId = Math.abs(x - expCm) <= 0.4 ? 'forgot_cm_to_m' : Math.abs(x - L / 100) <= 0.006 ? 'converted_L_not_x' : 'x_m_math';
            A.recordMistake(mId);
            d.miss = (d.miss || 0) + 1; d.until = A.wait(4 + 3 * d.miss);
            A.ui.fb = { retry: true, msg: mId === 'forgot_cm_to_m' ? 'Convert stretch from cm to meters (÷ 100)!' : `Compute x_real = (L − ${HL.fmt(L0)} cm) ÷ 100.` };
            A.save(); return A.render();
          }
          A.state.testXm = HL.round(x, 3);
          A.state.testXcm = HL.round(x * 100, 1);
        }
        A.state.testF = testF();
        d.done = true; d.until = 0; A.ui.fb = null; A.rec = {};
        const q = predQ();
        const predVal = A.tier === 'conceptual' ? (A.state.predXcm || 0) : (A.state.predXm || 0);
        const ok = Math.abs(predVal - q.target) <= Math.max(A.tier === 'conceptual' ? 0.6 : 0.008, 0.14 * q.target);
        A.recordTry('p_predict', ok);
        if (!ok) A.recordMistake('prediction_missed');
        A.save(); A.render();
      };
      A.on('btnRecord', record);
      A.bindRec(record);
      A.on('btnRetest', () => { d.done = false; d.accepted = false; A.save(); A.render(); });
      A.on('btnAcceptReal', () => { d.accepted = true; A.advance(); });
      A.on('btnFixPred', () => {
        const p = A.d('p_predict'); delete p.ok; delete p.val;
        delete d.done; A.state.testXm = null; A.state.testXcm = null;
        A.goBack();
      });
    }
  };
})();
