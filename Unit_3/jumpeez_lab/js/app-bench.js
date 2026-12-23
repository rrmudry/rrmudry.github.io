// Jumpeez Pop-Up Energy Lab — popping the virtual toy (public site only). The lesson pages stay the same as in class. This file
// swaps their pictures for a toy that jumps, adds the pop buttons, and checks that each reading matches the bench.
(function () {
  const A = window.JLApp, JL = window.JL, Scene = window.Scene, { $ } = A;
  // One toy per path. Masses in g, E in J: the energy the toy has at the top of every jump.
  const TOYS = { conceptual: { jumpee: 8, rivet: 2, washer: 5, E: 0.12 }, cp: { jumpee: 9, rivet: 3, washer: 4, E: 0.15 } };
  const BASKET = [
    { id: 'star', name: 'Star', g: 3 }, { id: 'crown', name: 'Crown', g: 9 }, { id: 'hat', name: 'Top Hat', g: 11 },
    { id: 'diamond', name: 'Diamond', g: 15 }, { id: 'rook', name: 'Castle Rook', g: 17 }, { id: 'pyramid', name: 'Pyramid', g: 20 }
  ];
  const SPREAD = [-0.015, 0.005, 0.01];   // no two pops are quite the same, but the average is right
  const toy = () => TOYS[A.tier] || TOYS.cp;
  const baseOf = t => t.jumpee + t.rivet;
  const heightCm = (E, g) => (100 * E) / ((g / 1000) * JL.G);
  const pops = (E, g) => { const h = heightCm(E, g), turn = Math.round(g) % 3; return SPREAD.map((_, i) => Math.round(h * (1 + SPREAD[(i + turn) % 3]))); };

  const now = { shown: 0, seen: [false, false, false] };   // which pop is frozen on the screen, and which have been popped
  const fresh = done => { now.shown = 0; now.seen = [done, done, done]; };
  const itemOf = pg => BASKET.find(b => b.id === ((A.state.mysteries || {})[pg.key] || {}).popperId);
  const heights = pg => {
    const t = toy(), item = pg.kind === 'mystery' ? itemOf(pg) : null;
    if (pg.kind === 'mystery' && !item) return null;
    return pops(t.E, baseOf(t) + (item ? item.g : pg.washers * t.washer));
  };

  // A height typed before that pop, or misread, or null when all three are right
  function check(raw) {
    const want = heights(A.page());
    if (!want) return null;
    for (let i = 0; i < 3; i++) {
      const h = JL.parseNum(raw[`h${i + 1}_cm`]);
      if (!now.seen[i]) return { ok: false, mistake: 'bench_pop', msg: `Press Pop ${i + 1} and read the height first.` };
      if (Math.abs(h - want[i]) > 1) return { ok: false, mistake: 'bench_read', msg: `Read Pop ${i + 1} again. Press its button to see it. Each small mark on the close-up is 1 cm.` };
    }
    return null;
  }
  // The class checks run first for blanks, then the bench, then the average and unit checks
  ['auditTrial', 'auditMysteryHeight'].forEach(name => {
    const classCheck = JL[name];
    JL[name] = (raw, ...rest) => { const res = classCheck(raw, ...rest); return res.mistake === 'blank' ? res : check(raw) || res; };
  });
  const classSetup = JL.auditSetup;
  JL.auditSetup = raw => {
    const res = classSetup(raw), t = toy();
    if (res.mistake === 'blank') return res;
    const off = [['m_jumpee_g', t.jumpee, 'Jumpee'], ['m_screw_g', t.rivet, 'rivet'], ['m_washer_g', t.washer, 'washer']].find(([k, g]) => Math.abs(JL.parseNum(raw[k]) - g) > 0.05);
    return off ? { ok: false, mistake: 'bench_read', msg: `Read the ${off[2]}'s scale again.` } : res;
  };

  // Parts opened out of order are filled in with what this bench would have read
  JL.sampleData = () => {
    const t = toy();
    return {
      setup: { m_jumpee_g: t.jumpee, m_screw_g: t.rivet, m_washer_g: t.washer, m_base_g: baseOf(t) },
      trials: JL.HW.TRIALS.map(({ washers }) => {
        const m_g = baseOf(t) + washers * t.washer, p = pops(t.E, m_g), avg = JL.parseNum(((p[0] + p[1] + p[2]) / 3).toFixed(1));
        return { washers, m_g, m_kg: m_g / 1000, pops: p, h_avg_cm: avg, h_m: JL.parseNum((avg / 100).toFixed(3)), pe_J: JL.parseNum(((m_g / 1000) * JL.G * avg / 100).toFixed(4)) };
      })
    };
  };

  A.basket = {
    items: () => BASKET.map(b => ({ id: b.id, name: b.name, desc: '' })),
    reveal(m) {
      const b = BASKET.find(x => x.id === m.popperId);
      return b ? `On a scale, the ${b.name} reads <strong>${b.g} g</strong>. ${Math.abs(m.m_obj_g - b.g) <= 1 ? 'You found it with nothing but a jump!' : `You were ${JL.fmt(Math.abs(m.m_obj_g - b.g), 1)} g off. Reading the trendline more closely gets you nearer.`}` : '';
    }
  };

  const popCtl = off => [1, 2, 3].map(n => `<button type="button" class="btn-test ${now.shown === n ? 'on' : ''}" data-pop="${n}" ${off ? 'disabled' : ''}>${now.seen[n - 1] ? '✓ ' : ''}Pop ${n}</button>`).join('');
  const scene = (title, pg, extra) => {
    const h = heights(pg);
    return Scene.popBench(Object.assign({ title, cm: now.shown && h ? h[now.shown - 1] : null, note: now.shown ? `Pop ${now.shown}, frozen at the top of the jump. The arrow points to the top of the head.` : '' }, extra));
  };
  function bindPops() {
    document.querySelectorAll('#stageCtl [data-pop]').forEach(b => b.addEventListener('click', () => {
      now.shown = Number(b.dataset.pop); now.seen[now.shown - 1] = true;
      A.renderStage();
      if (!A.fast) Scene.playPop($('stage').querySelector('svg'), heights(A.page())[now.shown - 1]);
    }));
  }

  const T = A.kinds.trial, enterTrial = T.enter;
  Object.assign(T, {
    enter(pg, d) { enterTrial(pg, d); fresh(!!A.state.trials[pg.n - 1]); },
    scene(pg) {
      const t = toy();
      return scene(`${pg.washers} washer${pg.washers === 1 ? '' : 's'}`, pg, Object.assign({ washers: pg.washers }, now.shown ? {} : { note: `Jumpee + rivet: ${baseOf(t)} g. Each washer: ${t.washer} g.` }));
    },
    ctl: () => popCtl(false),
    bindStage: bindPops
  });

  const M = A.kinds.mystery, enterMystery = M.enter, graph = M.scene;
  const entry = pg => (A.state.mysteries || {})[pg.key] || {};
  Object.assign(M, {
    enter(pg, d) { enterMystery(pg, d); fresh(!!entry(pg).h_m); },
    scene(pg, d) {
      if (entry(pg).h_m) return graph(pg, d);
      const item = itemOf(pg);
      return item ? scene(`${item.name} on the same toy`, pg, { item: item.id }) : Scene.popBench({ title: 'Choose a mystery mass', cm: null, note: 'Pick one from the list first.' });
    },
    ctl: pg => (entry(pg).h_m ? '' : popCtl(!itemOf(pg))),
    bindStage: bindPops
  });
  // A different mass from the basket has not been popped yet
  document.addEventListener('change', e => { if (e.target.id === 'selMysteryPopper') { fresh(false); A.renderStage(); } });

  A.kinds.baseline.scene = () => { const t = toy(); return Scene.scales([{ name: 'Bare Jumpee', g: t.jumpee }, { name: 'Rivet', g: t.rivet }, { name: '1 washer', g: t.washer }]); };
  A.kinds.pred0.scene = () => Scene.popBench({ title: 'What happens as you add washers?', washers: 2, cm: null, note: '' }).replace('Press a Pop button', 'Same spring,').replace('to launch the toy.', 'more mass.');

  A.toy = { TOYS, BASKET, heightCm, pops };   // for the open lab and the tests
})();
