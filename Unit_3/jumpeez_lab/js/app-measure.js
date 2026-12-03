// Jumpeez Pop-Up Energy Lab — Part 2: Measure 4 mass configurations (3 pops averaged per trial).
(function () {
  const A = window.JLApp, JL = window.JL, Scene = window.Scene;

  A.kinds.trial = {
    enter: pg => {
      const idx = pg.n - 1;
      const row = A.state.trials[idx];
      const baseM = idx === 0 && A.state.setup.m0_g ? A.state.setup.m0_g : null;
      const baseKg = idx === 0 && A.state.setup.m0_kg ? A.state.setup.m0_kg : null;
      A.rec = {
        m_g:      row ? JL.fmt(row.m_g) : (baseM !== null ? JL.fmt(baseM) : ''),
        m_kg:     row ? JL.fmt(row.m_kg, 4) : (baseKg !== null ? JL.fmt(baseKg, 4) : ''),
        h1_cm:    row ? JL.fmt(row.pops[0]) : '',
        h2_cm:    row ? JL.fmt(row.pops[1]) : '',
        h3_cm:    row ? JL.fmt(row.pops[2]) : '',
        h_avg_cm: row ? JL.fmt(row.h_avg_cm, 1) : '',
        h_m:      row ? JL.fmt(row.h_m, 3) : ''
      };
    },
    scene: pg => {
      const idx = pg.n - 1;
      const row = A.state.trials[idx];
      const info = JL.HW.TRIALS[idx];
      return Scene.benchScene({
        mode: 'jump',
        masses: idx,
        h_m: row ? row.h_m : 0,
        label: `Trial ${pg.n}: ${info.label}`
      });
    },
    task: (pg, d) => {
      const idx = pg.n - 1;
      const info = JL.HW.TRIALS[idx];
      const row = A.state.trials[idx];
      const done = !!d.ok && !!row;
      const fields = `<div class="rec-grid">
        ${A.recInput('m_g',      'Total mass on scale', 'g', idx === 0 ? 'Bare Jumpee' : `Jumpee + ${idx} mass${idx > 1 ? 'es' : ''}`)}
        ${A.recInput('m_kg',     'Total mass (kg)', 'kg', 'Divide grams by 1,000')}
        ${A.recInput('h1_cm',    'Pop 1 height', 'cm', 'Read peak on meter stick')}
        ${A.recInput('h2_cm',    'Pop 2 height', 'cm', 'Read peak on meter stick')}
        ${A.recInput('h3_cm',    'Pop 3 height', 'cm', 'Read peak on meter stick')}
        ${A.recInput('h_avg_cm', 'Average height', 'cm', '(Pop 1 + Pop 2 + Pop 3) ÷ 3')}
        ${A.recInput('h_m',      'Average height (m)', 'm', 'Divide cm by 100')}
      </div>`;
      return `${A.title(`Trial ${pg.n} of 4: ${info.label}`)}
        <p class="task-sub">Weigh the Jumpee, pop it 3 times beside the meter stick, average the 3 peaks, and convert to meters.</p>
        ${fields}
        ${done ? A.okNote(`Saved Trial ${pg.n}: m = ${JL.fmt(row.m_kg, 4)} kg, h = ${JL.fmt(row.h_m, 3)} m.`) : A.fbHTML()}
        ${A.actions(done ? A.nextBtn() : '<button type="button" class="btn-primary" id="btnCheckTrial">Check & Save Trial</button>')}
        ${done ? '' : A.hintsHTML(['Average = (Pop 1 + Pop 2 + Pop 3) ÷ 3.', 'Convert grams to kg (÷ 1,000) and cm to meters (÷ 100).'])}`;
    },
    bindTask: (pg, d) => {
      const idx = pg.n - 1;
      const submit = () => {
        const prev = A.state.trials.slice(0, idx);
        const res = JL.auditTrial(A.rec, prev);
        A.recordTry(`m${pg.n}`, res.ok);
        if (!res.ok) {
          A.recordMistake(res.mistake);
          A.ui.fb = { retry: true, msg: res.msg };
          return A.renderTask();
        }
        A.state.trials[idx] = res.row;
        d.ok = true;
        A.ui.fb = null;
        A.save(); A.render();
      };
      A.bindRec(submit);
      A.on('btnCheckTrial', submit);
    }
  };
})();
