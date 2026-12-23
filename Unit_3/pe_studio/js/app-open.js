// Gravitational Potential Energy Studio — the open lab (public site only): any mass, any height, any planet, and an h = 0 line
// that can be moved. Each lift goes into the table and onto a graph. Solid dots share the settings that were held still in the
// last lift, so a fair test stands out.
(function () {
  const A = window.PEApp, PE = window.PE, Scene = window.Scene, Site = window.Site, S = A.sim, { $ } = A;
  const KEEP = 8;
  const PLACES = [{ id: 'earth', name: 'Earth', g: PE.G }].concat(PE.WORLDS);
  const place = id => PLACES.find(p => p.id === id);
  const O = () => A.state.open || (A.state.open = { set: { m: 4, y: 3, zero: 0, at: 'earth' }, rows: [], n: 0, axis: 'y', idea: 0, math: false, fit: false });
  const last = () => O().rows[O().rows.length - 1];
  const AXES = {
    y: { btn: 'height', held: ['m', 'zero', 'at'], x: r => r.y, unit: 'J/m', spec: { key: 'h', sym: 'h', label: 'height on the tape (m)', max: 8, step: 1, minor: 0.5 } },
    m: { btn: 'mass', held: ['y', 'zero', 'at'], x: r => r.m, unit: 'J/kg', spec: { key: 'm', sym: 'm', label: 'mass, m (kg)', max: 10, step: 1, minor: 0.5 } },
    at: { btn: 'gravity', held: ['m', 'y', 'zero'], x: r => place(r.at).g, unit: 'J per m/s²', spec: { key: 'g', sym: 'g', label: 'gravity, g (m/s²)', max: 25, step: 5, minor: 1 } }
  };
  const SAY = { m: r => `${r.m} kg`, y: r => `${PE.fmt(r.y)} m`, zero: r => (r.zero ? `${PE.fmt(r.zero)} m` : 'floor'), at: r => place(r.at).name };
  const HELD = { m: SAY.m, y: r => `a height of ${SAY.y(r)}`, zero: r => `h = 0 at ${r.zero ? SAY.zero(r) : 'the floor'}`, at: r => (r.at === 'moon' ? 'the Moon' : SAY.at(r)) };
  const CTL = {
    m: { name: 'Mass', min: 1, max: 10, step: 1 },
    y: { name: 'Lift to', min: 0, max: 8, step: 0.5 },
    zero: { name: 'h = 0 line', min: 0, max: 8, step: 0.5 }
  };
  const hOf = r => PE.round(r.y - r.zero, 1);

  // Clean counting steps, and room below zero when the crate sat under the h = 0 line
  function yAxis(rows) {
    const top = Math.max(50, ...rows.map(r => r.PE)), low = Math.min(0, ...rows.map(r => r.PE));
    const step = [10, 20, 25, 50, 100, 200, 250, 500].find(s => (top - low) / s <= 8) || 500;
    return { sym: 'PE_g', label: 'potential energy, PE_g (J)', min: Math.floor(low / step) * step, max: Math.ceil(top / step) * step, step, minor: step / 5 };
  }
  // The line through the fair points: least squares, since moving h = 0 means it need not cross zero
  function fitLine(pts) {
    const n = pts.length, mx = pts.reduce((t, p) => t + p.x, 0) / n, my = pts.reduce((t, p) => t + p.y, 0) / n;
    const slope = pts.reduce((t, p) => t + (p.x - mx) * (p.y - my), 0) / pts.reduce((t, p) => t + (p.x - mx) ** 2, 0);
    return { slope, ends: [{ x: 0, y: my - slope * mx }, { x: 1, y: my - slope * mx + slope }] };
  }
  function graphHTML() {
    const o = O(), ax = AXES[o.axis], rows = o.rows, now = last();
    const spec = { x: ax.spec, y: yAxis(rows), box: PE.BOX };
    const same = r => now && ax.held.every(k => r[k] === now[k]);
    const points = rows.map(r => ({ x: ax.x(r), y: r.PE, cls: r === now ? 'fl-pt-new' : same(r) ? '' : 'fl-pt-other' }));
    const fair = rows.filter(same).map(r => ({ x: ax.x(r), y: r.PE })), enough = new Set(fair.map(p => p.x)).size >= 2;
    const held = now ? ax.held.map(k => HELD[k](now)).join(', ') : '';
    const fit = o.fit && enough ? fitLine(fair) : null;
    return `<div class="open-seg" role="group" aria-label="Graph energy against">Energy against ${Object.keys(AXES).map(k => `<button type="button" class="btn-test ${o.axis === k ? 'on' : ''}" aria-pressed="${o.axis === k}" data-axis="${k}">${AXES[k].btn}</button>`).join('')}</div>
      <div class="open-graph">${Scene.graph(Object.assign({ spec, points }, fit ? { line: fit.ends } : {}))}</div>
      <div class="open-seg"><button type="button" class="btn-test ${o.fit ? 'on' : ''}" id="btnFit" aria-pressed="${o.fit}" ${enough ? '' : 'disabled'}>Best fit</button><span class="task-count">${!now ? 'Your lifts will show up here.' : fit ? `Slope: ${PE.fmt(PE.round(fit.slope, 1))} ${ax.unit}. Solid dots: ${held}.` : enough ? `Solid dots: ${held}.` : `Lift again with ${held} to compare fairly.`}</span></div>`;
  }
  function mathHTML(r) {
    const h = hOf(r), n = v => (v < 0 ? `(${PE.fmt(v)})` : PE.fmt(v));
    return (r.zero ? PE.stack(`h = ${PE.fmt(r.y)} m − ${PE.fmt(r.zero)} m = ${PE.fmt(h)} m`) : '')
      + PE.stack(`PE_g = m × g × h = ${r.m} × ${PE.fmt(place(r.at).g)} × ${n(h)} = ${PE.fmt(r.PE)} J`);
  }

  const useRig = r => { A.state.rig = { m: r.m, g: place(r.at).g, world: place(r.at).name, worldId: r.at, zero: r.zero }; };
  // On the floor before a lift. The meter already reads below zero if the h = 0 line is above the crate.
  const rest = r => { A.resetSim(); useRig(r); S.PE = PE.meter(A.state.rig, 0); };
  A.modes.open = {
    enter() {
      const r = last(), s = O().set;
      rest(s);
      if (r && Object.keys(s).every(k => r[k] === s[k])) A.showLifted(r.y);
    },
    scene: () => A.labScene({ stop: O().set.y, revealWorld: true }),
    ctl() {
      const s = O().set, off = S.on ? 'disabled' : '';
      return `<div class="open-hills open-set open-four">${Object.keys(CTL).map(k => `<label class="open-hill"><span>${CTL[k].name} <strong id="val_${k}">${SAY[k](s)}</strong></span><input type="range" data-set="${k}" min="${CTL[k].min}" max="${CTL[k].max}" step="${CTL[k].step}" value="${s[k]}" ${off}></label>`).join('')}
        <label class="open-hill"><span>Place</span><select data-set="at" ${off}>${PLACES.map(p => `<option value="${p.id}" ${p.id === s.at ? 'selected' : ''}>${p.name}</option>`).join('')}</select></label></div>
        <button type="button" class="btn-step" id="btnLiftOpen" ${off}>▶ Lift</button>`;
    },
    bindStage() {
      const o = O();
      document.querySelectorAll('#stageCtl [data-set]').forEach(el => {
        el.addEventListener('input', () => {
          const k = el.dataset.set;
          o.set[k] = k === 'at' ? el.value : Number(el.value);
          if ($(`val_${k}`)) $(`val_${k}`).textContent = SAY[k](o.set);
          rest(o.set);
          $('stage').innerHTML = this.scene();
        });
        el.addEventListener('change', () => A.save());
      });
      A.on('btnLiftOpen', () => {
        const set = Object.assign({}, o.set);
        rest(set);
        $('stage').innerHTML = this.scene();
        A.lift(set.y, { tick: () => {
          if (S.on) return;
          S.tick = null; o.n++;
          o.rows.push(Object.assign({ n: o.n, PE: PE.meter(A.state.rig, set.y) }, set));
          if (o.rows.length > KEEP) o.rows.shift();
          A.save(); A.showLifted(set.y); A.render();
        } });
        document.querySelectorAll('#stageCtl input, #stageCtl select, #stageCtl button').forEach(el => { el.disabled = true; });
      });
    },
    table() {
      const rows = O().rows, cols = Array.from({ length: KEEP }, (_, i) => rows[i]);
      const line = (label, cls, get) => `<tr><th scope="row" class="${cls}">${label}</th>${cols.map(r => `<td>${r ? get(r) : ''}</td>`).join('')}</tr>`;
      return `<table class="data-table open-table" aria-label="Your lifts"><thead><tr><th scope="col">Lift</th>${cols.map(r => `<th scope="col">${r ? r.n : ''}</th>`).join('')}</tr></thead><tbody>`
        + line('mass, m (kg)', 'pe-m-text', r => r.m) + line('gravity, g (m/s²)', '', r => PE.fmt(place(r.at).g))
        + line('h, from h = 0 (m)', 'pe-h-text', r => PE.fmt(hOf(r))) + line('energy, PE_g (J)', 'pe-pe-text', r => PE.fmt(r.PE)) + '</tbody></table>';
    },
    task() {
      const o = O(), r = last();
      return A.top('Open lab')
        + `<div class="idea" id="readable"><p><strong>Try this:</strong> ${Site.ideas[o.idea % Site.ideas.length]}</p><button type="button" class="btn-hint" id="btnIdea">Another idea</button></div>`
        + (r && o.math ? `<div class="formula-box">${mathHTML(r)}</div>` : '') + graphHTML()
        + `<div class="task-actions">${r ? `<button type="button" class="btn-secondary" id="btnMath">${o.math ? 'Hide the math' : 'Show the math'}</button><button type="button" class="btn-secondary" id="btnClear">Clear my lifts</button>` : ''}</div>`;
    },
    bindTask() {
      const o = O(), set = change => () => { change(); A.save(); A.renderTask(); };
      A.on('btnIdea', set(() => { o.idea = (o.idea + 1) % Site.ideas.length; }));
      A.on('btnMath', set(() => { o.math = !o.math; }));
      A.on('btnFit', set(() => { o.fit = !o.fit; }));
      A.on('btnClear', () => { if (S.on) return; o.rows = []; o.n = 0; rest(o.set); A.save(); A.render(); });
      document.querySelectorAll('#taskCard [data-axis]').forEach(b => b.addEventListener('click', set(() => { o.axis = b.dataset.axis; })));
    }
  };
})();
