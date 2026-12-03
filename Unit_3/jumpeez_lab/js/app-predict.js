// Jumpeez Pop-Up Energy Lab — Part 4: Predict & Test Showdown (mystery mass prediction locked in BEFORE launching).
(function () {
  const A = window.JLApp, JL = window.JL, Scene = window.Scene;
  const eAvg = () => A.state.graph.eAvg || JL.avgEnergy(A.state.trials) || 0.12;

  // Step 1: Weigh the mystery added-mass combo (without launching yet!)
  A.kinds.predMass = {
    enter: () => {
      const t = A.state.test || {};
      A.rec = {
        m_g:  t.m_g  !== null && t.m_g  !== undefined ? JL.fmt(t.m_g) : '',
        m_kg: t.m_kg !== null && t.m_kg !== undefined ? JL.fmt(t.m_kg, 4) : ''
      };
    },
    scene: () => Scene.heightMassGraph({ trials: A.state.trials, plotted: 4, showCurve: true, eAvg: eAvg() }),
    task: (pg, d) => {
      const done = !!d.ok && !!A.state.test.m_kg;
      return `${A.title('Showdown Setup: Weigh your mystery mass combo')}
        <p class="task-sub">Tape a <strong>new mass combo</strong> onto your Jumpee (different from Trials 1–4). <strong>Do NOT launch it yet!</strong> Weigh it on the scale and convert to kilograms.</p>
        <div class="rec-grid">
          ${A.recInput('m_g',  'Mystery total mass', 'g', 'Read digital scale')}
          ${A.recInput('m_kg', 'Mystery total mass (kg)', 'kg', 'Divide grams by 1,000')}
        </div>
        ${done ? A.okNote(`Mystery mass recorded: m_test = ${JL.fmt(A.state.test.m_kg, 4)} kg. Now predict how high it will jump before launching!`) : A.fbHTML()}
        ${A.actions(done ? A.nextBtn() : '<button type="button" class="btn-primary" id="btnCheckPM">Save Mystery Mass</button>')}
        ${done ? '' : A.hintsHTML(['Divide grams by 1,000 to convert to kg (example: 30 g = 0.030 kg).'])}`;
    },
    bindTask: (pg, d) => {
      const submit = () => {
        const mg = JL.parseNum(A.rec.m_g), mkg = JL.parseNum(A.rec.m_kg);
        if (mg === null || mkg === null) { A.ui.fb = { retry: true, msg: 'Enter both grams and kilograms first.' }; return A.renderTask(); }
        if (mg < JL.HW.MASS_MIN_G || mg > JL.HW.MASS_MAX_G) { A.ui.fb = { retry: true, msg: `Mass (${JL.fmt(mg)} g) is outside expected lab range.` }; return A.renderTask(); }
        if (JL.close(mkg, mg, 0.05, 0.1) && mg >= 1) { A.recordMistake('g_not_kg'); A.ui.fb = { retry: true, msg: 'Divide grams by 1,000 for kilograms!' }; return A.renderTask(); }
        if (!JL.close(mkg, mg / 1000, 0.03, 0.0005)) { A.recordMistake('g_to_kg'); A.ui.fb = { retry: true, msg: `Check your g → kg conversion: ${JL.fmt(mg)} ÷ 1,000.` }; return A.renderTask(); }
        A.state.test.m_g = Number(mg.toFixed(2));
        A.state.test.m_kg = Number(mkg.toFixed(4));
        d.ok = true; A.ui.fb = null; A.save(); A.render();
      };
      A.bindRec(submit);
      A.on('btnCheckPM', submit);
    }
  };

  // Step 2: Calculate & lock in predicted peak height BEFORE launching
  function qPred() {
    const E = eAvg();
    const m = A.state.test.m_kg || 0.03;
    const want = JL.predictHeight(E, m);
    return {
      ask: `Predict your mystery Jumpee's peak height BEFORE launching! Use your average energy (E_total = ${JL.fmt(E, 3)} J) and m_test = ${JL.fmt(m, 4)} kg.`,
      formula: A.tier === 'conceptual'
        ? `Read h from Graph A at m = ${JL.fmt(m, 4)} kg, or use h = E_total ÷ (m × 10)`
        : 'h_predicted = E_total ÷ (m_test × g)   (g = 10 m/s²)',
      sym: 'h_pred', unit: 'm', want, abs: 0.025, rel: 0.06,
      calc: A.tier !== 'conceptual', needs: { op: true },
      hints: [
        `First multiply m_test × g = ${JL.fmt(m, 4)} × 10 = ${JL.fmt(m * 10, 4)} N.`,
        `Then divide: ${JL.fmt(E, 3)} ÷ (${JL.fmt(m, 4)} × 10) = ${JL.fmt(want, 2)} m.`
      ],
      okMsg: `Prediction locked in: h_pred = ${JL.fmt(want, 2)} m! Share your prediction in class discussion before you launch.`
    };
  }
  A.kinds.predHeight = {
    calc: () => (A.d().ok || A.tier === 'conceptual' ? null : qPred()),
    scene: () => {
      const m = A.state.test.m_kg || 0.03;
      return Scene.heightMassGraph({
        trials: A.state.trials, plotted: 4, showCurve: true, eAvg: eAvg(),
        testPt: A.d().ok ? { m, h_pred: A.state.test.h_pred_m } : null
      });
    },
    task: (pg, d) => A.qHTML(qPred(), d, { next: A.nextBtn('Launch Live & Test ▶') }),
    bindTask: (pg, d) => {
      A.on('btnCheck', () => A.checkQ(qPred(), d, 'p_calc', {
        onOk: v => { A.state.test.h_pred_m = Number(v.toFixed(3)); }
      }));
      A.on('btnNew', () => { d.bad = null; A.ui.fb = null; A.render(); });
    }
  };

  // Step 3: Launch live 3 times, record h_actual, see Predicted vs Actual & % diff
  A.kinds.testLaunch = {
    enter: () => {
      const t = A.state.test || {};
      A.rec = {
        h_cm: t.h_actual_m ? JL.fmt(t.h_actual_m * 100, 1) : '',
        h_m:  t.h_actual_m ? JL.fmt(t.h_actual_m, 3) : ''
      };
    },
    scene: () => Scene.benchScene({
      mode: 'jump', masses: 3,
      h_pred: A.state.test.h_pred_m || 0.4,
      h_m: A.state.test.h_actual_m || 0,
      label: 'Live Test: Predicted vs. Actual Peak Height'
    }),
    task: (pg, d) => {
      const t = A.state.test;
      const done = !!d.ok && !!t.h_actual_m;
      const errTxt = done ? `Predicted: <strong>${JL.fmt(t.h_pred_m, 2)} m</strong> · Actual: <strong>${JL.fmt(t.h_actual_m, 2)} m</strong> · Difference: <strong>${JL.fmt(t.pctErr, 1)}%</strong>` : '';
      return `${A.title('Launch live and compare with your prediction!')}
        <p class="task-sub">Pop your mystery Jumpee 3 times beside the meter stick, average the height, and enter your actual result below.</p>
        <div class="rec-grid">
          ${A.recInput('h_cm', 'Actual average height', 'cm', 'Average of 3 pops')}
          ${A.recInput('h_m',  'Actual average height (m)', 'm', 'Divide cm by 100')}
        </div>
        ${done ? A.okNote(`${errTxt}<br>Notice how close energy conservation got! Small differences come from air drag, sound, and mesh friction.`) : A.fbHTML()}
        ${A.actions(done ? A.nextBtn('Finish Predict & Test ▶') : '<button type="button" class="btn-primary" id="btnCheckTest">Record Live Result</button>')}
        ${done ? '' : A.hintsHTML(['Divide your average height in cm by 100 to convert to meters.'])}`;
    },
    bindTask: (pg, d) => {
      const submit = () => {
        const hcm = JL.parseNum(A.rec.h_cm), hm = JL.parseNum(A.rec.h_m);
        if (hcm === null || hm === null) { A.ui.fb = { retry: true, msg: 'Enter both cm and meters first.' }; return A.renderTask(); }
        if (hcm < JL.HW.HEIGHT_MIN_CM || hcm > JL.HW.HEIGHT_MAX_CM) { A.ui.fb = { retry: true, msg: `Height (${JL.fmt(hcm)} cm) looks outside meter-stick range.` }; return A.renderTask(); }
        if (JL.close(hm, hcm, 0.05, 0.1) && hcm >= 4) { A.recordMistake('cm_not_m'); A.ui.fb = { retry: true, msg: 'Divide cm by 100 to get meters!' }; return A.renderTask(); }
        if (!JL.close(hm, hcm / 100, 0.03, 0.01)) { A.recordMistake('cm_to_m'); A.ui.fb = { retry: true, msg: `Check cm → m: ${JL.fmt(hcm)} ÷ 100.` }; return A.renderTask(); }
        A.state.test.h_actual_m = Number(hm.toFixed(3));
        A.state.test.pctErr = Number(JL.pctDiff(A.state.test.h_pred_m || hm, hm).toFixed(1));
        d.ok = true; A.ui.fb = null; A.save(); A.render();
      };
      A.bindRec(submit);
      A.on('btnCheckTest', submit);
    }
  };
})();
