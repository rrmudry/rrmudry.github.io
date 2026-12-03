// Jumpeez Pop-Up Energy Lab — Part 1: Setup (safety check, baseline compression x & mass m_0, ungraded prediction).
(function () {
  const A = window.JLApp, JL = window.JL, Scene = window.Scene;

  const CHECKS = [
    'Place the Jumpee on a flat desk right beside a vertical meter stick (0 cm on the desk).',
    'Keep faces and eyes clear from directly above the Jumpee before releasing.',
    'Zero/tare the digital scale before weighing your Jumpee and added masses.'
  ];

  A.kinds.safety = {
    scene: () => Scene.benchScene({ mode: 'jump', label: 'Lab Bench Setup: Flat Desk + Vertical Meter Stick' }),
    task: () => {
      const saf = A.state.setup.safety || [false, false, false];
      const all = saf.every(Boolean);
      const list = CHECKS.map((txt, i) => `<label class="check-row"><input type="checkbox" data-saf="${i}" ${saf[i] ? 'checked' : ''}><span>${txt}</span></label>`).join('');
      return `${A.title('Check off your lab bench setup')}
        <div class="task-body"><p>Confirm these three steps with your partner before launching:</p><div class="check-list">${list}</div></div>
        ${A.actions(all ? A.nextBtn() : '<button type="button" class="btn-primary" disabled>Check all 3 boxes first</button>')}`;
    },
    bindTask: () => {
      document.querySelectorAll('#taskCard [data-saf]').forEach(cb => cb.addEventListener('change', () => {
        A.state.setup.safety[Number(cb.dataset.saf)] = cb.checked;
        A.save(); A.renderTask();
      }));
    }
  };

  A.kinds.baseline = {
    enter: () => {
      const s = A.state.setup;
      A.rec = {
        L0_cm: s.L0_cm !== null ? JL.fmt(s.L0_cm) : '',
        Lc_cm: s.Lc_cm !== null ? JL.fmt(s.Lc_cm) : '',
        x_cm:  s.x_cm  !== null ? JL.fmt(s.x_cm)  : '',
        x_m:   s.x_m   !== null ? JL.fmt(s.x_m)   : '',
        m0_g:  s.m0_g  !== null ? JL.fmt(s.m0_g)  : '',
        m0_kg: s.m0_kg !== null ? JL.fmt(s.m0_kg) : ''
      };
    },
    scene: () => Scene.benchScene({ mode: 'compress', L0: A.state.setup.L0_cm || 9.0, Lc: A.state.setup.Lc_cm || 4.0 }),
    task: (pg, d) => {
      const done = !!d.ok;
      const fields = `<div class="rec-grid">
        ${A.recInput('L0_cm', 'Resting height, L_0', 'cm', 'Standing tall on desk')}
        ${A.recInput('Lc_cm', 'Compressed height, L_c', 'cm', 'Pressed flat to launch')}
        ${A.recInput('x_cm',  'Compression, x = L_0 − L_c', 'cm', 'Subtract L_0 − L_c')}
        ${A.recInput('x_m',   'Compression, x (meters)', 'm', 'Divide cm by 100')}
        ${A.recInput('m0_g',  'Bare Jumpee mass, m_0', 'g', 'Read digital scale')}
        ${A.recInput('m0_kg', 'Bare Jumpee mass, m_0 (kg)', 'kg', 'Divide grams by 1,000')}
      </div>`;
      return `${A.title('Measure your bare Jumpee')}
        <p class="task-sub">Use your ruler and digital scale, then convert to SI units (m and kg).</p>
        ${fields}
        ${done ? A.okNote(`Baseline locked in: x = ${JL.fmt(A.state.setup.x_m, 3)} m, m_0 = ${JL.fmt(A.state.setup.m0_kg, 4)} kg.`) : A.fbHTML()}
        ${A.actions(done ? A.nextBtn() : '<button type="button" class="btn-primary" id="btnCheckBase">Check measurements</button>')}
        ${done ? '' : A.hintsHTML(['To convert cm → m, divide by 100 (example: 5 cm = 0.05 m).', 'To convert g → kg, divide by 1,000 (example: 10 g = 0.010 kg).'])}`;
    },
    bindTask: (pg, d) => {
      const submit = () => {
        const res = JL.auditBaseline(A.rec);
        A.recordTry('s_base', res.ok);
        if (!res.ok) {
          A.recordMistake(res.mistake);
          A.ui.fb = { retry: true, msg: res.msg };
          return A.renderTask();
        }
        Object.assign(A.state.setup, res.data);
        d.ok = true;
        A.ui.fb = null;
        A.save(); A.render();
      };
      A.bindRec(submit);
      A.on('btnCheckBase', submit);
    }
  };

  A.kinds.pred0 = {
    scene: () => Scene.benchScene({ mode: 'jump', masses: 2, label: 'Predict: What happens when you add mass?' }),
    task: (pg, d) => {
      const picked = A.state.prediction;
      const opts = [
        { id: 'higher', label: 'Higher — heavier objects have more energy' },
        { id: 'same',   label: 'The same height — same spring, same jump' },
        { id: 'lower',  label: 'Lower — the same stored energy must lift more mass' }
      ];
      return `${A.title('Predict before you test (ungraded)')}
        <p class="task-sub">When you tape extra mass onto your Jumpee and compress it the same amount, what will happen to its peak jump height?</p>
        <div class="opts">${opts.map(o => `<button type="button" class="opt ${picked === o.id ? 'opt-picked' : ''}" data-p0="${o.id}">${o.label}</button>`).join('')}</div>
        ${picked ? A.note('fb-ok', '<strong>Prediction locked in!</strong> Now let’s collect real data across 4 mass trials to test it.') : ''}
        ${A.actions(picked ? A.nextBtn('Start Measuring ▶') : '<button type="button" class="btn-primary" disabled>Pick a prediction first</button>')}`;
    },
    bindTask: (pg, d) => {
      document.querySelectorAll('#taskCard [data-p0]').forEach(b => b.addEventListener('click', () => {
        A.state.prediction = b.dataset.p0;
        d.ok = true;
        A.save(); A.renderTask();
      }));
    }
  };
})();
