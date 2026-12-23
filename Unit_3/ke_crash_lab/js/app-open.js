// Kinetic Energy Crash Lab — the open lab (public site only): any vehicle, any load, any speed. Each crash goes into the
// table and onto a graph. Solid dots share the setting that was held still in the last crash, so a fair test stands out.

(function () {
  const A = window.FLApp, FL = window.FL, Scene = window.Scene, Site = window.Site;
  const KEEP = 8;
  const O = () => A.state.open || (A.state.open = { rows: [], n: 0, axis: 'v', idea: 0, math: false, fit: false });
  const last = () => O().rows[O().rows.length - 1];
  const AXES = { m: { btn: 'mass', x: r => r.m, held: r => r.v, says: r => `${FL.fmt(r.v)} m/s` }, v: { btn: 'speed', x: r => r.v, held: r => r.m, says: r => `${FL.fmt(r.m)} kg` }, v2: { btn: 'speed squared', x: r => r.v * r.v, held: r => r.m, says: r => `${FL.fmt(r.m)} kg` } };

  function graphHTML() {
    const o = O(), ax = AXES[o.axis], rows = o.rows, now = last();
    const spec = { x: FL.AX[o.axis], y: FL.keAxis(Math.max(20000, ...rows.map(r => r.KE))), box: FL.BOX };
    const same = r => now && ax.held(r) === ax.held(now);
    const pts = rows.map(r => ({ x: ax.x(r), y: r.KE, cls: r === now ? 'fl-pt-new' : same(r) ? '' : 'fl-pt-other' }));
    const fair = pts.filter((p, i) => same(rows[i])), enough = new Set(fair.map(p => p.x)).size >= 2;
    const fit = o.fit && enough ? (o.axis === 'v' ? { curve: FL.fitSquare(fair) } : { slopeLine: FL.fitThrough0(fair) }) : {};
    return `<div class="open-seg" role="group" aria-label="Graph kinetic energy against">KE against ${Object.keys(AXES).map(k => `<button type="button" class="btn-test ${o.axis === k ? 'on' : ''}" aria-pressed="${o.axis === k}" data-axis="${k}">${AXES[k].btn}</button>`).join('')}</div>
      <div class="open-graph">${Scene.graph(Object.assign({ spec, points: pts }, fit))}</div>
      <div class="open-seg"><button type="button" class="btn-test ${o.fit ? 'on' : ''}" id="btnFit" aria-pressed="${o.fit}" ${enough ? '' : 'disabled'}>Best fit</button><span class="task-count">${!now ? 'Your crashes will show up here.' : enough ? `Solid dots: every crash at ${ax.says(now)}.` : `Crash again at ${ax.says(now)} to compare fairly.`}</span></div>`;
  }

  A.modes.open = {
    enter() {
      const r = last();
      if (r) { A.ui.veh = r.veh; A.ui.crates = r.crates; A.ui.speed = r.v; A.showCrashed(r.veh, r.crates, r.v); } else { A.ui.veh = 'car'; A.ui.crates = 0; A.ui.speed = 10; A.showParked('car', 0, { snap: true }); }
    },
    world: () => ({ veh: A.ui.veh, crates: A.ui.crates }),
    scene: () => A.panelScene({ veh: A.ui.veh, crates: A.ui.crates }),
    ctl: () => A.loadCtl({ chooseLoad: true, label: 'Crash' }),
    bindStage() {
      A.bindLoadCtl(run => {
        A.lockCtl(true);
        A.crashRun(Object.assign({}, run, { onDone: () => {
          const o = O(), m = FL.massOf(run.veh, run.crates);
          o.n++;
          o.rows.push({ n: o.n, veh: run.veh, crates: run.crates, m, v: run.v, KE: FL.meterJ(m, run.v) });
          if (o.rows.length > KEEP) o.rows.shift();
          A.save(); A.render();
        } }));
      });
    },
    table() {
      const rows = O().rows, cols = Array.from({ length: KEEP }, (_, i) => rows[i]);
      const line = (label, cls, get) => `<tr><th class="${cls}">${label}</th>${cols.map(r => `<td>${r ? get(r) : ''}</td>`).join('')}</tr>`;
      return `<table class="data-table" aria-label="Your crashes"><tr><th>Crash</th>${cols.map(r => `<th>${r ? r.n : ''}</th>`).join('')}</tr>`
        + line('vehicle', '', r => `${FL.VEH[r.veh].icon}${r.crates ? ` +${r.crates}📦` : ''}`) + line('mass, m (kg)', 'kc-m-text', r => FL.fmt(r.m)) + line('speed, v (m/s)', 'kc-v-text', r => FL.fmt(r.v)) + line('energy, KE (J)', 'kc-ke-text', r => FL.fmt(r.KE)) + '</table>';
    },
    task() {
      const o = O(), r = last();
      const math = !r ? '' : o.math
        ? `<div class="formula-box">${FL.stack(`KE = ½ × m × v² = ½ × ${FL.fmt(r.m)} × ${FL.fmt(r.v)}² = ${FL.fmt(r.KE)} J`)}</div>`
        : '';
      return A.top('Open lab')
        + `<div class="idea" id="readable"><p><strong>Try this:</strong> ${Site.ideas[o.idea % Site.ideas.length]}</p><button type="button" class="btn-hint" id="btnIdea">Another idea</button></div>`
        + math + graphHTML()
        + `<div class="task-actions">${r ? `<button type="button" class="btn-secondary" id="btnMath">${o.math ? 'Hide the math' : 'Show the math'}</button><button type="button" class="btn-secondary" id="btnClear">Clear my crashes</button>` : ''}</div>`;
    },
    bindTask() {
      const o = O(), set = change => () => { change(); A.save(); A.renderTask(); };
      A.on('btnIdea', set(() => { o.idea = (o.idea + 1) % Site.ideas.length; }));
      A.on('btnMath', set(() => { o.math = !o.math; }));
      A.on('btnFit', set(() => { o.fit = !o.fit; }));
      A.on('btnClear', () => { if (A.driving()) return; o.rows = []; o.n = 0; A.save(); A.enter(); A.render(); });
      document.querySelectorAll('#taskCard [data-axis]').forEach(b => b.addEventListener('click', set(() => { o.axis = b.dataset.axis; })));
    }
  };
})();
