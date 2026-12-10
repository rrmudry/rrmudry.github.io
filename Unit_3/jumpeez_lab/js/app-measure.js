// Jumpeez Pop-Up Energy Lab — Part 2: Measure 5 washer calibration trials (0–4 washers, 3 pops averaged per trial).
(function () {
  const A = window.JLApp, JL = window.JL, Scene = window.Scene;

  A.kinds.trial = {
    enter: pg => {
      const idx = pg.n - 1;
      const row = A.state.trials[idx];
      const s = A.state.setup || {};
      const estG = s.m_base_g ? (s.m_base_g + (pg.washers || 0) * (s.m_washer_g || 0)) : null;
      A.rec = {
        m_g:      row ? JL.fmt(row.m_g) : '',
        h1_cm:    row ? JL.fmt(row.pops[0]) : '',
        h2_cm:    row ? JL.fmt(row.pops[1]) : '',
        h3_cm:    row ? JL.fmt(row.pops[2]) : '',
        h_avg_cm: row ? JL.fmt(row.h_avg_cm, 1) : '',
        h_m:      row ? JL.fmt(row.h_m, 3) : ''
      };
      A.ui.estG = estG;
    },
    scene: pg => {
      const idx = pg.n - 1;
      const row = A.state.trials[idx];
      const info = JL.HW.TRIALS[idx];
      return Scene.benchScene({
        mode: 'jump',
        masses: Math.min(4, pg.washers || 0),
        h_m: row ? row.h_m : 0,
        label: `Trial ${pg.n}: ${info.label}`
      });
    },
    task: (pg, d) => {
      const idx = pg.n - 1;
      const info = JL.HW.TRIALS[idx];
      const row = A.state.trials[idx];
      const done = !!d.ok && !!row;
      const wCount = pg.washers || 0;
      const estSub = wCount === 0 ? 'Jumpee + Rivet (base)' : `Base + ${wCount} washer${wCount > 1 ? 's' : ''}`;
      const fields = `<div class="rec-col">
        ${A.recInput('m_g',      'Total mass', 'g', estSub, 'rec-mass')}
        ${A.recInput('h1_cm',    'Pop 1 height', 'cm', 'Top of head on meter stick')}
        ${A.recInput('h2_cm',    'Pop 2 height', 'cm', 'Top of head on meter stick')}
        ${A.recInput('h3_cm',    'Pop 3 height', 'cm', 'Top of head on meter stick')}
        ${A.recInput('h_avg_cm', 'Average height', 'cm', '(Pop 1 + Pop 2 + Pop 3) ÷ 3', 'rec-avg')}
        ${A.recInput('h_m',      'Convert to meters (m)', 'm', 'Divide average cm by 100', 'rec-conv')}
      </div>`;
      return `${A.title(`Trial ${pg.n} of 5: ${info.label}`)}
        <p class="task-sub">Slide <strong>${wCount} washer${wCount === 1 ? '' : 's'}</strong> onto the pop rivet, calculate the total mass (base + washers), pop 3 times beside the 2 stacked meter sticks, average, and convert to meters.</p>
        ${fields}
        ${done ? A.okNote(`Saved Trial ${pg.n}: m = ${JL.fmt(row.m_g, 1)} g, h = ${JL.fmt(row.h_m, 3)} m.`) : A.fbHTML()}
        ${A.actions(done ? `<button type="button" class="btn-secondary" id="btnCheckTrial">Update Trial</button>${A.nextBtn()}` : '<button type="button" class="btn-primary" id="btnCheckTrial">Check & Save Trial</button>')}
        ${done ? '' : A.hintsHTML(['Average = (Pop 1 + Pop 2 + Pop 3) ÷ 3.', 'Convert average height from cm to meters by dividing by 100.'])}`;
    },
    bindTask: (pg, d) => {
      const idx = pg.n - 1;
      const submit = () => {
        const prev = A.state.trials.slice(0, idx);
        const res = JL.auditTrial(A.rec, prev, A.state.setup, pg.washers || 0);
        A.recordTry(`m${pg.n}`, res.ok);
        if (!res.ok) {
          A.recordMistake(res.mistake);
          A.ui.fb = { retry: true, msg: res.msg };
          return A.renderTask();
        }
        A.state.trials[idx] = res.row;
        A.state.graph.eAvg = JL.avgEnergy(A.state.trials);
        d.ok = true;
        A.ui.fb = null;
        A.save(); A.render();
      };
      A.bindRec(submit);
      A.on('btnCheckTrial', submit);
    }
  };
})();
