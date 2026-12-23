// Jumpeez Pop-Up Energy Lab — Part 3: PE_g calculation, Height vs. Mass Trendline plotting (5 washer trials), and interpretation.
(function () {
  const A = window.JLApp, JL = window.JL, Scene = window.Scene;

  function bare() { return (A.state.trials && A.state.trials[0]) || { m_g: 10, m_kg: 0.01, h_m: 1.2, pe_J: 0.12 }; }
  function eAvg() { return JL.avgEnergy(A.state.trials) || A.state.graph.eAvg || 0.12; }

  // Step 1: Calculate Peak PE_g for Trial 1 (0 Washers) using Desmos
  function qPE() {
    const t = bare();
    const mG = t.m_g !== undefined ? t.m_g : t.m_kg * 1000;
    const mKg = t.m_kg || mG / 1000;
    const want = JL.peG(mKg, t.h_m);
    return {
      ask: `${window.Site.graded ? 'Use the calculator to find' : 'Find'} your 0-Washer Jumpee's peak Gravitational Potential Energy (PE_g) from Trial 1 (m = ${JL.fmt(mG, 1)} g, h = ${JL.fmt(t.h_m, 3)} m).`,
      formula: 'PE_g = (m_g ÷ 1,000) × 10 × h',
      sym: 'PE_g', unit: 'J', want, abs: 0.004, rel: 0.04, calc: true, needs: { op: true },
      hints: [
        `First convert ${JL.fmt(mG, 1)} g to kg by dividing by 1,000, then multiply by g (10 m/s²) and h (${JL.fmt(t.h_m, 3)} m).`,
        'This stored energy stays nearly constant even when you add washers!'
      ],
      okMsg: `Your Jumpee's launch energy is PE_g = ${JL.fmt(want, 3)} J — and your 5-trial average is ${JL.fmt(JL.avgEnergy(A.state.trials), 3)} J!`
    };
  }
  A.kinds.calcPE = {
    enter: () => { A.state.graph.eAvg = JL.avgEnergy(A.state.trials) || A.state.graph.eAvg; },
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

  // Step 2: Choose Graph axes (Total Mass m on x-axis, Max Height h on y-axis)
  A.kinds.axes = {
    scene: () => Scene.heightMassGraph({ trials: A.state.trials, plotted: 0 }),
    task: (pg, d) => {
      const done = !!d.ok;
      const opts = [
        { id: 'mh', label: 'Horizontal (x): Total Mass m (g)   |   Vertical (y): Max Jump Height h (m)' },
        { id: 'hm', label: 'Horizontal (x): Max Jump Height h (m)   |   Vertical (y): Total Mass m (g)' },
        { id: 'tp', label: 'Horizontal (x): Washer Count   |   Vertical (y): Rivet Mass (g)' }
      ];
      return `${A.title('Set up your Trendline Graph: Which variable goes on each axis?')}
        <p class="task-sub">You changed the <strong>Total Mass (m)</strong> on purpose (independent variable) and measured the resulting <strong>Max Jump Height (h)</strong> (dependent variable).</p>
        <div class="opts">${opts.map(o => `<button type="button" class="opt ${d.pick === o.id ? 'opt-picked' : ''}" data-ax="${o.id}" ${done ? 'disabled' : ''}>${o.label}</button>`).join('')}</div>
        ${done ? A.okNote('Independent variable (Total Mass m) goes on the x-axis; dependent variable (Max Height h) goes on the y-axis!') : A.fbHTML()}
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

  // Steps 3-7: Click-to-plot each of the 5 measured (m, h) trials; trendline appears after Trial 5
  A.kinds.plot = {
    scene: (pg, d) => {
      const n = pg.n;
      const t = A.state.trials[n - 1] || bare();
      const mG = t.m_g !== undefined ? t.m_g : t.m_kg * 1000;
      return Scene.heightMassGraph({
        trials: A.state.trials,
        plotted: d.ok ? Math.max(A.state.graph.plotted || 0, n) : n - 1,
        showCurve: d.ok && n === 5,
        eAvg: eAvg(),
        clickPrompt: d.ok ? '' : `Click on the graph to plot (${JL.fmt(mG, 1)} g, ${JL.fmt(t.h_m, 2)} m)`
      });
    },
    task: (pg, d) => {
      const n = pg.n, t = A.state.trials[n - 1] || bare();
      const mG = t.m_g !== undefined ? t.m_g : t.m_kg * 1000;
      const done = !!d.ok;
      return `${A.title(`Plot ${JL.HW.TRIALS[n - 1].short} (${JL.HW.TRIALS[n - 1].label})`)}
        <p class="task-sub">Find <strong>m = ${JL.fmt(mG, 1)} g</strong> on the horizontal axis and <strong>h = ${JL.fmt(t.h_m, 3)} m</strong> on the vertical axis, then click the graph to place your dot.</p>
        ${done ? A.okNote(n === 5 ? `All 5 washer points plotted and your trendline is drawn!` : `Plotted (${JL.fmt(mG, 1)} g, ${JL.fmt(t.h_m, 3)} m)!`) : A.fbHTML()}
        ${A.actions(done ? A.nextBtn() : '')}`;
    },
    bindStage: (pg, d) => {
      if (d.ok) return;
      A.onStageClick(pt => {
        const svg = document.querySelector('#stage svg');
        const maxM = Number(svg.dataset.maxm), maxH = Number(svg.dataset.maxh);
        const got = Scene.mapClickToHM(pt, maxM, maxH);
        const t = A.state.trials[pg.n - 1] || bare();
        const mG = t.m_g !== undefined ? t.m_g : t.m_kg * 1000;
        const ok = Math.abs(got.m - mG) <= maxM * 0.08 && Math.abs(got.h - t.h_m) <= maxH * 0.08;
        A.recordTry(`g_p${pg.n}`, ok);
        if (ok) {
          d.ok = true;
          A.state.graph.plotted = Math.max(A.state.graph.plotted || 0, pg.n);
          A.ui.fb = null;
          A.save(); A.render();
        } else {
          A.recordMistake('plot_miss');
          A.ui.fb = { retry: true, msg: `You clicked near (${JL.fmt(Math.max(0, got.m), 1)} g, ${JL.fmt(Math.max(0, got.h), 2)} m). Aim closer to (${JL.fmt(mG, 1)} g, ${JL.fmt(t.h_m, 2)} m).` };
          A.renderTask();
        }
      });
    }
  };

  // Step 8: Interpret the Trendline
  A.kinds.pattern = {
    scene: () => Scene.heightMassGraph({ trials: A.state.trials, plotted: 5, showCurve: true, eAvg: eAvg() }),
    task: (pg, d) => {
      const done = !!d.ok;
      const opts = [
        { id: 'inv',  label: 'Peak height drops as mass increases (inverse curve), while total energy (PE_g = m · g · h) stays nearly constant.' },
        { id: 'lin',  label: 'Peak height increases linearly as you add more washers.' },
        { id: 'flat', label: 'Peak height stays flat no matter how many washers you add.' }
      ];
      return `${A.title('Interpret your Trendline: How can it identify mystery objects?')}
        <p class="task-sub">Look at your 5 plotted washer points, your smooth curve, and your <strong>PE_g (J)</strong> row below.</p>
        <div class="opts">${opts.map(o => `<button type="button" class="opt ${d.pick === o.id ? 'opt-picked' : ''}" data-pat="${o.id}" ${done ? 'disabled' : ''}>${o.label}</button>`).join('')}</div>
        ${done ? A.okNote(`${window.Site.graded ? 'Ready for the Showdown! ' : ''}Because E_total ≈ ${JL.fmt(eAvg(), 3)} J stays steady, measuring any mystery mass’s jump height lets your trendline reveal its total mass!`) : A.fbHTML()}
        ${A.actions(done ? A.nextBtn(window.Site.graded ? 'Start Mystery Masses Showdown ▶' : 'Find the mystery masses ▶') : '')}`;
    },
    bindTask: (pg, d) => {
      document.querySelectorAll('#taskCard [data-pat]').forEach(b => b.addEventListener('click', () => {
        d.pick = b.dataset.pat;
        const ok = b.dataset.pat === 'inv';
        A.recordTry('g_pat', ok);
        if (ok) { d.ok = true; A.ui.fb = null; A.save(); A.render(); }
        else { A.recordMistake('pattern_miss'); A.ui.fb = { retry: true, msg: 'Look at your 5 plotted points from left to right: as mass m increases, does jump height go up, stay flat, or curve down?' }; A.renderTask(); }
      }));
    }
  };
})();
