// Mechanical Work Studio — the open lab (public site only): any force, any distance, any rope angle. Each pull goes into the
// table and onto a graph. Solid dots share the settings that were held still in the last pull, so a fair test stands out.
(function () {
  const A = window.FLApp, FL = window.FL, Scene = window.Scene, Site = window.Site, S = A.sim, { $ } = A;
  const KEEP = 8;
  const O = () => A.state.open || (A.state.open = { set: { F: 20, d: 4, theta: 0 }, rows: [], n: 0, axis: 'd', idea: 0, math: false, fit: false });
  const last = () => O().rows[O().rows.length - 1];
  const AXES = {
    d: { btn: 'distance', held: ['F', 'theta'], spec: FL.X_AXIS },
    F: { btn: 'force', held: ['d', 'theta'], spec: { key: 'F', sym: 'F', label: 'force on the rope, F (N)', max: 50, step: 10, minor: 5 } },
    theta: { btn: 'angle', held: ['F', 'd'], spec: { key: 'theta', sym: 'θ', label: 'rope angle, θ (degrees)', max: 60, step: 10, minor: 5 } }
  };
  const SAY = { F: r => `${r.F} N`, d: r => `${FL.fmt(r.d)} m`, theta: r => `${r.theta}°` };
  const CTL = {
    F: { name: 'Force', min: 5, max: 50, step: 1 },
    d: { name: 'Distance', min: 1, max: 8, step: 0.5 },
    theta: { name: 'Rope angle', min: 0, max: 60, step: 5 }
  };

  function graphHTML() {
    const o = O(), ax = AXES[o.axis], rows = o.rows, now = last();
    const spec = { x: ax.spec, y: FL.workAxis(Math.max(50, ...rows.map(r => r.W)) / FL.TRACK.max / 1.02), box: FL.BOX };
    const same = r => now && ax.held.every(k => r[k] === now[k]);
    const points = rows.map(r => ({ x: r[o.axis], y: r.W, cls: r === now ? 'fl-pt-new' : same(r) ? '' : 'fl-pt-other' }));
    const fair = rows.filter(same), enough = new Set(fair.map(r => r[o.axis])).size >= 2, held = now ? ax.held.map(k => SAY[k](now)).join(' and ') : '';
    // Work is proportional to force and to distance, so those fits go through zero. Angle is not a line.
    const slope = fair.reduce((t, r) => t + r[o.axis] * r.W, 0) / fair.reduce((t, r) => t + r[o.axis] ** 2, 0);
    const fit = o.axis !== 'theta', line = fit && o.fit && enough ? { line: { slope } } : {};
    return `<div class="open-seg" role="group" aria-label="Graph work against">Work against ${Object.keys(AXES).map(k => `<button type="button" class="btn-test ${o.axis === k ? 'on' : ''}" aria-pressed="${o.axis === k}" data-axis="${k}">${AXES[k].btn}</button>`).join('')}</div>
      <div class="open-graph">${Scene.graph(Object.assign({ spec, points }, line))}</div>
      <div class="open-seg">${fit ? `<button type="button" class="btn-test ${o.fit ? 'on' : ''}" id="btnFit" aria-pressed="${o.fit}" ${enough ? '' : 'disabled'}>Best fit</button>` : ''}<span class="task-count">${!now ? 'Your pulls will show up here.' : enough ? `Solid dots: every pull with ${held}.${line.line ? ` Slope: ${FL.fmt(FL.round(slope, 1))} ${o.axis === 'd' ? 'J/m' : 'J/N'}.` : ''}` : `Pull again with ${held} to compare fairly.`}</span></div>`;
  }
  function mathHTML(r) {
    if (!r.theta) return FL.stack(`W = F × d = ${r.F} × ${FL.fmt(r.d)} = ${FL.fmt(r.W)} J`);
    return FL.stack(`W = F × d × cos θ = ${r.F} × ${FL.fmt(r.d)} × cos(${r.theta}°) = ${FL.fmt(r.W)} J`);
  }

  const useRig = r => { A.state.rig = { F: r.F, theta: r.theta }; };
  const pulling = () => S.on;
  A.modes.open = {
    enter() {
      const r = last(), s = O().set;
      useRig(s);
      if (r && ['F', 'd', 'theta'].every(k => r[k] === s[k])) A.showPulled(r.d);
    },
    scene: () => A.labScene({ stop: O().set.d }),
    ctl() {
      const s = O().set, off = pulling() ? 'disabled' : '';
      return `<div class="open-hills open-set">${Object.keys(CTL).map(k => `<label class="open-hill"><span>${CTL[k].name} <strong id="val_${k}">${SAY[k](s)}</strong></span><input type="range" data-set="${k}" min="${CTL[k].min}" max="${CTL[k].max}" step="${CTL[k].step}" value="${s[k]}" ${off}></label>`).join('')}</div>
        <button type="button" class="btn-step" id="btnPullOpen" ${off}>▶ Pull</button>`;
    },
    bindStage() {
      const o = O();
      document.querySelectorAll('#stageCtl [data-set]').forEach(el => {
        el.addEventListener('input', () => {
          const k = el.dataset.set;
          o.set[k] = Number(el.value); $(`val_${k}`).textContent = SAY[k](o.set);
          A.resetSim(); useRig(o.set);
          $('stage').innerHTML = this.scene();
        });
        el.addEventListener('change', () => A.save());
      });
      A.on('btnPullOpen', () => {
        const set = Object.assign({}, o.set);
        A.resetSim(); useRig(set);
        $('stage').innerHTML = this.scene();
        A.pull(set.d, { tick: () => {
          if (S.on) return;
          S.tick = null; o.n++;
          o.rows.push(Object.assign({ n: o.n, W: FL.meter(A.state.rig, set.d) }, set));
          if (o.rows.length > KEEP) o.rows.shift();
          A.save(); A.showPulled(set.d); A.render();
        } });
        document.querySelectorAll('#stageCtl input, #stageCtl button').forEach(el => { el.disabled = true; });
      });
    },
    table() {
      const rows = O().rows, cols = Array.from({ length: KEEP }, (_, i) => rows[i]);
      const line = (label, cls, get) => `<tr><th scope="row" class="${cls}">${label}</th>${cols.map(r => `<td>${r ? get(r) : ''}</td>`).join('')}</tr>`;
      return `<table class="data-table" aria-label="Your pulls"><tr><th scope="col">Pull</th>${cols.map(r => `<th scope="col">${r ? r.n : ''}</th>`).join('')}</tr>`
        + line('force, F (N)', 'wk-F-text', r => r.F) + line('distance, d (m)', 'wk-d-text', r => FL.fmt(r.d)) + line('angle, θ (°)', '', r => r.theta) + line('work, W (J)', 'wk-W-text', r => FL.fmt(r.W)) + '</table>';
    },
    task() {
      const o = O(), r = last();
      return A.top('Open lab')
        + `<div class="idea" id="readable"><p><strong>Try this:</strong> ${Site.ideas[o.idea % Site.ideas.length]}</p><button type="button" class="btn-hint" id="btnIdea">Another idea</button></div>`
        + (r && o.math ? `<div class="formula-box">${mathHTML(r)}</div>` : '') + graphHTML()
        + `<div class="task-actions">${r ? `<button type="button" class="btn-secondary" id="btnMath">${o.math ? 'Hide the math' : 'Show the math'}</button><button type="button" class="btn-secondary" id="btnClear">Clear my pulls</button>` : ''}</div>`;
    },
    bindTask() {
      const o = O(), set = change => () => { change(); A.save(); A.renderTask(); };
      A.on('btnIdea', set(() => { o.idea = (o.idea + 1) % Site.ideas.length; }));
      A.on('btnMath', set(() => { o.math = !o.math; }));
      A.on('btnFit', set(() => { o.fit = !o.fit; }));
      A.on('btnClear', () => { if (pulling()) return; o.rows = []; o.n = 0; A.resetSim(); A.save(); A.render(); });
      document.querySelectorAll('#taskCard [data-axis]').forEach(b => b.addEventListener('click', set(() => { o.axis = b.dataset.axis; })));
    }
  };
})();
