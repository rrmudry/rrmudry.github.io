// Jumpeez Pop-Up Energy Lab — Part 3: PE_g calculation, Graph A (h vs m), Graph B (PE_g & KE vs h), stiffness k, Honors v_0.
(function () {
  const A = window.JLApp, JL = window.JL, Scene = window.Scene;

  function bare() { return (A.state.trials && A.state.trials[0]) || { m_kg: 0.01, h_m: 1.2, pe_J: 0.12 }; }
  function eAvg() { return A.state.graph.eAvg || JL.avgEnergy(A.state.trials) || 0.12; }

  // Step 1: Calculate Peak PE_g for Trial 1 using Desmos
  function qPE() {
    const t = bare();
    const want = JL.peG(t.m_kg, t.h_m);
    return {
      ask: `Use the calculator to find your bare Jumpee's peak Gravitational Potential Energy (PE_g) from Trial 1 (m = ${JL.fmt(t.m_kg, 4)} kg, h = ${JL.fmt(t.h_m, 3)} m).`,
      formula: 'PE_g = m × g × h   (g = 10 m/s²)',
      sym: 'PE_g', unit: 'J', want, abs: 0.004, rel: 0.04, calc: true, needs: { op: true },
      hints: [
        `Type ${JL.fmt(t.m_kg, 4)} × 10 × ${JL.fmt(t.h_m, 3)} in the calculator, then click "Use calculator answer".`,
        'At the peak, all launch Kinetic Energy (KE) has converted into PE_g!'
      ],
      okMsg: `Your bare Jumpee reached PE_g = ${JL.fmt(want, 3)} J — which equals its launch KE and stored PEs!`
    };
  }
  A.kinds.calcPE = {
    calc: () => (A.d().ok ? null : qPE()),
    scene: () => Scene.benchScene({ mode: 'jump', masses: 0, h_m: bare().h_m, label: 'Peak Energy: PEg = m · g · h' }),
    task: (pg, d) => A.qHTML(qPE(), d),
    bindTask: (pg, d) => {
      A.on('btnCheck', () => A.checkQ(qPE(), d, 'g_pe', {
        onOk: () => { A.state.graph.eAvg = JL.avgEnergy(A.state.trials); }
      }));
      A.on('btnNew', () => { d.bad = null; A.ui.fb = null; A.render(); });
    }
  };

  // Step 2: Choose Graph A axes (Mass m on x-axis, Peak Height h on y-axis)
  A.kinds.axes = {
    scene: () => Scene.heightMassGraph({ trials: A.state.trials, plotted: 0 }),
    task: (pg, d) => {
      const done = !!d.ok;
      const opts = [
        { id: 'mh', label: 'Horizontal (x): Total Mass m (kg)   |   Vertical (y): Peak Height h (m)' },
        { id: 'hm', label: 'Horizontal (x): Peak Height h (m)   |   Vertical (y): Total Mass m (kg)' },
        { id: 'tp', label: 'Horizontal (x): Trial Number   |   Vertical (y): Pop 1 Height (cm)' }
      ];
      return `${A.title('Set up Graph A: Which variable goes on each axis?')}
        <p class="task-sub">You changed the <strong>Total Mass (m)</strong> on purpose (independent variable) and measured the resulting <strong>Peak Height (h)</strong> (dependent variable).</p>
        <div class="opts">${opts.map(o => `<button type="button" class="opt ${d.pick === o.id ? 'opt-picked' : ''}" data-ax="${o.id}" ${done ? 'disabled' : ''}>${o.label}</button>`).join('')}</div>
        ${done ? A.okNote('Independent variable (Mass m) goes on the x-axis; dependent variable (Peak Height h) goes on the y-axis!') : A.fbHTML()}
        ${A.actions(done ? A.nextBtn() : '')}`;
    },
    bindTask: (pg, d) => {
      document.querySelectorAll('#taskCard [data-ax]').forEach(b => b.addEventListener('click', () => {
        d.pick = b.dataset.ax;
        const ok = b.dataset.ax === 'mh';
        A.recordTry('g_axes', ok);
        if (ok) { d.ok = true; A.ui.fb = null; A.save(); A.render(); }
        else { A.recordMistake('axes_swap'); A.ui.fb = { retry: true, msg: 'Remember: the variable YOU changed (Total Mass m) goes on the horizontal x-axis.' }; A.renderTask(); }
      }));
    }
  };

  // Steps 3-6: Click-to-plot each of the 4 measured (m, h) trials on Graph A
  A.kinds.plot = {
    scene: (pg, d) => {
      const n = pg.n;
      const t = A.state.trials[n - 1] || bare();
      return Scene.heightMassGraph({
        trials: A.state.trials,
        plotted: d.ok ? Math.max(A.state.graph.plotted || 0, n) : n - 1,
        showCurve: d.ok && n === 4,
        eAvg: eAvg(),
        clickPrompt: d.ok ? '' : `Click on the graph to plot (${JL.fmt(t.m_kg, 4)} kg, ${JL.fmt(t.h_m, 2)} m)`
      });
    },
    task: (pg, d) => {
      const n = pg.n, t = A.state.trials[n - 1] || bare();
      const done = !!d.ok;
      return `${A.title(`Plot Trial ${n} (${JL.HW.TRIALS[n - 1].short}) on Graph A`)}
        <p class="task-sub">Find <strong>m = ${JL.fmt(t.m_kg, 4)} kg</strong> on the horizontal axis and <strong>h = ${JL.fmt(t.h_m, 3)} m</strong> on the vertical axis, then click the graph to place your point.</p>
        ${done ? A.okNote(`Plotted (${JL.fmt(t.m_kg, 4)} kg, ${JL.fmt(t.h_m, 3)} m)!`) : A.fbHTML()}
        ${A.actions(done ? A.nextBtn() : '')}`;
    },
    bindStage: (pg, d) => {
      if (d.ok) return;
      A.onStageClick(pt => {
        const svg = document.querySelector('#stage svg');
        const maxM = Number(svg.dataset.maxm), maxH = Number(svg.dataset.maxh);
        const got = Scene.mapClickToHM(pt, maxM, maxH);
        const t = A.state.trials[pg.n - 1] || bare();
        const ok = Math.abs(got.m - t.m_kg) <= maxM * 0.08 && Math.abs(got.h - t.h_m) <= maxH * 0.08;
        A.recordTry(`g_p${pg.n}`, ok);
        if (ok) {
          d.ok = true;
          A.state.graph.plotted = Math.max(A.state.graph.plotted || 0, pg.n);
          A.ui.fb = null;
          A.save(); A.render();
        } else {
          A.recordMistake('plot_miss');
          A.ui.fb = { retry: true, msg: `You clicked near (${JL.fmt(Math.max(0, got.m), 3)} kg, ${JL.fmt(Math.max(0, got.h), 2)} m). Aim closer to (${JL.fmt(t.m_kg, 3)} kg, ${JL.fmt(t.h_m, 2)} m).` };
          A.renderTask();
        }
      });
    }
  };

  // Step 7: Interpret Graph A (Inverse relationship & constant energy)
  A.kinds.pattern = {
    scene: () => Scene.heightMassGraph({ trials: A.state.trials, plotted: 4, showCurve: true, eAvg: eAvg() }),
    task: (pg, d) => {
      const done = !!d.ok;
      const opts = [
        { id: 'inv',  label: 'Peak height drops as mass increases, while total energy (PE_g = m · g · h) stays nearly constant.' },
        { id: 'lin',  label: 'Peak height increases linearly as you add more mass.' },
        { id: 'flat', label: 'Peak height stays flat no matter how much mass you add.' }
      ];
      return `${A.title('Interpret Graph A: What does your curve show?')}
        <p class="task-sub">Compare your 4 plotted points and your <strong>PE_g (J)</strong> row in the data table below.</p>
        <div class="opts">${opts.map(o => `<button type="button" class="opt ${d.pick === o.id ? 'opt-picked' : ''}" data-pat="${o.id}" ${done ? 'disabled' : ''}>${o.label}</button>`).join('')}</div>
        ${done ? A.okNote(`Exactly! Your Jumpee stores nearly the same elastic energy (avg ${JL.fmt(eAvg(), 3)} J) every launch, so doubling mass cuts height in half!`) : A.fbHTML()}
        ${A.actions(done ? A.nextBtn() : '')}`;
    },
    bindTask: (pg, d) => {
      document.querySelectorAll('#taskCard [data-pat]').forEach(b => b.addEventListener('click', () => {
        d.pick = b.dataset.pat;
        const ok = b.dataset.pat === 'inv';
        A.recordTry('g_pat', ok);
        if (ok) { d.ok = true; A.ui.fb = null; A.save(); A.render(); }
        else { A.recordMistake('pattern_miss'); A.ui.fb = { retry: true, msg: 'Look at your plotted curve from left to right: as mass m gets bigger, does h go up, stay flat, or curve down?' }; A.renderTask(); }
      }));
    }
  };

  // Step 8: Graph B — Click the crossing point where PE_g = KE
  A.kinds.crossing = {
    scene: (pg, d) => Scene.energyCrossingGraph({
      E: bare().pe_J,
      hMax: bare().h_m,
      showCross: !!d.ok,
      clickPrompt: d.ok ? '' : 'Click the exact point where PEg and KE are EQUAL!'
    }),
    task: (pg, d) => {
      const done = !!d.ok, b = bare();
      return `${A.title('Graph B: PE_g & KE vs. Height (Your Bare Jumpee)')}
        <p class="task-sub">As your Jumpee rises from h = 0 m to h = ${JL.fmt(b.h_m, 2)} m, <strong>KE</strong> (blue) turns into <strong>PE_g</strong> (purple) while total energy stays ${JL.fmt(b.pe_J, 3)} J.<br><strong>Click the crossing point on the graph where PE_g = KE.</strong></p>
        ${done ? A.okNote(`At halfway up (h = ${JL.fmt(b.h_m / 2, 2)} m), PE_g and KE are equal (${JL.fmt(b.pe_J / 2, 3)} J each)!`) : A.fbHTML()}
        ${A.actions(done ? A.nextBtn() : '')}`;
    },
    bindStage: (pg, d) => {
      if (d.ok) return;
      A.onStageClick(pt => {
        const b = bare();
        const got = Scene.mapClickToEK(pt, b.h_m, b.pe_J);
        const ok = Math.abs(got.h - b.h_m / 2) <= b.h_m * 0.12 && Math.abs(got.e - b.pe_J / 2) <= b.pe_J * 0.12;
        A.recordTry('g_cross', ok);
        if (ok) { d.ok = true; A.state.graph.crossOk = true; A.ui.fb = null; A.save(); A.render(); }
        else { A.recordMistake('cross_miss'); A.ui.fb = { retry: true, msg: 'Click right where the rising purple PE_g line crosses the falling blue KE line (halfway up!).' }; A.renderTask(); }
      });
    }
  };

  // Step 9: Read/Calculate KE at quarter-height (h = 0.25 * h_max)
  function qMid() {
    const b = bare();
    const qH = Number((b.h_m * 0.25).toFixed(2));
    const peAt = b.m_kg * JL.G * qH;
    const keAt = Math.max(0, b.pe_J - peAt);
    return {
      ask: `Look at the orange dashed line at h = ${JL.fmt(qH, 2)} m on Graph B. What is your Jumpee's Kinetic Energy (KE) at that height?`,
      formula: A.tier === 'conceptual' ? 'Read the blue KE line at the orange dashed line' : 'KE = E_total − PE_g   (at h = ' + JL.fmt(qH, 2) + ' m)',
      sym: 'KE', unit: 'J', want: keAt, abs: 0.008, rel: 0.08,
      calc: A.tier !== 'conceptual',
      needs: { op: true },
      hints: [
        `Total energy is ${JL.fmt(b.pe_J, 3)} J. At ¼ of the max height, PE_g is ¼ of E_total (${JL.fmt(peAt, 3)} J).`,
        `Subtract: KE = ${JL.fmt(b.pe_J, 3)} − ${JL.fmt(peAt, 3)} = ${JL.fmt(keAt, 3)} J.`
      ],
      okMsg: `At h = ${JL.fmt(qH, 2)} m, 75% of the energy is still KE (${JL.fmt(keAt, 3)} J) and 25% is PE_g (${JL.fmt(peAt, 3)} J)!`
    };
  }
  A.kinds.midRead = {
    calc: () => (A.d().ok || A.tier === 'conceptual' ? null : qMid()),
    scene: () => Scene.energyCrossingGraph({ E: bare().pe_J, hMax: bare().h_m, showCross: false, queryH: Number((bare().h_m * 0.25).toFixed(2)) }),
    task: (pg, d) => A.qHTML(qMid(), d),
    bindTask: (pg, d) => {
      A.on('btnCheck', () => A.checkQ(qMid(), d, 'g_mid'));
      A.on('btnNew', () => { d.bad = null; A.ui.fb = null; A.render(); });
    }
  };

  // Step 10 (CP & Honors): Effective spring constant k = 2 · PE_s ÷ x²
  function qK() {
    const E = eAvg(), x = A.state.setup.x_m || 0.05;
    const want = JL.springK(E, x);
    return {
      ask: `Because PE_s (stored in the compressed mesh) = E_total (${JL.fmt(E, 3)} J) and compression x = ${JL.fmt(x, 3)} m, find your Jumpee's effective spring constant k.`,
      formula: 'k = (2 × PE_s) ÷ x²',
      sym: 'k', unit: 'N/m', want, abs: 2, rel: 0.06, calc: true, needs: { op: true },
      hints: [
        `Use your average energy PE_s = ${JL.fmt(E, 3)} J and compression x = ${JL.fmt(x, 3)} m.`,
        `In Desmos, type (2 * ${JL.fmt(E, 3)}) / (${JL.fmt(x, 3)})^2.`
      ],
      okMsg: `Your Jumpee's mesh acts like a spring with stiffness k ≈ ${JL.fmt(want, 1)} N/m!`
    };
  }
  A.kinds.calcK = {
    calc: () => (A.d().ok ? null : qK()),
    scene: () => Scene.benchScene({ mode: 'compress', L0: A.state.setup.L0_cm || 9, Lc: A.state.setup.Lc_cm || 4 }),
    task: (pg, d) => A.qHTML(qK(), d),
    bindTask: (pg, d) => {
      A.on('btnCheck', () => A.checkQ(qK(), d, 'g_k', { onOk: v => { A.state.graph.k = v; } }));
      A.on('btnNew', () => { d.bad = null; A.ui.fb = null; A.render(); });
    }
  };

  // Step 11 (Honors only): Launch speed v_0 = √(2 · g · h)
  function qV0() {
    const b = bare();
    const want = JL.launchSpeed(b.h_m);
    return {
      ask: `Honors: Using KE = PE_g (½ m v_0² = m g h), calculate your bare Jumpee's launch speed v_0 from its peak height h = ${JL.fmt(b.h_m, 3)} m.`,
      formula: 'v_0 = √(2 × g × h)   (g = 10 m/s²)',
      sym: 'v_0', unit: 'm/s', want, abs: 0.08, rel: 0.05, calc: true, needs: { op: true, sqrt: true },
      hints: [
        'Mass cancels out of ½ m v_0² = m g h, leaving v_0 = √(2 × g × h).',
        `In Desmos, type √(2 × 10 × ${JL.fmt(b.h_m, 3)}).`
      ],
      okMsg: `Your bare Jumpee leaves the desk at v_0 ≈ ${JL.fmt(want, 2)} m/s!`
    };
  }
  A.kinds.calcV0 = {
    calc: () => (A.d().ok ? null : qV0()),
    scene: () => Scene.benchScene({ mode: 'jump', masses: 0, h_m: bare().h_m, label: 'Honors: Launch Speed v₀ = √(2gh)' }),
    task: (pg, d) => A.qHTML(qV0(), d),
    bindTask: (pg, d) => {
      A.on('btnCheck', () => A.checkQ(qV0(), d, 'g_v0', { onOk: v => { A.state.graph.v0 = v; } }));
      A.on('btnNew', () => { d.bad = null; A.ui.fb = null; A.render(); });
    }
  };
})();
