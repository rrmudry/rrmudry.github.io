// Rubber Band Stretch Lab — Part 1: Setup (safety checklist, spring scale picker, resting L_0, ungraded prediction).
(function () {
  const A = window.HLApp, { $, esc } = A, HL = window.HL, Scene = window.Scene;

  // 1. Bench & safety checklist
  const CHECKS = [
    'Loop 1 Size #18 rubber band on your anchor and gently pre-stretch it 3 times.',
    'Hold your spring scale flat along the ruler and check that it reads 0 N with no pull.',
    'Safety rule: NEVER let go of a stretched rubber band — always ease it back to 0 N.'
  ];
  A.kinds.checklist = {
    scene: () => Scene.safetyScene(),
    task() {
      const done = A.state.setup.safety || [false, false, false];
      const all = done.every(Boolean);
      const list = CHECKS.map((txt, i) => `<label class="check-item ${done[i] ? 'checked' : ''}"><input type="checkbox" data-chk="${i}" ${done[i] ? 'checked' : ''}><span>${txt}</span></label>`).join('');
      return A.title('Prepare your bench and check safety.')
        + '<p class="task-body">Check off each step with your partner before measuring:</p>'
        + `<div class="check-list">${list}</div>`
        + (all ? A.okNote('Your bench is ready!') : '')
        + A.actions(all ? A.nextBtn() : '<button type="button" class="btn-primary" disabled>Check all 3 boxes to continue</button>');
    },
    bindTask() {
      document.querySelectorAll('#taskCard [data-chk]').forEach(cb => cb.addEventListener('change', () => {
        const idx = Number(cb.dataset.chk);
        A.state.setup.safety[idx] = cb.checked;
        A.save(); A.render();
      }));
    }
  };

  // 2. Choose spring scale range (0-5 N, 0-10 N, or 0-20 N)
  A.kinds.scale = {
    scene: () => Scene.scalePickerScene(A.state.setup.scaleMax),
    bindStage() {
      document.querySelectorAll('#stage [data-scale]').forEach(el => el.addEventListener('click', () => {
        A.state.setup.scaleMax = Number(el.dataset.scale);
        A.save(); A.render();
      }));
    },
    task() {
      const sc = A.state.setup.scaleMax;
      const btns = [
        [5, '0 – 5 N', 'Best for 1 band'],
        [10, '0 – 10 N', 'Standard scale'],
        [30, '0 – 30 N', 'Heavy-duty scale']
      ].map(([v, lbl, sub]) => `<button type="button" class="scale-btn ${sc === v ? 'on' : ''}" data-scale-btn="${v}"><strong>${lbl}</strong><small>${sub}</small></button>`).join('');
      return A.title('Which spring scale is at your table?')
        + '<p class="task-body">Look at the Newtons (N) side of your scale and pick its maximum reading. This keeps your stretch targets inside a safe, readable range.</p>'
        + `<div class="scale-cards">${btns}</div>`
        + (sc ? A.okNote(`Selected <strong>0 – ${sc} N</strong> scale. Gentle 1-band pull forces: ${HL.targetsFor(sc).one.join(', ')} N (safe on any #18 band).`) : '')
        + A.actions(sc ? A.nextBtn() : '<button type="button" class="btn-primary" disabled>Tap your scale above</button>');
    },
    bindTask() {
      document.querySelectorAll('#taskCard [data-scale-btn]').forEach(b => b.addEventListener('click', () => {
        A.state.setup.scaleMax = Number(b.dataset.scaleBtn);
        A.save(); A.render();
      }));
    }
  };

  // 3. Measure resting length L_0 at 0 N
  A.kinds.l0 = {
    enter(pg, d) { if (A.state.setup.L0) d.ok = true; },
    scene: () => Scene.l0Scene(A.state.setup.L0),
    task(pg, d) {
      const L0 = A.state.setup.L0;
      const val = L0 ? HL.fmt(L0) : A.ui.draft;
      return A.title('Measure your rubber band’s resting length L_0.')
        + '<p class="task-body">' + (window.Site.virtual ? 'The left end is at <strong>0 cm</strong> and the scale reads <strong>0 N</strong>. Read the right end of the band in <strong>cm</strong>. The close-up shows millimeter marks.' : 'Line the left end up with <strong>0 cm</strong>. Pull just enough to remove slack (the spring scale still reads <strong>0 N</strong>), and read its length in <strong>cm</strong>.') + '</p>'
        + `<label class="ans-row"><span class="ans-sym hl-x-text">L_0 =</span><input id="answer" type="text" inputmode="decimal" autocomplete="off" value="${esc(val)}" ${d.ok ? '' : ''}><span class="ans-unit">cm</span></label>`
        + (d.ok ? A.okNote(`Resting length recorded: <strong>L_0 = ${HL.fmt(L0)} cm</strong>. Every trial will subtract L_0 so we only count how far the band <em>stretched</em>.`) : A.fbHTML())
        + A.actions(d.ok ? `<button type="button" class="btn-secondary" id="btnEditL0">Change L_0</button>${A.nextBtn()}` : A.btn('btnCheck', 'Save L_0', 'btn-primary', d.until))
        + (d.ok ? '' : A.hintsHTML(['Read the centimeter (cm) numbers on your ruler, not millimeters.', (window.Site.virtual ? 'This' : 'A resting Size #18') + ' rubber band is usually around 7 to 9 cm long.']));
    },
    bindTask(pg, d) {
      const submit = () => {
        if (A.left(d.until)) return;
        const res = HL.checkL0(A.ui.draft);
        if (res.mistake === 'blank') { A.ui.fb = { retry: true, msg: res.msg }; return A.renderTask(); }
        A.recordTry(pg.id, res.ok);
        if (!res.ok) {
          A.recordMistake(res.mistake);
          d.miss = (d.miss || 0) + 1;
          d.until = A.wait(Math.min(16, 3 + 3 * d.miss));
          A.ui.fb = { retry: true, msg: res.msg };
          A.save(); return A.render();
        }
        A.state.setup.L0 = res.val;
        d.ok = true; d.until = 0; A.ui.fb = null; A.ui.draft = '';
        A.save(); A.render();
      };
      A.on('btnCheck', submit);
      A.on('btnEditL0', () => { d.ok = false; A.ui.draft = String(A.state.setup.L0 || ''); A.state.setup.L0 = null; A.save(); A.render(); });
    }
  };

  // 4. Ungraded prediction: 1 band vs. 2 bands side-by-side
  const PREDS = [
    ['same', 'About the same force (about 2 N)'],
    ['double', 'About twice as much force (about 4 N)'],
    ['half', 'About half as much force (about 1 N)']
  ];
  A.kinds.choose = {
    scene: () => Scene.predictCompareScene(),
    task() {
      const picked = A.state.prediction;
      const opts = PREDS.map(([id, lbl]) => `<button type="button" class="opt ${picked === id ? 'opt-picked' : ''}" data-pick="${id}">${lbl}</button>`).join('');
      return A.title('Predict: what happens with 2 bands side-by-side?')
        + '<p class="task-body">Suppose 1 rubber band takes <strong>2 N</strong> to stretch 10 cm. If you hook <strong>2 identical bands side-by-side</strong> and stretch them the same 10 cm, how much force will the scale show?</p>'
        + `<div class="opts">${opts}</div>`
        + (picked ? A.okNote(`Prediction saved! You will test this ${window.Site.virtual ? '' : 'with your real rubber bands '}in the next part.`) : '')
        + A.actions(picked ? A.nextBtn('Start Measuring ▶') : '<button type="button" class="btn-primary" disabled>Pick a prediction above</button>');
    },
    bindTask() {
      document.querySelectorAll('#taskCard [data-pick]').forEach(b => b.addEventListener('click', () => {
        A.state.prediction = b.dataset.pick;
        A.save(); A.render();
      }));
    }
  };
})();
