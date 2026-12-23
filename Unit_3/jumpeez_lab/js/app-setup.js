// Jumpeez Pop-Up Energy Lab — Part 1: Setup (safety check, rivet/washer/Jumpee masses, prediction). The team check-in is in app-team.js.
(function () {
  const A = window.JLApp, JL = window.JL, Scene = window.Scene;

  const CHECKS = [
    'Place the Jumpee flat on the desk right beside 2 meter sticks stacked vertically end-to-end (0 cm on the desk, up to 200 cm).',
    'Slide the washers onto the aluminum pop rivet in the foam head so nothing wobbles off mid-air.',
    'Keep faces and eyes clear above the Jumpee before launching.'
  ];

  A.kinds.safety = {
    scene: () => Scene.benchScene({ mode: 'jump', masses: 1, label: 'Lab Setup: Foam Head + Rivet + Washers + 2 Meter Sticks' }),
    task: () => {
      const saf = A.state.setup.safety || [false, false, false];
      const all = saf.every(Boolean);
      const list = CHECKS.map((txt, i) => `<label class="check-row"><input type="checkbox" data-saf="${i}" ${saf[i] ? 'checked' : ''}><span>${txt}</span></label>`).join('');
      return `${A.title('Check off your lab bench & hardware setup')}
        <div class="task-body"><p>Confirm these three steps with your team before measuring:</p><div class="check-list">${list}</div></div>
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
        team: s.team || '',
        m_jumpee_g: s.m_jumpee_g !== null && s.m_jumpee_g !== undefined ? JL.fmt(s.m_jumpee_g) : '',
        m_screw_g:  s.m_screw_g  !== null && s.m_screw_g  !== undefined ? JL.fmt(s.m_screw_g)  : '',
        m_washer_g: s.m_washer_g !== null && s.m_washer_g !== undefined ? JL.fmt(s.m_washer_g) : '',
        m_base_g:   s.m_base_g   !== null && s.m_base_g   !== undefined ? JL.fmt(s.m_base_g)   : ''
      };
    },
    scene: () => Scene.benchScene({ mode: 'jump', masses: 1, label: 'Record Known Masses: Jumpee, Rivet & 1 Washer (grams)' }),
    task: (pg, d) => {
      const done = !!d.ok;
      const fields = `<div class="rec-grid">
        ${A.recInput('m_jumpee_g', 'Bare Jumpee mass', 'g', 'Foam head + mesh only')}
        ${A.recInput('m_screw_g',  'Rivet mass', 'g', 'Aluminum pop rivet')}
        ${A.recInput('m_washer_g', '1 Washer mass', 'g', 'Mass of one washer')}
        ${A.recInput('m_base_g',   'Base mass (Jumpee + Rivet)', 'g', '0 washers on head', 'rec-mass')}
      </div>`;
      const teamBadge = A.state.setup.team ? `Team <strong>${A.esc(A.state.setup.team)}</strong> — ` : '';
      return `${A.title('Record your Jumpee, rivet & washer masses')}
        <p class="task-sub">Enter the given mass (in grams) for your Jumpee, rivet, and 1 washer, then add Jumpee + Rivet for your base mass. Later, you will subtract this base mass to find your mystery objects!</p>
        ${fields}
        ${done ? A.okNote(`${teamBadge}Base (Jumpee + Rivet) = ${JL.fmt(A.state.setup.m_base_g, 2)} g, 1 Washer = ${JL.fmt(A.state.setup.m_washer_g, 2)} g.`) : A.fbHTML()}
        ${A.actions(done ? `<button type="button" class="btn-secondary" id="btnCheckBase">Update Masses</button>${A.nextBtn()}` : '<button type="button" class="btn-primary" id="btnCheckBase">Save Hardware Masses</button>')}
        ${done ? '' : A.hintsHTML(['Add your bare Jumpee mass + rivet mass to get Base mass (0 washers).'])}`;
    },
    bindTask: (pg, d) => {
      const submit = () => {
        const res = JL.auditSetup(A.rec);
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
    scene: () => Scene.benchScene({ mode: 'jump', masses: 2, label: 'Predict: What happens as you stack on more washers?' }),
    task: (pg, d) => {
      const picked = A.state.prediction;
      const opts = [
        { id: 'higher', label: 'Higher — heavier objects have more energy' },
        { id: 'same',   label: 'The same height — same spring, same jump' },
        { id: 'lower',  label: 'Lower — the same stored energy must lift more mass' }
      ];
      return `${A.title('Predict before you test (ungraded)')}
        <p class="task-sub">As you stack 1, 2, 3, and 4 washers onto the Jumpee’s pop rivet, what will happen to its maximum jump height?</p>
        <div class="opts">${opts.map(o => `<button type="button" class="opt ${picked === o.id ? 'opt-picked' : ''}" data-p0="${o.id}">${o.label}</button>`).join('')}</div>
        ${picked ? A.note('fb-ok', '<strong>Prediction locked in!</strong> Now let’s calibrate with 0 to 4 washers to build your trendline.') : ''}
        ${A.actions(picked ? A.nextBtn('Start Calibrating ▶') : '<button type="button" class="btn-primary" disabled>Pick a prediction first</button>')}`;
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
