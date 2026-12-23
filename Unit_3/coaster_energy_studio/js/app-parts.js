// Roller Coaster Energy Lab — Guided Parts 1..4 (Observe, 4-Station Ledger, Hills & Friction, Mass & Speed).
(function () {
  const Site = window.Site, A = window.CEApp, CE = window.CE, C3D = () => window.Coaster3D;
  const baseCfg = () => ({ m: A.state.rig.m, hA: A.state.rig.hA, hC: A.state.rig.hC, hD: A.state.rig.hD, friction: false, fricDrop: A.state.rig.fricDrop });

  // ================= PART 1: OBSERVE & PREDICT =================
  A.kinds.obs_ke = {
    scene: () => C3D().parkAt(CE.STATION_U.A, baseCfg()),
    ctl: () => '<button type="button" class="btn-step" id="btnLaunchRide">🚀 Launch Coaster Ride</button><span class="ctl-note">Watch the purple PE_g and blue KE bars as the car drops into Valley B!</span>',
    bindStage: (pg, d) => {
      A.on('btnLaunchRide', () => {
        C3D().runRide({
          cfg: baseCfg(),
          onFrame: st => A.updateHud(st),
          onDone: () => { d.ran = true; A.save(); A.renderTask(); }
        });
      });
    },
    task: (pg, d) => {
      const done = !!d.ok;
      const opts = [
        { id: 'bottom', label: 'At Valley B (lowest point) — gravitational PE_g turned into motion energy (KE).' },
        { id: 'topA',   label: 'At the very top of Start Hill A (before release).' },
        { id: 'same',   label: 'KE stays the same at every height on the track.' }
      ];
      return `${A.title('Watch gravitational energy turn into motion!')}
        <p class="task-sub">Press <strong>Launch Coaster Ride</strong> in the 3D park and watch both the speed and the live energy bars on the top right.</p>
        ${d.ran ? '<p class="task-sub"><strong>Where was the coaster’s Kinetic Energy (KE) the largest?</strong></p>' : '<p class="feedback fb-retry">Launch the 3D coaster ride first to observe the energy transformation.</p>'}
        ${d.ran ? `<div class="opts">${opts.map(o => `<button type="button" class="opt ${d.pick === o.id ? 'opt-picked' : ''}" data-opt="${o.id}" ${done ? 'disabled' : ''}>${o.label}</button>`).join('')}</div>` : ''}
        ${done ? A.okNote('Right! As height h drops to 0 m in Valley B, all PE_g transforms into KE and speed reaches its maximum.') : A.fbHTML()}
        ${A.actions(done ? A.nextBtn() : '')}`;
    },
    bindTask: (pg, d) => {
      document.querySelectorAll('#taskCard [data-opt]').forEach(b => b.addEventListener('click', () => {
        d.pick = b.dataset.opt;
        const ok = b.dataset.opt === 'bottom';
        A.recordTry('l_ride', ok);
        if (ok) { d.ok = true; A.ui.fb = null; A.save(); A.renderTask(); }
        else { A.recordMistake('obs_ke'); A.ui.fb = { retry: true, msg: 'Watch the blue KE bar and the speed readout as the coaster drops into Valley B (0 m).' }; A.renderTask(); }
      }));
    }
  };

  A.kinds.obs_total = {
    scene: () => C3D().parkAt(CE.STATION_U.C, baseCfg()),
    ctl: () => ['A', 'B', 'C', 'D'].map(k => `<button type="button" class="btn-test" data-st="${k}">Move to ${k}</button>`).join('') + '<span class="ctl-spacer"></span><button type="button" class="btn-step" id="btnLaunchRide">🚀 Full Ride</button>',
    bindStage: (pg, d) => {
      document.querySelectorAll('#stageCtl [data-st]').forEach(b => b.addEventListener('click', () => {
        C3D().parkAt(CE.STATION_U[b.dataset.st], baseCfg());
        A.updateHud();
        d.checked = true; A.renderTask();
      }));
      A.on('btnLaunchRide', () => C3D().runRide({ cfg: baseCfg(), onFrame: st => A.updateHud(st) }));
    },
    task: (pg, d) => {
      const done = !!d.ok;
      const opts = [
        { id: 'tot', label: 'Total Energy (PE_g + KE) stays constant the entire ride.' },
        { id: 'pe',  label: 'Gravitational Potential Energy (PE_g) stays constant.' },
        { id: 'v',   label: 'Speed (v) stays constant at every hill and valley.' }
      ];
      return `${A.title('Compare all 4 stations: What stays constant?')}
        <p class="task-sub">Click <strong>Move to A, B, C, D</strong> above and compare the purple (PE_g), blue (KE), and green (Total) bars at each station.</p>
        <div class="opts">${opts.map(o => `<button type="button" class="opt ${d.pick === o.id ? 'opt-picked' : ''}" data-opt="${o.id}" ${done ? 'disabled' : ''}>${o.label}</button>`).join('')}</div>
        ${done ? A.okNote('Energy is never created or destroyed — PE_g and KE trade back and forth, but PE_g + KE = E_total stays constant!') : A.fbHTML()}
        ${A.actions(done ? A.nextBtn() : '')}`;
    },
    bindTask: (pg, d) => {
      document.querySelectorAll('#taskCard [data-opt]').forEach(b => b.addEventListener('click', () => {
        d.pick = b.dataset.opt;
        const ok = b.dataset.opt === 'tot';
        A.recordTry('l_total', ok);
        if (ok) { d.ok = true; A.ui.fb = null; A.save(); A.renderTask(); }
        else { A.recordMistake('obs_tot'); A.ui.fb = { retry: true, msg: 'Check the green Total bar at A, B, C, and D — PE_g and KE go up and down, while Total stays constant!' }; A.renderTask(); }
      }));
    }
  };

  A.kinds.pred_hill = {
    scene: () => {
      const r = A.state.rig;
      C3D().parkAt(CE.STATION_U.A, { m: r.m, hA: r.hA, hC: r.hC, hD: r.hA + 6, friction: false });
    },
    ctl: () => '<span class="ctl-note">Prediction · Look at Start Hill A vs. taller Finish Hill D</span>',
    task: (pg, d) => {
      const r = A.state.rig;
      const picked = d.pick;
      const opts = [
        { id: 'clear', label: `Speed gained in the valley carries the coaster over the ${r.hA + 6} m hill.` },
        { id: 'stall', label: `The coaster climbs back up to ${r.hA} m, stops, and rolls backward.` },
        { id: 'mass',  label: `The coaster only clears the ${r.hA + 6} m hill if we load heavier riders into the cars.` }
      ];
      return `${A.title(`Predict before you test${Site.graded ? ' (ungraded)' : ''}`)}
        <p class="task-sub">Look at the 3D track: Start Hill A is <strong>${r.hA} m</strong> tall, and Finish Hill D is taller (<strong>${r.hA + 6} m</strong>). With no engine, what will happen?</p>
        <div class="opts">${opts.map(o => `<button type="button" class="opt ${picked === o.id ? 'opt-picked' : ''}" data-opt="${o.id}">${o.label}</button>`).join('')}</div>
        ${picked ? A.okNote('Prediction saved! Next, let’s measure exact Joules across Stations A, B, C, and D.') : ''}
        ${A.actions(picked ? A.nextBtn('Start Energy Ledger ▶') : '<button type="button" class="btn-primary" disabled>Pick a prediction first</button>')}`;
    },
    bindTask: (pg, d) => {
      document.querySelectorAll('#taskCard [data-opt]').forEach(b => b.addEventListener('click', () => {
        d.pick = b.dataset.opt;
        d.ok = true;
        A.save(); A.renderTask();
      }));
    }
  };

  // ================= PART 2: 4-STATION ENERGY LEDGER =================
  A.kinds.station = {
    enter: pg => {
      const row = A.state.ledger[pg.st] || {};
      A.rec = {
        h: row.h !== undefined ? String(row.h) : '',
        pe: row.pe !== undefined ? String(row.pe) : '',
        ke: row.ke !== undefined ? String(row.ke) : ''
      };
    },
    scene: pg => {
      C3D().parkAt(CE.STATION_U[pg.st], baseCfg());
    },
    ctl: pg => `<button type="button" class="btn-step" id="btnRideToSt">🎢 Roll Coaster to Station ${pg.st}</button><span class="ctl-note">Read height h (m) on the 3D HUD panel at top left (g = 10 m/s²).</span>`,
    bindStage: pg => {
      A.on('btnRideToSt', () => {
        C3D().runRide({ cfg: baseCfg(), pauseAtU: CE.STATION_U[pg.st], onFrame: st => A.updateHud(st) });
      });
    },
    task: (pg, d) => {
      const r = A.state.rig, stKey = pg.st;
      const e = CE.energyAt(CE.STATION_U[stKey], baseCfg());
      const eTot = e.eTotal;
      const row = A.state.ledger[stKey];
      const done = !!d.ok && !!row;
      const isConceptual = A.tier === 'conceptual';
      const peFormula = `PE_g = m × 10 × h   [m = ${r.m} kg]`;
      const keFormula = stKey === 'A'
        ? 'At rest at release: KE = 0 J'
        : (stKey === 'B'
          ? `In the Valley (h = 0 m): all E_total is KE = ${CE.fmtInt(eTot)} J`
          : `KE = E_total − PE_g   [E_total = ${CE.fmtInt(eTot)} J]`);

      return `${A.title(`Station ${stKey}: Measure Height & Calculate Energy`)}
        <p class="task-sub">Roll to <strong>Station ${stKey}</strong>, read height <strong>h (m)</strong> from the 3D HUD, then calculate <strong>PE_g (J)</strong> and <strong>KE (J)</strong>.</p>
        <div class="formula-box" style="font-size:1rem;text-align:left;">
          <div><strong>1.</strong> ${peFormula}</div>
          <div><strong>2.</strong> ${keFormula}</div>
        </div>
        <div class="rec-col">
          ${A.recInput('h', `Height h at Station ${stKey}`, 'm', 'Read h from 3D HUD')}
          ${A.recInput('pe', `Gravitational PE_g at ${stKey}`, 'J', `${r.m} × 10 × h`, 'rec-pe')}
          ${A.recInput('ke', `Kinetic KE at ${stKey}`, 'J', isConceptual && stKey !== 'A' && stKey !== 'B' ? `${CE.fmtInt(eTot)} − PE_g` : 'Conservation: E_total − PE_g', 'rec-ke')}
        </div>
        ${done ? A.okNote(`Logged Station ${stKey}: h = ${row.h} m, PE_g = ${CE.fmtInt(row.pe)} J, KE = ${CE.fmtInt(row.ke)} J (Total = ${CE.fmtInt(row.eTotal)} J).`) : A.fbHTML()}
        ${A.actions(done ? A.nextBtn() : '<button type="button" class="btn-primary" id="btnSaveStation">Check & Log Station</button>')}
        ${done ? '' : A.hintsHTML([
          `Look at the purple readout on the top-left 3D HUD at Station ${stKey}: h = ${e.h} m.`,
          `PE_g = ${r.m} × 10 × ${e.h} = ${CE.fmtInt(e.pe)} J, leaving KE = ${CE.fmtInt(eTot)} − ${CE.fmtInt(e.pe)} = ${CE.fmtInt(e.ke)} J.`
        ])}`;
    },
    bindTask: (pg, d) => {
      const stKey = pg.st;
      const want = CE.energyAt(CE.STATION_U[stKey], baseCfg());
      const submit = () => {
        const h = CE.parseNum(A.rec.h), pe = CE.parseNum(A.rec.pe), ke = CE.parseNum(A.rec.ke);
        if ([h, pe, ke].some(v => v === null)) {
          A.ui.fb = { retry: true, msg: 'Enter height h (m), PE_g (J), and KE (J) first.' };
          return A.renderTask();
        }
        A.recordTry(`e_${stKey}`, false);
        if (!CE.close(h, want.h, 0.03, 0.4)) {
          A.recordMistake('hud_h'); A.ui.fb = { retry: true, msg: `Check height h on the 3D HUD at Station ${stKey} (it should be ${want.h} m).` };
          return A.renderTask();
        }
        if (!CE.close(pe, want.pe, 0.03, 200)) {
          A.recordMistake('pe_calc'); A.ui.fb = { retry: true, msg: `Check PE_g = ${A.state.rig.m} kg × 10 m/s² × ${want.h} m.` };
          return A.renderTask();
        }
        if (!CE.close(ke, want.ke, 0.03, 200)) {
          A.recordMistake('ke_calc'); A.ui.fb = { retry: true, msg: `Total energy stays ${CE.fmtInt(want.eTotal)} J, so KE = ${CE.fmtInt(want.eTotal)} − ${CE.fmtInt(want.pe)}.` };
          return A.renderTask();
        }
        A.state.tries[`e_${stKey}`].first = A.state.tries[`e_${stKey}`].n === 1;
        A.state.ledger[stKey] = { h: want.h, pe: want.pe, ke: want.ke, eTotal: want.eTotal, v: want.v };
        d.ok = true; A.ui.fb = null; A.save(true); A.render();
      };
      A.bindRec(submit);
      A.on('btnSaveStation', submit);
    }
  };

  // Honors-only bottom speed check from Valley KE
  A.kinds.honors_vB = {
    calc: () => (A.d().ok ? null : { calc: true, needs: { op: true, sqrt: true } }),
    scene: () => C3D().parkAt(CE.STATION_U.B, baseCfg()),
    task: (pg, d) => {
      const r = A.state.rig, atB = CE.energyAt(CE.STATION_U.B, baseCfg());
      const q = {
        ask: `From your Energy Ledger, Valley B has KE = ${CE.fmtInt(atB.ke)} J and m = ${r.m} kg. Solve KE = ½ · m · v² to verify the coaster's bottom speed (m/s).`,
        formula: 'v = ' + window.radHTML(window.fracHTML('2 · KE', 'm')),
        sym: 'v_B', unit: 'm/s', want: atB.v, abs: 0.4, rel: 0.03, calc: true,
        hints: ['v = ' + window.radHTML(window.fracHTML(`2 × ${CE.fmtInt(atB.ke)}`, `${r.m}`)) + ' = ' + window.radHTML(CE.fmt((2 * atB.ke) / r.m, 1))]
      };
      return A.qHTML(q, d);
    },
    bindTask: (pg, d) => {
      const r = A.state.rig, atB = CE.energyAt(CE.STATION_U.B, baseCfg());
      const q = { sym: 'v_B', unit: 'm/s', want: atB.v, abs: 0.4, rel: 0.03, digits: 1 };
      A.on('btnCheck', () => A.checkQ(q, d, 'e_vB'));
      A.on('btnNew', () => { d.bad = null; A.ui.fb = null; A.render(); });
    }
  };

  // ================= PART 3: HILLS & FRICTION =================
  A.kinds.hill_clear = {
    enter: () => {
      if (!A.state.hills.startH) A.state.hills.startH = A.state.rig.targetHillD - 6;
    },
    scene: () => {
      const r = A.state.rig, hA = A.state.hills.startH || (r.targetHillD - 6);
      C3D().parkAt(CE.STATION_U.A, { m: r.m, hA, hC: Math.round(r.targetHillD * 0.5), hD: r.targetHillD, friction: false });
    },
    ctl: () => {
      const r = A.state.rig, hA = A.state.hills.startH || (r.targetHillD - 6);
      return `<label class="ctl-label">Start Hill h_A: <span id="lblHA">${hA} m</span></label>
        <input type="range" id="rngHA" class="ctl-range" min="${r.targetHillD - 8}" max="${r.targetHillD + 10}" step="1" value="${hA}">
        <button type="button" class="btn-step" id="btnTestHill">🚀 Test Run (Friction OFF)</button>`;
    },
    bindStage: (pg, d) => {
      const r = A.state.rig;
      const rng = document.getElementById('rngHA');
      if (rng) {
        rng.addEventListener('input', () => {
          const val = Number(rng.value);
          A.state.hills.startH = val;
          document.getElementById('lblHA').textContent = `${val} m`;
          C3D().parkAt(CE.STATION_U.A, { m: r.m, hA: val, hC: Math.round(r.targetHillD * 0.5), hD: r.targetHillD, friction: false });
          A.updateHud();
        });
      }
      A.on('btnTestHill', () => {
        const hA = A.state.hills.startH;
        const cfg = { m: r.m, hA, hC: Math.round(r.targetHillD * 0.5), hD: r.targetHillD, friction: false };
        C3D().runRide({
          cfg,
          onFrame: st => A.updateHud(st),
          onDone: st => {
            const cleared = !st.stalled && hA >= r.targetHillD;
            d.lastCleared = cleared; d.lastHA = hA;
            A.recordTry('h_clear', cleared);
            if (cleared) { A.state.hills.clearedNoFric = true; d.ok = true; }
            else A.recordMistake('hill_too_low');
            A.save(); A.renderTask();
          }
        });
      });
    },
    task: (pg, d) => {
      const r = A.state.rig, done = !!d.ok;
      return `${A.title(`Challenge: Clear Target Hill D (${r.targetHillD} m)`)}
        <p class="task-sub">Adjust <strong>Start Hill h_A</strong> with the slider, then click <strong>Test Run</strong>. Notice what happens if h_A is lower than ${r.targetHillD} m!</p>
        ${d.lastCleared === false ? A.note('fb-bad', `Stalled! Starting from ${d.lastHA} m does not have enough energy to reach ${r.targetHillD} m — the coaster rolled backward!`) : ''}
        ${done ? A.okNote(`Cleared! With zero friction, you need h_A ≥ ${r.targetHillD} m so initial PE_g covers Hill D.`) : ''}
        ${A.actions(done ? A.nextBtn('Next: Turn Friction ON ▶') : '')}
        ${done ? '' : A.hintsHTML([`Set Start Hill h_A to at least ${r.targetHillD} m and run the coaster.`])}`;
    }
  };

  A.kinds.hill_fric = {
    enter: () => {
      A.state.hills.startH = A.state.rig.targetHillD; // start exactly at targetHillD so students SEE friction make it fail!
    },
    scene: () => {
      const r = A.state.rig, hA = A.state.hills.startH || r.targetHillD;
      C3D().parkAt(CE.STATION_U.A, { m: r.m, hA, hC: Math.round(r.targetHillD * 0.5), hD: r.targetHillD, friction: true, fricDrop: r.fricDrop });
    },
    ctl: () => {
      const r = A.state.rig, hA = A.state.hills.startH || r.targetHillD;
      return `<label class="ctl-label">Start Hill h_A (Friction ON): <span id="lblHA">${hA} m</span></label>
        <input type="range" id="rngHA" class="ctl-range" min="${r.targetHillD}" max="${r.targetHillD + 12}" step="1" value="${hA}">
        <button type="button" class="btn-step" id="btnTestFric">🔥 Test With Friction</button>`;
    },
    bindStage: (pg, d) => {
      const r = A.state.rig;
      const rng = document.getElementById('rngHA');
      if (rng) {
        rng.addEventListener('input', () => {
          const val = Number(rng.value);
          A.state.hills.startH = val;
          document.getElementById('lblHA').textContent = `${val} m`;
          C3D().parkAt(CE.STATION_U.A, { m: r.m, hA: val, hC: Math.round(r.targetHillD * 0.5), hD: r.targetHillD, friction: true, fricDrop: r.fricDrop });
          A.updateHud();
        });
      }
      A.on('btnTestFric', () => {
        const hA = A.state.hills.startH;
        const cfg = { m: r.m, hA, hC: Math.round(r.targetHillD * 0.5), hD: r.targetHillD, friction: true, fricDrop: r.fricDrop };
        C3D().runRide({
          cfg,
          onFrame: st => A.updateHud(st),
          onDone: st => {
            const cleared = !st.stalled;
            d.lastCleared = cleared; d.lastHA = hA;
            A.recordTry('h_fric', cleared);
            if (cleared) { A.state.hills.testedFric = true; d.ok = true; }
            else A.recordMistake('fric_stall');
            A.save(); A.renderTask();
          }
        });
      });
    },
    task: (pg, d) => {
      const r = A.state.rig, done = !!d.ok;
      return `${A.title(`Track Friction ON: Why did ${r.targetHillD} m fail?`)}
        <p class="task-sub">Now the rails have <strong>real friction</strong> (watch the orange sparks & Heat bar!). Raise Start Hill h_A until the coaster clears Target Hill D (${r.targetHillD} m).</p>
        ${d.lastCleared === false ? A.note('fb-bad', `Stalled at ${d.lastHA} m! Track friction turned some energy into thermal heat, so ${d.lastHA} m isn't tall enough anymore.`) : ''}
        ${done ? A.okNote(`Cleared with friction ON! Because track friction turns mechanical energy into Heat, real rides always need extra starting height.`) : ''}
        ${A.actions(done ? A.nextBtn() : '')}
        ${done ? '' : A.hintsHTML([`Try raising Start Hill h_A to ${r.targetHillD + r.fricDrop} m or higher and run the test.`])}`;
    }
  };

  A.kinds.hill_heat = {
    calc: () => (A.d().ok ? null : { calc: true, needs: { op: true } }),
    scene: () => {
      const r = A.state.rig, hA = r.targetHillD + r.fricDrop;
      C3D().parkAt(CE.STATION_U.D, { m: r.m, hA, hC: Math.round(r.targetHillD * 0.5), hD: r.targetHillD, friction: true, fricDrop: r.fricDrop });
    },
    task: (pg, d) => {
      const r = A.state.rig, hA = r.targetHillD + r.fricDrop;
      const stD = CE.energyAt(CE.STATION_U.D, { m: r.m, hA, hC: Math.round(r.targetHillD * 0.5), hD: r.targetHillD, friction: true, fricDrop: r.fricDrop });
      const q = {
        ask: `With friction ON (h_A = ${hA} m, E_total = ${CE.fmtInt(stD.eTotal)} J), the coaster arrives at Hill D (${r.targetHillD} m) with PE_g = ${CE.fmtInt(stD.pe)} J and KE = ${CE.fmtInt(stD.ke)} J. How much thermal heat (E_thermal) was lost to friction?`,
        formula: 'E_thermal = E_total − (PE_g + KE)',
        sym: 'E_thermal', unit: 'J', want: stD.eThermal, abs: 100, rel: 0.03, calc: true,
        hints: [`Add PE_g + KE at Hill D (${CE.fmtInt(stD.pe + stD.ke)} J), then subtract from E_total (${CE.fmtInt(stD.eTotal)} J).`]
      };
      return A.qHTML(q, d);
    },
    bindTask: (pg, d) => {
      const r = A.state.rig, hA = r.targetHillD + r.fricDrop;
      const stD = CE.energyAt(CE.STATION_U.D, { m: r.m, hA, hC: Math.round(r.targetHillD * 0.5), hD: r.targetHillD, friction: true, fricDrop: r.fricDrop });
      const q = { sym: 'E_thermal', unit: 'J', want: stD.eThermal, abs: 100, rel: 0.03, digits: 0 };
      A.on('btnCheck', () => A.checkQ(q, d, 'h_heat'));
      A.on('btnNew', () => { d.bad = null; A.ui.fb = null; A.render(); });
    }
  };

  // ================= PART 4: MASS & SPEED =================
  A.kinds.mass_pred = {
    scene: () => C3D().parkAt(CE.STATION_U.A, baseCfg()),
    task: (pg, d) => {
      const picked = d.pick;
      const opts = [
        { id: 'both',  label: 'Full (2× mass) coaster will go TWICE as fast at the bottom.' },
        { id: 'sameV', label: 'Full (2× mass) coaster will have 2× the energy (KE), but reach the EXACT SAME bottom speed.' },
        { id: 'slow',  label: 'Full (2× mass) coaster will be slower at the bottom.' }
      ];
      return `${A.title(`Predict: Empty vs. Loaded Coaster${Site.graded ? ' (ungraded)' : ''}`)}
        <p class="task-sub">Suppose we fill every seat so the coaster train is <strong>2× heavier</strong>, then drop both from the same <strong>${A.state.rig.hA} m</strong> frictionless hill. What happens at Valley B?</p>
        <div class="opts">${opts.map(o => `<button type="button" class="opt ${picked === o.id ? 'opt-picked' : ''}" data-opt="${o.id}">${o.label}</button>`).join('')}</div>
        ${picked ? A.okNote('Prediction locked! Click Next to test both trains in 3D.') : ''}
        ${A.actions(picked ? A.nextBtn('Test Both Trains ▶') : '<button type="button" class="btn-primary" disabled>Pick a prediction first</button>')}`;
    },
    bindTask: (pg, d) => {
      document.querySelectorAll('#taskCard [data-opt]').forEach(b => b.addEventListener('click', () => {
        d.pick = b.dataset.opt; d.ok = true; A.save(); A.renderTask();
      }));
    }
  };

  A.kinds.mass_test = {
    enter: () => { if (!A.ui.massMode) A.ui.massMode = 'empty'; },
    scene: () => {
      const r = A.state.rig, full = A.ui.massMode === 'full', mult = full ? 2 : 1;
      C3D().parkAt(CE.STATION_U.B, { m: r.m * mult, hA: r.hA, hC: r.hC, hD: r.hD, friction: false, loaded: full });
    },
    ctl: () => {
      const r = A.state.rig, m1 = r.m, m2 = r.m * 2;
      return `<button type="button" class="btn-test ${A.ui.massMode === 'empty' ? 'on' : ''}" id="btnEmpty">Empty (${m1} kg)</button>
        <button type="button" class="btn-test ${A.ui.massMode === 'full' ? 'on' : ''}" id="btnFull">Full · Riders (${m2} kg, 2×)</button>
        <button type="button" class="btn-step" id="btnRunMass">🚀 Drop to Valley B</button>`;
    },
    bindStage: (pg, d) => {
      const r = A.state.rig;
      const runMode = mode => {
        A.ui.massMode = mode;
        const full = mode === 'full';
        const mVal = full ? r.m * 2 : r.m;
        const cfg = { m: mVal, hA: r.hA, hC: r.hC, hD: r.hD, friction: false, loaded: full };
        C3D().runRide({
          cfg, pauseAtU: CE.STATION_U.B,
          onFrame: st => A.updateHud(st),
          onDone: st => {
            A.state.massTest[`${mode}Run`] = { ke: st.ke, v: st.v };
            if (A.state.massTest.emptyRun && A.state.massTest.fullRun) d.ok = true;
            A.save(); A.render();
          }
        });
      };
      A.on('btnEmpty', () => { A.ui.massMode = 'empty'; A.renderStage(); });
      A.on('btnFull', () => { A.ui.massMode = 'full'; A.renderStage(); });
      A.on('btnRunMass', () => runMode(A.ui.massMode || 'empty'));
    },
    task: (pg, d) => {
      const mt = A.state.massTest, r = A.state.rig, done = !!d.ok;
      return `${A.title('Compare Empty vs. Full Coaster at Valley B')}
        <p class="task-sub">Drop <strong>both</strong> the Empty (${r.m} kg) and Full (${r.m * 2} kg) trains to Valley B and compare their KE and speed v.</p>
        <div class="rec-col">
          <div class="rec-field rec-ke"><div><strong>Empty (${r.m} kg) Valley B:</strong></div><div>${mt.emptyRun ? `${CE.fmtInt(mt.emptyRun.ke)} J · <strong>${mt.emptyRun.v} m/s</strong>` : 'Not dropped yet'}</div></div>
          <div class="rec-field rec-pe"><div><strong>Full (${r.m * 2} kg) Valley B:</strong></div><div>${mt.fullRun ? `${CE.fmtInt(mt.fullRun.ke)} J · <strong>${mt.fullRun.v} m/s</strong>` : 'Not dropped yet'}</div></div>
        </div>
        ${done ? A.okNote('Notice that! Full mass gives 2× the kinetic energy (J), yet BOTH reach the exact same bottom speed (m/s)!') : ''}
        ${A.actions(done ? A.nextBtn() : '<button type="button" class="btn-primary" disabled>Drop both trains first</button>')}`;
    }
  };

  A.kinds.mass_rule = {
    scene: () => C3D().parkAt(CE.STATION_U.B, baseCfg()),
    task: (pg, d) => {
      const done = !!d.ok;
      const opts = [
        { id: 'cancel', label: 'Mass cancels out in m·g·h = ½·m·v², so bottom speed depends ONLY on drop height (h), not mass!' },
        { id: 'more',   label: 'Heavier coasters always fall faster down a hill regardless of friction.' },
        { id: 'less',   label: 'Kinetic energy stays identical when mass doubles.' }
      ];
      return `${A.title('Why do both trains hit the exact same speed?')}
        <div class="formula-box deriv">
          <div class="deriv-row"><span class="deriv-lbl">PE_g = KE</span><span class="deriv-eq">m · g · h = ½ · m · v²</span></div>
          <div class="deriv-row"><span class="deriv-lbl">Divide by m</span><span class="deriv-eq">${window.fracHTML('<span class="cancel">m</span> · g · h', '<span class="cancel">m</span>')} = ${window.fracHTML('½ · <span class="cancel">m</span> · v²', '<span class="cancel">m</span>')}</span></div>
          <div class="deriv-row"><span class="deriv-lbl">Solve for v</span><span class="deriv-eq">g · h = ½ · v² &nbsp; → &nbsp; v = ${window.radHTML('2 · g · h')}</span></div>
        </div>
        <div class="opts">${opts.map(o => `<button type="button" class="opt ${d.pick === o.id ? 'opt-picked' : ''}" data-opt="${o.id}" ${done ? 'disabled' : ''}>${o.label}</button>`).join('')}</div>
        ${done ? A.okNote('Exactly! Gravity pulls harder on the heavier coaster, giving it twice as much kinetic energy — which accelerates twice the mass at the exact same rate.') : A.fbHTML()}
        ${A.actions(done ? A.nextBtn(A.tier === 'honors' ? 'Next: Predict Mid-Hill Speed ▶' : 'Start Mastery Check ▶') : '')}`;
    },
    bindTask: (pg, d) => {
      document.querySelectorAll('#taskCard [data-opt]').forEach(b => b.addEventListener('click', () => {
        d.pick = b.dataset.opt;
        const ok = b.dataset.opt === 'cancel';
        A.recordTry('m_rule', ok);
        if (ok) { d.ok = true; A.ui.fb = null; A.save(); A.renderTask(); }
        else { A.recordMistake('mass_v'); A.ui.fb = { retry: true, msg: 'Look at your Valley B measurements: KE doubled, while v stayed identical because m cancels on both sides!' }; A.renderTask(); }
      }));
    }
  };

  // Honors-only mid-hill speed prediction from conservation of energy
  A.kinds.honors_vC = {
    calc: () => (A.d().ok ? null : { calc: true, needs: { op: true, sqrt: true } }),
    scene: () => C3D().parkAt(CE.STATION_U.C, baseCfg()),
    task: (pg, d) => {
      const r = A.state.rig, drop = r.hA - r.hC;
      const wantV = CE.speedFromDrop(r.hA, r.hC);
      const q = {
        ask: `Released from rest at h_A = ${r.hA} m with zero friction, predict the coaster's speed as it crests Hill C at h_C = ${r.hC} m (Δh = ${drop} m, g = 10 m/s²).`,
        formula: 'v_C = ' + window.radHTML('2 · g · (h_A − h_C)'),
        sym: 'v_C', unit: 'm/s', want: wantV, abs: 0.4, rel: 0.03, calc: true,
        hints: ['v_C = ' + window.radHTML(`2 × 10 × (${r.hA} − ${r.hC})`) + ' = ' + window.radHTML(String(20 * drop))]
      };
      return A.qHTML(q, d);
    },
    bindTask: (pg, d) => {
      const r = A.state.rig, wantV = CE.speedFromDrop(r.hA, r.hC);
      const q = { sym: 'v_C', unit: 'm/s', want: wantV, abs: 0.4, rel: 0.03, digits: 1 };
      A.on('btnCheck', () => A.checkQ(q, d, 'm_vC'));
      A.on('btnNew', () => { d.bad = null; A.ui.fb = null; A.render(); });
    }
  };
})();
